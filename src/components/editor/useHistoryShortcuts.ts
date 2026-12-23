import { useEffect } from "react";
import { useDesignStore } from "@/stores/designStore";

/** Text fields and open windows have their own use for these keys. */
function isBusyElsewhere(event: KeyboardEvent): boolean {
  const isTyping =
    event.target instanceof HTMLInputElement && ["text", "search"].includes(event.target.type);
  return isTyping || document.querySelector("dialog[open]") !== null;
}

/** Undoes with Ctrl or Command and Z. Adding Shift, or pressing Y instead, redoes. */
export function useHistoryShortcuts(): void {
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.altKey || isBusyElsewhere(event)) {
        return;
      }
      const key = event.key.toLowerCase();
      const { undo, redo } = useDesignStore.getState();
      if (key === "z") {
        event.preventDefault();
        (event.shiftKey ? redo : undo)();
      } else if (key === "y") {
        event.preventDefault();
        redo();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);
}
