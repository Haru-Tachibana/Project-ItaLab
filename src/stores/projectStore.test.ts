import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { designRepository } from "@/services/storage";
import { StorageError } from "@/services/storage/StorageError";
import { selectDesign, useDesignStore } from "./designStore";
import { useLibraryStore } from "./libraryStore";
import { useProjectStore } from "./projectStore";

const project = () => useProjectStore.getState();
const library = () => useLibraryStore.getState();
const design = () => selectDesign(useDesignStore.getState());
const setBody = (colour: string) => useDesignStore.getState().setColour("body", colour);

await project().start();

beforeEach(async () => {
  vi.restoreAllMocks();
  await project().startNew();
  await library().refresh();
  for (const stored of library().designs ?? []) {
    await library().remove(stored);
  }
});

describe("projectStore", () => {
  it("saves a change by itself, but never an untouched design", async () => {
    expect(await designRepository.loadDraft()).toBe("none");
    setBody("#112233");
    expect(project().saveState).toBe("unsaved");
    await vi.waitFor(() => expect(project().saveState).toBe("saved"), { timeout: 3000 });
    expect(await designRepository.loadDraft()).toEqual({ design: design(), isInLibrary: false });
  });

  it("stores the newest version when edits arrive during a save", async () => {
    setBody("#112233");
    const saving = project().saveNow();
    setBody("#445566");
    await saving;
    await project().saveNow();
    expect(await designRepository.loadDraft()).toMatchObject({ design: design() });
    expect(project().saveState).toBe("saved");
  });

  it("keeps the library copy up to date once the design is in it", async () => {
    setBody("#112233");
    await project().addToLibrary("First");
    setBody("#445566");
    await project().saveNow();
    const stored = await designRepository.find(design().id);
    expect(stored).toMatchObject({ name: "First", appearance: { colours: { body: "#445566" } } });
    useDesignStore.getState().undo();
    expect(design().name).toBe("First");
  });

  it("reports a failed save, keeps the work open and recovers", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const failing = vi
      .spyOn(designRepository, "saveDraft")
      .mockRejectedValue(new StorageError("full", null));
    setBody("#112233");
    const { id } = design();
    expect(await project().startNew()).toBe(false);
    expect(design().id).toBe(id);
    expect(project()).toMatchObject({ saveState: "failed", failure: "full" });
    failing.mockRestore();
    expect(await project().saveNow()).toBe(true);
    expect(project()).toMatchObject({ saveState: "saved", failure: null });
  });

  it("opens another design and makes it the draft", async () => {
    setBody("#112233");
    await project().addToLibrary("First");
    const first = design();
    await project().startNew();
    expect(project()).toMatchObject({ hasStarted: false, isInLibrary: false });
    expect(await project().open(first.id)).toBe(true);
    expect(design()).toEqual(first);
    expect(await designRepository.loadDraft()).toEqual({ design: first, isInLibrary: true });
    expect(await project().open("missing")).toBe(false);
  });
});

describe("libraryStore", () => {
  it("renames, duplicates and removes", async () => {
    setBody("#112233");
    await project().addToLibrary("First");
    await library().duplicate(design());
    expect(
      library()
        .designs?.map(({ name }) => name)
        .sort(),
    ).toEqual(["First", "First 副本"]);

    await library().rename(design(), "Renamed");
    expect(design().name).toBe("Renamed");
    const copy = library().designs?.find(({ name }) => name === "First 副本");
    if (!copy) {
      throw new Error("Copy is missing");
    }
    await library().rename(copy, "Other");
    expect(
      library()
        .designs?.map(({ name }) => name)
        .sort(),
    ).toEqual(["Other", "Renamed"]);

    const removed = design();
    await library().remove(removed);
    expect(library().designs?.map(({ name }) => name)).toEqual(["Other"]);
    expect(design().id).not.toBe(removed.id);
    expect(await designRepository.loadDraft()).toBe("none");
  });
});
