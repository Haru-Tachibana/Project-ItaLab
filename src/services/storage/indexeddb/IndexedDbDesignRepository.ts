import type { Design } from "@/domain/design";
import type {
  DesignLibrary,
  DesignThumbnail,
  DraftResult,
  IDesignRepository,
} from "../interfaces/IDesignRepository";
import { clearExitDraft, keepExitDraft, readExitDraft } from "../exitDraft";
import { readStoredDesign } from "../readStoredDesign";
import { toBlob, toStoredImage, withStorageErrors, type ItalabDatabase } from "./database";

const CURRENT_DRAFT_KEY = "current";
const UNREADABLE_DRAFT_KEY = "unreadable";

export class IndexedDbDesignRepository implements IDesignRepository {
  private readonly database: ItalabDatabase;

  constructor(database: ItalabDatabase) {
    this.database = database;
  }

  loadDraft(): Promise<DraftResult> {
    const { designs, drafts } = this.database;
    return withStorageErrors(async () => {
      const exitDraft = readExitDraft();
      if (exitDraft) {
        return { design: exitDraft, isInLibrary: await this.saveDraft(exitDraft) };
      }
      const record = await drafts.get(CURRENT_DRAFT_KEY);
      if (!record) {
        return "none";
      }
      const design = readStoredDesign(record.design);
      if (!design) {
        // The next autosave would overwrite it, so it moves out of the way.
        await drafts.put({ ...record, key: UNREADABLE_DRAFT_KEY });
        await drafts.delete(CURRENT_DRAFT_KEY);
        return "unreadable";
      }
      const isInLibrary = (await designs.where("id").equals(design.id).count()) > 0;
      return { design, isInLibrary };
    });
  }

  saveDraft(design: Design): Promise<boolean> {
    const { designs, drafts } = this.database;
    return withStorageErrors(async () => {
      const isStoredInLibrary = await this.database.transaction("rw", designs, drafts, async () => {
        await drafts.put({ key: CURRENT_DRAFT_KEY, design });
        const isInLibrary = (await designs.where("id").equals(design.id).count()) > 0;
        if (isInLibrary) {
          await designs.put(design);
        }
        return isInLibrary;
      });
      clearExitDraft();
      return isStoredInLibrary;
    });
  }

  keepDraftOnExit(design: Design): void {
    keepExitDraft(design);
  }

  clearDraft(): Promise<void> {
    return withStorageErrors(async () => {
      await this.database.drafts.delete(CURRENT_DRAFT_KEY);
      clearExitDraft();
    });
  }

  loadLibrary(): Promise<DesignLibrary> {
    return withStorageErrors(async () => {
      const records = await this.database.designs.orderBy("updatedAt").reverse().toArray();
      const designs = records.map(readStoredDesign).filter((design) => design !== null);
      return { designs, unreadableCount: records.length - designs.length };
    });
  }

  find(designId: string): Promise<Design | null> {
    return withStorageErrors(async () => {
      const record = await this.database.designs.get(designId);
      return record ? readStoredDesign(record) : null;
    });
  }

  saveToLibrary(design: Design): Promise<void> {
    return withStorageErrors(async () => {
      await this.database.designs.put(design);
    });
  }

  removeFromLibrary(designId: string): Promise<void> {
    const { designs, thumbnails } = this.database;
    return withStorageErrors(() =>
      this.database.transaction("rw", designs, thumbnails, async () => {
        await designs.delete(designId);
        await thumbnails.delete(designId);
      }),
    );
  }

  findThumbnail(designId: string): Promise<DesignThumbnail | null> {
    return withStorageErrors(async () => {
      const record = await this.database.thumbnails.get(designId);
      return record ? { ...record, image: toBlob(record.image) } : null;
    });
  }

  saveThumbnail(thumbnail: DesignThumbnail): Promise<void> {
    return withStorageErrors(async () => {
      const image = await toStoredImage(thumbnail.image);
      await this.database.thumbnails.put({ ...thumbnail, image });
    });
  }

  removeEverything(): Promise<void> {
    const { tables } = this.database;
    return withStorageErrors(async () => {
      await this.database.transaction("rw", tables, () =>
        Promise.all(tables.map((table) => table.clear())),
      );
      clearExitDraft();
    });
  }
}
