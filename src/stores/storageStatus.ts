import { useCallback, useEffect, useState } from "react";
import {
  readStorageStatus,
  requestPersistentStorage,
  type StorageStatus,
} from "@/services/storage/persistence";

/** How much this site stores and whether the browser may clear it. Null while it is looked up. */
export function useStorageStatus() {
  const [status, setStatus] = useState<StorageStatus | null>(null);
  const [wasDeclined, setWasDeclined] = useState(false);

  const refresh = useCallback(async () => setStatus(await readStorageStatus()), []);
  useEffect(() => {
    let isCurrent = true;
    void readStorageStatus().then((latest) => {
      if (isCurrent) {
        setStatus(latest);
      }
    });
    return () => {
      isCurrent = false;
    };
  }, []);

  const requestPersistence = async () => {
    setWasDeclined(!(await requestPersistentStorage()));
    await refresh();
  };
  return { status, wasDeclined, refresh, requestPersistence };
}
