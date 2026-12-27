import { useStrings } from "@/i18n";
import { useDesignStore } from "@/stores/designStore";
import { IconButton } from "../common/IconButton";
import { useHistoryShortcuts } from "./useHistoryShortcuts";

export function HistoryButtons() {
  const strings = useStrings();
  const canUndo = useDesignStore((state) => state.history.past.length > 0);
  const canRedo = useDesignStore((state) => state.history.future.length > 0);
  const undo = useDesignStore((state) => state.undo);
  const redo = useDesignStore((state) => state.redo);
  useHistoryShortcuts();
  return (
    <div className="flex rounded-full bg-canvas">
      <IconButton
        isCompact
        icon="undo"
        label={strings.common.undo}
        disabled={!canUndo}
        onClick={undo}
      />
      <IconButton
        isCompact
        icon="redo"
        label={strings.common.redo}
        disabled={!canRedo}
        onClick={redo}
      />
    </div>
  );
}
