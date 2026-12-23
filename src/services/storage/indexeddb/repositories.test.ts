import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Asset } from "@/domain/asset";
import type { Design } from "@/domain/design";
import { createDefaultDesign } from "@/stores/designStore";
import { StorageError } from "../StorageError";
import { ItalabDatabase, withStorageErrors } from "./database";
import { IndexedDbAssetRepository } from "./IndexedDbAssetRepository";
import { IndexedDbDesignRepository } from "./IndexedDbDesignRepository";

let database: ItalabDatabase;
let designs: IndexedDbDesignRepository;
let assets: IndexedDbAssetRepository;

beforeEach(() => {
  database = new ItalabDatabase(crypto.randomUUID());
  designs = new IndexedDbDesignRepository(database);
  assets = new IndexedDbAssetRepository(database);
  // Unreadable records are reported to the console on purpose.
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

function design(changes: Partial<Design> = {}): Design {
  return { ...createDefaultDesign(), ...changes };
}

/** Writes data that the types would not allow, as an older or damaged database might hold. */
function damaged(id: string): Design {
  return { id, schemaVersion: 1, updatedAt: 1 } as unknown as Design;
}

function asset(id: string, createdAt: number): Asset {
  return {
    id,
    createdAt,
    fileName: `${id}.png`,
    widthPx: 1,
    heightPx: 1,
    crop: { zoom: 1, rotationDegrees: 0, centreX: 0.5, centreY: 0.5 },
    originalImage: new Blob(["original"], { type: "image/png" }),
    croppedImage: new Blob(["cropped"], { type: "image/webp" }),
  };
}

describe("IndexedDbDesignRepository", () => {
  it("keeps the draft apart from the library until the design is added", async () => {
    const first = design();
    expect(await designs.loadDraft()).toBe("none");
    expect(await designs.saveDraft(first)).toBe(false);
    expect(await designs.loadDraft()).toEqual({ design: first, isInLibrary: false });
    expect((await designs.loadLibrary()).designs).toEqual([]);

    await designs.saveToLibrary(first);
    const changed = { ...first, updatedAt: first.updatedAt + 1 };
    expect(await designs.saveDraft(changed)).toBe(true);
    expect(await designs.find(first.id)).toEqual(changed);
  });

  it("does not bring back a deleted design", async () => {
    const first = design();
    await designs.saveToLibrary(first);
    await designs.removeFromLibrary(first.id);
    expect(await designs.saveDraft(first)).toBe(false);
    expect(await designs.find(first.id)).toBeNull();
  });

  it("lists the latest changes first and counts unreadable designs", async () => {
    const older = design({ updatedAt: 10 });
    const newer = design({ updatedAt: 20 });
    await designs.saveToLibrary(older);
    await designs.saveToLibrary(newer);
    await database.designs.put(damaged("broken"));
    await designs.saveToLibrary(design({ bagId: "no-such-bag" }));
    expect(await designs.loadLibrary()).toEqual({ designs: [newer, older], unreadableCount: 2 });
  });

  it("prefers the changes kept while the page was closing", async () => {
    const first = design();
    await designs.saveDraft(first);
    const latest = { ...first, updatedAt: first.updatedAt + 1 };
    designs.keepDraftOnExit(latest);
    expect(await designs.loadDraft()).toEqual({ design: latest, isInLibrary: false });
    expect(localStorage).toHaveLength(0);
    expect(await designs.loadDraft()).toEqual({ design: latest, isInLibrary: false });
  });

  it("sets an unreadable draft aside", async () => {
    await database.drafts.put({ key: "current", design: damaged("broken") });
    expect(await designs.loadDraft()).toBe("unreadable");
    expect(await designs.loadDraft()).toBe("none");
    expect(await database.drafts.count()).toBe(1);
  });
});

describe("removeEverything", () => {
  it("empties every table and the changes kept on exit", async () => {
    const stored = design();
    await assets.save(asset("picture", 1));
    await designs.saveToLibrary(stored);
    await designs.saveDraft(stored);
    designs.keepDraftOnExit(stored);
    await designs.removeEverything();
    expect(await designs.loadDraft()).toBe("none");
    expect(await designs.loadLibrary()).toEqual({ designs: [], unreadableCount: 0 });
    expect(await assets.find("picture")).toBeNull();
  });
});

describe("IndexedDbAssetRepository", () => {
  it("returns pictures as they were stored", async () => {
    await assets.save(asset("cat", 1));
    const stored = await assets.find("cat");
    expect(stored?.croppedImage.type).toBe("image/webp");
    expect(await stored?.croppedImage.text()).toBe("cropped");
    expect(await stored?.originalImage.text()).toBe("original");
    expect(await assets.find("dog")).toBeNull();
  });

  it("removes only old pictures that nothing uses", async () => {
    for (const [id, createdAt] of [
      ["in-draft", 1],
      ["in-library", 1],
      ["unused", 1],
      ["recent", 100],
    ] as const) {
      await assets.save(asset(id, createdAt));
    }
    await designs.saveDraft(design({ assetIds: ["in-draft"] }));
    await designs.saveToLibrary(design({ assetIds: ["in-library"] }));
    await assets.removeUnused(50);
    expect(await database.assets.toCollection().primaryKeys()).toEqual([
      "in-draft",
      "in-library",
      "recent",
    ]);
  });

  it("removes nothing while a design is unreadable", async () => {
    await assets.save(asset("unused", 1));
    await database.designs.put(damaged("broken"));
    await assets.removeUnused(50);
    expect(await assets.find("unused")).not.toBeNull();
  });
});

describe("withStorageErrors", () => {
  it("recognises a full disk, also inside another error", async () => {
    const quota = Object.assign(new Error("full"), { name: "QuotaExceededError" });
    const wrapped = Object.assign(new Error("aborted"), { inner: quota });
    for (const [error, reason] of [
      [quota, "full"],
      [wrapped, "full"],
      [new Error("other"), "unavailable"],
    ] as const) {
      const failure = await withStorageErrors(() => Promise.reject(error)).catch(
        (caught: unknown) => caught,
      );
      expect(failure).toBeInstanceOf(StorageError);
      expect((failure as StorageError).reason).toBe(reason);
    }
  });
});
