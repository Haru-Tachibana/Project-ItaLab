import { ChoiceGroup } from "@/components/common/ChoiceGroup";
import { PageHeading } from "@/components/common/PageHeading";
import { StepLinks } from "@/components/common/StepLinks";
import { LayoutGallery } from "@/components/layout/LayoutGallery";
import { ModePreview } from "@/components/layout/ModePreview";
import { LAYOUT_MODES } from "@/domain/design";
import { useStrings } from "@/i18n";
import { useCurrentLayout } from "@/stores/currentLayout";
import { useDesignStore } from "@/stores/designStore";

export function LayoutPage() {
  const strings = useStrings();
  const { mode } = useCurrentLayout();
  const setLayoutMode = useDesignStore((state) => state.setLayoutMode);
  return (
    <div className="space-y-6">
      <PageHeading title={strings.layout.title} intro={strings.layout.intro} />
      <div className="max-w-md">
        <ChoiceGroup
          legend={strings.layout.mode}
          look="segments"
          choices={LAYOUT_MODES.map((value) => ({ value, label: strings.layout.modes[value] }))}
          value={mode}
          onChange={setLayoutMode}
        />
      </div>
      {mode === "predefined" ? <LayoutGallery /> : <ModePreview mode={mode} />}
      <div className="sticky bottom-0 z-10 border-t border-line bg-canvas py-3">
        <StepLinks current="layout" />
      </div>
    </div>
  );
}
