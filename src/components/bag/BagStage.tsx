import type { ReactNode } from "react";
import type { SceneModel } from "@/domain/scene";
import { CurrentLayoutContents } from "../layout/CurrentLayoutContents";
import { BagPreview } from "./BagPreview";

interface BagStageProps {
  model: SceneModel;
  label: string;
  className: string;
  /** Controls laid over the top corners. */
  children?: ReactNode;
}

/** The current bag, with its merchandise, on a large polka-dot backdrop. */
export function BagStage({ model, label, className, children }: BagStageProps) {
  return (
    <div className={`relative stage-dots rounded-3xl bg-stage p-4 sm:p-8 ${className}`}>
      <BagPreview model={model} label={label} className="size-full">
        <CurrentLayoutContents showEmptySlots={false} />
      </BagPreview>
      {children && (
        <div className="absolute inset-x-3 top-3 flex items-center justify-between">{children}</div>
      )}
    </div>
  );
}
