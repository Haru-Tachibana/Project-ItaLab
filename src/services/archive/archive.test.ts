// @vitest-environment node
import { strFromU8, strToU8, unzipSync, zipSync, type Unzipped } from "fflate";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { appearanceRegistry } from "@/config/appearances";
import type { Asset } from "@/domain/asset";
import { INITIAL_CROP } from "@/domain/crop";
import { createDesign, DESIGN_SCHEMA_VERSION, type Design } from "@/domain/design";
import { loadImage } from "../assets/imageProcessing";
import type { IAssetRepository } from "../storage/interfaces/IAssetRepository";
import { ArchiveError, type ArchiveFailureReason } from "./archiveFormat";
import { readArchive } from "./readArchive";
import { writeArchive } from "./writeArchive";

// Only a browser can decode pictures.
vi.mock("../assets/imageProcessing", () => ({ loadImage: vi.fn() }));

const NOW = 1000;

function picture(id: string): Asset {
  return {
    id,
    fileName: `${id}.png`,
    widthPx: 100,
    heightPx: 50,
    createdAt: NOW,
    crop: { ...INITIAL_CROP, zoom: 2 },
    originalImage: new Blob([`original ${id}`], { type: "image/png" }),
    croppedImage: new Blob([`cropped ${id}`], { type: "image/webp" }),
  };
}

function repositoryWith(...assets: Asset[]): IAssetRepository {
  return {
    save: () => Promise.resolve(),
    find: (id) => Promise.resolve(assets.find((asset) => asset.id === id) ?? null),
    removeUnused: () => Promise.resolve(),
  };
}

function designWithPictures(): Design {
  const [first] = appearanceRegistry.all;
  if (!first) {
    throw new Error("No appearance is configured");
  }
  const design = createDesign({
    id: "design",
    name: "生日痛包",
    bagId: "ribbon-s",
    appearance: first.appearance,
    now: NOW,
  });
  return {
    ...design,
    assetIds: ["a", "b"],
    layout: {
      mode: "custom",
      predefinedByPanel: {
        "ribbon-s-panel": {
          templateId: "t",
          contentByTemplate: { t: { "slot-1": { assetId: "a" }, "slot-2": { assetId: "b" } } },
        },
      },
      customByPanel: {
        "ribbon-s-panel": [
          {
            id: "item",
            definitionId: "badge-58",
            assetId: "b",
            orientation: "portrait",
            rotationDegrees: 15,
            position: { xMm: 10, yMm: 30 },
            zIndex: 0,
          },
        ],
      },
      fullPanel: { assetId: "a", fitMode: "cover", rotationDegrees: 0 },
    },
  };
}

async function changeFiles(file: Blob, change: (files: Unzipped) => void): Promise<Blob> {
  const files = unzipSync(new Uint8Array(await file.arrayBuffer()));
  change(files);
  return new Blob([zipSync(files) as Uint8Array<ArrayBuffer>]);
}

function editJson(files: Unzipped, path: string, changes: object): void {
  const stored = JSON.parse(strFromU8(files[path] ?? new Uint8Array())) as object;
  files[path] = strToU8(JSON.stringify({ ...stored, ...changes }));
}

async function expectFailure(file: Blob, reason: ArchiveFailureReason): Promise<void> {
  const error: unknown = await readArchive(file).catch((thrown: unknown) => thrown);
  expect(error).toBeInstanceOf(ArchiveError);
  expect((error as ArchiveError).reason).toBe(reason);
}

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  vi.mocked(loadImage).mockResolvedValue({ src: "blob:test" } as HTMLImageElement);
  vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => undefined);
});

describe("backup files", () => {
  it("return the same design and pictures under new IDs", async () => {
    const original = designWithPictures();
    const { file, missingCount } = await writeArchive(
      original,
      repositoryWith(picture("a"), picture("b")),
    );
    expect(missingCount).toBe(0);

    const { design, assets } = await readArchive(file);
    const [a, b] = assets;
    expect(design.id).not.toBe(original.id);
    expect(design.name).toBe(original.name);
    expect(design.assetIds).toEqual([a?.id, b?.id]);
    expect(new Set([a?.id, b?.id, "a", "b"]).size).toBe(4);

    const withOldIds = JSON.stringify(design.layout)
      .replaceAll(a?.id ?? "", "a")
      .replaceAll(b?.id ?? "", "b");
    expect(JSON.parse(withOldIds)).toEqual(original.layout);
    expect(b).toMatchObject({ fileName: "b.png", widthPx: 100, crop: { zoom: 2 } });
    expect(await b?.originalImage.text()).toBe("original b");
    expect(await b?.croppedImage.text()).toBe("cropped b");
    expect(b?.croppedImage.type).toBe("image/webp");
    expect(b?.createdAt).toBeGreaterThan(NOW);
  });

  it("leave out pictures that storage has lost", async () => {
    const { file, missingCount } = await writeArchive(
      designWithPictures(),
      repositoryWith(picture("a")),
    );
    expect(missingCount).toBe(1);
    const { design, assets } = await readArchive(file);
    expect(assets).toHaveLength(1);
    expect(design.assetIds).toHaveLength(1);
    expect(design.layout.customByPanel["ribbon-s-panel"]?.[0]?.assetId).toBeNull();
  });

  it("are refused when they are something else, too new or damaged", async () => {
    const { file } = await writeArchive(designWithPictures(), repositoryWith(picture("a")));
    await expectFailure(new Blob(["not a zip file"]), "not-a-backup");
    await expectFailure(
      await changeFiles(file, (files) => delete files["manifest.json"]),
      "not-a-backup",
    );
    await expectFailure(
      await changeFiles(file, (files) => editJson(files, "manifest.json", { version: 99 })),
      "too-new",
    );
    await expectFailure(
      await changeFiles(file, (files) =>
        editJson(files, "design.json", { schemaVersion: DESIGN_SCHEMA_VERSION + 1 }),
      ),
      "too-new",
    );
    await expectFailure(
      await changeFiles(file, (files) => editJson(files, "design.json", { bagId: "unknown" })),
      "damaged",
    );
    await expectFailure(
      await changeFiles(file, (files) => delete files["pictures/a/original"]),
      "damaged",
    );
  });

  it("are refused when a picture is not a picture", async () => {
    const { file } = await writeArchive(designWithPictures(), repositoryWith(picture("a")));
    vi.mocked(loadImage).mockRejectedValue(new Error("Cannot decode"));
    await expectFailure(file, "damaged");
  });

  it("are not written when they would be too large to open", async () => {
    const large = picture("a");
    Object.defineProperty(large.originalImage, "size", { value: 500 * 1024 * 1024 });
    await expect(writeArchive(designWithPictures(), repositoryWith(large))).rejects.toMatchObject({
      reason: "too-large",
    });
  });

  it("are refused when they unpack to more than a picture may hold", async () => {
    const { file } = await writeArchive(designWithPictures(), repositoryWith(picture("a")));
    const bomb = await changeFiles(file, (files) => {
      files["pictures/a/original"] = new Uint8Array(41 * 1024 * 1024);
    });
    expect(bomb.size).toBeLessThan(1024 * 1024);
    await expectFailure(bomb, "too-large");
  });
});
