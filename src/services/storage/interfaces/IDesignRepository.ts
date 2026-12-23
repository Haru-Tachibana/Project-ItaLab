import type { Design } from "@/domain/design";

export interface DesignLibrary {
  /** Most recently changed first. */
  designs: Design[];
  /** Designs that are kept in storage but cannot be opened. */
  unreadableCount: number;
}

export interface StoredDraft {
  design: Design;
  isInLibrary: boolean;
}

/** `unreadable` means a draft exists but cannot be opened. It is set aside, not deleted. */
export type DraftResult = StoredDraft | "none" | "unreadable";

export interface DesignThumbnail {
  designId: string;
  /** The design's `updatedAt` when the picture was made. A different value means it is stale. */
  designUpdatedAt: number;
  image: Blob;
}

/** Every method rejects with a StorageError. */
export interface IDesignRepository {
  loadDraft: () => Promise<DraftResult>;
  /**
   * Stores the design being worked on. When the library already holds this design, its copy is
   * updated too. Resolves to whether it does.
   */
  saveDraft: (design: Design) => Promise<boolean>;
  /**
   * Keeps a design while the page is closing, when there is no time to wait. `loadDraft` returns it
   * next time, unless a later `saveDraft` or `clearDraft` replaced it.
   */
  keepDraftOnExit: (design: Design) => void;
  clearDraft: () => Promise<void>;

  loadLibrary: () => Promise<DesignLibrary>;
  /** Resolves to null when the design is missing or cannot be read. */
  find: (designId: string) => Promise<Design | null>;
  saveToLibrary: (design: Design) => Promise<void>;
  removeFromLibrary: (designId: string) => Promise<void>;

  findThumbnail: (designId: string) => Promise<DesignThumbnail | null>;
  saveThumbnail: (thumbnail: DesignThumbnail) => Promise<void>;

  /** Deletes every design, draft, thumbnail and picture, including unreadable ones. */
  removeEverything: () => Promise<void>;
}
