export type StorageFailureReason = "full" | "unavailable";

/** The only error that repositories throw, whatever database is behind them. */
export class StorageError extends Error {
  readonly reason: StorageFailureReason;

  constructor(reason: StorageFailureReason, cause: unknown) {
    super(`Storage failed: ${reason}`, { cause });
    this.name = "StorageError";
    this.reason = reason;
  }
}

/** Reports a failure to the console and says what to tell the user. */
export function storageFailureReason(error: unknown): StorageFailureReason {
  console.error("Storage operation failed", error);
  return error instanceof StorageError ? error.reason : "unavailable";
}
