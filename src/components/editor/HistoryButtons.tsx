import { strings } from "@/i18n";
import { useDesignStore } from "@/stores/designStore";
import { buttonStyles } from "../common/buttonStyles";

export function HistoryButtons() {
  const canUndo = useDesignStore((state) => state.history.past.length > 0);
  const canRedo = useDesignStore((state) => state.history.future.length > 0);
  const undo = useDesignStore((state) => state.undo);
  const redo = useDesignStore((state) => state.redo);
  return (
    <>
      <button type="button" className={buttonStyles.secondary} disabled={!canUndo} onClick={undo}>
        {strings.common.undo}
      </button>
      <button type="button" className={buttonStyles.secondary} disabled={!canRedo} onClick={redo}>
        {strings.common.redo}
      </button>
    </>
  );
}
