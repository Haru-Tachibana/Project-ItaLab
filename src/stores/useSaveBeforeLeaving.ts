import { useEffect } from "react";
import { useProjectStore } from "./projectStore";

/** Saves without waiting for autosave when the page is hidden, reloaded or closed. */
export function useSaveBeforeLeaving(): void {
  const saveBeforeLeaving = useProjectStore((state) => state.saveBeforeLeaving);
  useEffect(() => {
    const saveWhenHidden = () => {
      if (document.visibilityState === "hidden") {
        saveBeforeLeaving();
      }
    };
    // Phones may only report the first event, and reloads in some browsers only the second.
    document.addEventListener("visibilitychange", saveWhenHidden);
    window.addEventListener("pagehide", saveBeforeLeaving);
    return () => {
      document.removeEventListener("visibilitychange", saveWhenHidden);
      window.removeEventListener("pagehide", saveBeforeLeaving);
    };
  }, [saveBeforeLeaving]);
}
