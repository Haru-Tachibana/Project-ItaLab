import { useState } from "react";
import { type Strings, useStrings } from "@/i18n";
import { selectDesign, useDesignStore } from "@/stores/designStore";
import { useProjectStore, type SaveState } from "@/stores/projectStore";
import { buttonStyles } from "../common/buttonStyles";
import { NameDialog } from "./NameDialog";

function describeState(saveState: SaveState, isInLibrary: boolean, strings: Strings): string {
  const { states } = strings.saving;
  if (saveState === "failed") {
    return states.failed;
  }
  // Changes are stored within a second, so waiting for that already counts as saving.
  if (saveState !== "saved") {
    return states.saving;
  }
  return isInLibrary ? states.savedDesign : states.savedDraft;
}

/** Shows whether the current design is stored, and adds it to the library. */
export function SaveBar() {
  const strings = useStrings();
  const { hasStarted, isInLibrary, saveState, failure, wasDraftUnreadable } = useProjectStore();
  const saveNow = useProjectStore((state) => state.saveNow);
  const addToLibrary = useProjectStore((state) => state.addToLibrary);
  const name = useDesignStore((state) => selectDesign(state).name);
  const [isNaming, setIsNaming] = useState(false);
  const showsState = hasStarted || saveState === "failed";

  return (
    <div className="contents xl:flex xl:items-center xl:gap-3">
      <p
        role="status"
        aria-label={strings.saving.label}
        className={`mr-auto whitespace-nowrap xl:order-1 xl:mr-0 ${saveState === "failed" ? "text-berry" : "text-muted"}`}
      >
        {showsState && describeState(saveState, isInLibrary, strings)}
      </p>
      {!isInLibrary && (
        <button type="button" className={buttonStyles.compact} onClick={() => setIsNaming(true)}>
          {strings.saving.addToLibrary}
        </button>
      )}
      {wasDraftUnreadable && !hasStarted && (
        <p role="status" className="order-last w-full py-1 text-muted xl:w-56">
          {strings.saving.unreadableDraft}
        </p>
      )}
      {failure && (
        <div
          role="alert"
          className="fixed inset-x-4 bottom-4 z-30 mx-auto flex max-w-xl items-center gap-4 rounded-3xl border-2 border-accent bg-canvas p-4 text-sm shadow-lg"
        >
          <p className="flex-1 text-berry">{strings.saving.failures[failure]}</p>
          <button type="button" className={buttonStyles.secondary} onClick={() => void saveNow()}>
            {strings.saving.retry}
          </button>
        </div>
      )}
      {isNaming && (
        <NameDialog
          currentName={name}
          onClose={() => setIsNaming(false)}
          onConfirm={(newName) => {
            setIsNaming(false);
            void addToLibrary(newName);
          }}
        />
      )}
    </div>
  );
}
