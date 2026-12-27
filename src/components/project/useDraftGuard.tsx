import { useState, type ReactNode } from "react";
import { useStrings } from "@/i18n";
import { selectDesign, useDesignStore } from "@/stores/designStore";
import { useProjectStore } from "@/stores/projectStore";
import { buttonStyles } from "../common/buttonStyles";
import { ConfirmDialog } from "../common/ConfirmDialog";

/**
 * Protects a draft that is not in the library. Actions that replace the current design go through
 * `guard`, which asks first when work would be lost. Render `dialog` anywhere in the component.
 */
export function useDraftGuard(): { guard: (action: () => void) => void; dialog: ReactNode } {
  const strings = useStrings();
  const [waiting, setWaiting] = useState<{ action: () => void } | null>(null);
  const addToLibrary = useProjectStore((state) => state.addToLibrary);

  const guard = (action: () => void) => {
    const { hasStarted, isInLibrary } = useProjectStore.getState();
    if (hasStarted && !isInLibrary) {
      setWaiting({ action });
    } else {
      action();
    }
  };

  const close = () => setWaiting(null);
  const saveAndContinue = async (action: () => void) => {
    if (await addToLibrary(selectDesign(useDesignStore.getState()).name)) {
      action();
    }
  };

  const dialog = waiting && (
    <ConfirmDialog
      title={strings.dialogs.leaveTitle}
      body={strings.dialogs.leaveBody}
      confirmLabel={strings.dialogs.leaveSave}
      onClose={close}
      onConfirm={() => {
        close();
        void saveAndContinue(waiting.action);
      }}
    >
      <button
        type="button"
        className={buttonStyles.secondary}
        onClick={() => {
          close();
          waiting.action();
        }}
      >
        {strings.dialogs.leaveDiscard}
      </button>
    </ConfirmDialog>
  );
  return { guard, dialog };
}
