import { PageHeading } from "@/components/common/PageHeading";
import { StepLinks } from "@/components/common/StepLinks";
import { WorkArea } from "@/components/common/WorkArea";
import { ArrangementControls } from "@/components/merchandise/ArrangementControls";
import { ArrangementCanvas } from "@/components/merchandise/ArrangementCanvas";
import { useStrings } from "@/i18n";
import type { CurrentLayout } from "@/stores/currentLayout";
import { useDesignStore } from "@/stores/designStore";
import { CanvasToolbar } from "./CanvasToolbar";

/** Builds an arrangement item by item. Pictures come in once there is an item to hold them. */
export function ArrangementEditor({ layout }: { layout: CurrentLayout }) {
  const strings = useStrings();
  const removeAllItems = useDesignStore((state) => state.removeAllItems);
  const { slots, content } = layout;
  const hasItems = slots.length > 0;
  const status = hasItems
    ? strings.merchandise.progress(Object.keys(content).length, slots.length)
    : strings.arrangement.empty;
  return (
    <WorkArea
      stage={
        <CanvasToolbar
          status={status}
          clearLabel={strings.merchandise.clearAll}
          canClear={hasItems}
          onClear={removeAllItems}
        >
          <ArrangementCanvas layout={layout} />
        </CanvasToolbar>
      }
    >
      <PageHeading title={strings.layout.modes.custom} intro={strings.arrangement.intro} />
      <ArrangementControls layout={layout} />
      <StepLinks current="merchandise" />
    </WorkArea>
  );
}
