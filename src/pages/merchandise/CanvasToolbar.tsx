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
    <div className="rounded-3xl bg-stage p-2.5 sm:rounded-[2rem] sm:px-8 sm:pt-3 sm:pb-8">
      <div className="mb-1.5 flex sm:mb-2 items-center justify-between">
        <HistoryButtons />
        <p className="text-[0.8125rem] text-muted tabular-nums" aria-live="polite">
          {status}
        </p>
        <button
          type="button"
          className={buttonStyles.compactOverlay}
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
