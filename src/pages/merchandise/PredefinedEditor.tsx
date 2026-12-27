import { Link } from "react-router";
import { buttonStyles } from "@/components/common/buttonStyles";
import { PageHeading } from "@/components/common/PageHeading";
import { StepLinks } from "@/components/common/StepLinks";
import { WorkArea } from "@/components/common/WorkArea";
import { PredefinedControls } from "@/components/merchandise/PredefinedControls";
import { MerchandiseCanvas } from "@/components/merchandise/MerchandiseCanvas";
import { layoutName, useStrings } from "@/i18n";
import type { CurrentLayout } from "@/stores/currentLayout";
import { useDesignStore } from "@/stores/designStore";
import { CanvasToolbar } from "./CanvasToolbar";

/** Fills the fixed positions of a ready-made layout. */
export function PredefinedEditor({ layout }: { layout: CurrentLayout }) {
  const strings = useStrings();
  const clearAllSlots = useDesignStore((state) => state.clearAllSlots);
  const { template, slots, content } = layout;
  if (!template) {
    return (
      <div className="space-y-6">
        <PageHeading title={strings.merchandise.title} intro={strings.merchandise.needsLayout} />
        <Link to="/design/layout" className={buttonStyles.primary}>
          {strings.merchandise.chooseLayout}
        </Link>
      </div>
    );
  }

  const filledCount = Object.keys(content).length;
  return (
    <WorkArea
      stage={
        <CanvasToolbar
          status={strings.merchandise.progress(filledCount, slots.length)}
          clearLabel={strings.merchandise.clearAll}
          canClear={filledCount > 0}
          onClear={clearAllSlots}
        >
          <MerchandiseCanvas layout={layout} />
        </CanvasToolbar>
      }
    >
      <PageHeading title={strings.merchandise.title} intro={layoutName(template, strings)} />
      <PredefinedControls layout={layout} />
      <StepLinks current="merchandise" />
    </WorkArea>
  );
}
