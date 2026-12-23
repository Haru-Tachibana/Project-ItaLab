import type { ReactNode } from "react";
import { buttonStyles } from "@/components/common/buttonStyles";
import { HistoryButtons } from "@/components/editor/HistoryButtons";

interface CanvasToolbarProps {
  status?: string;
  clearLabel: string;
  canClear: boolean;
  onClear: () => void;
  /** The close view of the display window. */
  children: ReactNode;
}

/** The backdrop around the display window, with undo, progress and a clear button above it. */
export function CanvasToolbar(props: CanvasToolbarProps) {
  const { status, clearLabel, canClear, onClear, children } = props;
  return (
    <div className="rounded-[2rem] bg-stage px-3 pt-3 pb-4 sm:px-8 sm:pb-8">
      <div className="mb-2 flex items-center justify-between">
        <HistoryButtons />
        <p className="text-sm text-muted tabular-nums" aria-live="polite">
          {status}
        </p>
        <button
          type="button"
          className={buttonStyles.overlay}
          disabled={!canClear}
          onClick={onClear}
        >
          {clearLabel}
        </button>
      </div>
      {children}
    </div>
  );
}
