import { materialRegistry } from "@/config/materials";
import { isOptionalComponent, type ColourRole } from "@/domain/bag";
import { strings } from "@/i18n";
import { SampleCanvas } from "@/rendering/SampleCanvas";
import { useDesignStore } from "@/stores/designStore";
import { useEditorStore } from "@/stores/editorStore";
import { useCurrentSceneModel } from "@/stores/sceneModel";
import { ChoiceGroup } from "../common/ChoiceGroup";
import { ColourPicker } from "../common/ColourPicker";
import { ControlSection } from "../common/ControlSection";
import { SwatchChoiceGroup } from "../common/SwatchChoiceGroup";
import { PatternControls } from "../pattern/PatternControls";

export function AppearanceControls() {
  return (
    <div className="space-y-9">
      <MaterialControls />
      <ColourControls />
      <PatternControls />
    </div>
  );
}

export function MaterialControls() {
  const { appearance, material } = useCurrentSceneModel();
  const setMaterial = useDesignStore((state) => state.setMaterial);
  return (
    <ControlSection title={strings.configure.material} detail={material.name}>
      <SwatchChoiceGroup
        legend={strings.configure.material}
        choices={materialRegistry.all.map((option) => ({
          value: option.id,
          label: option.name,
          sample: <SampleCanvas colour={appearance.colours.body} material={option} />,
        }))}
        value={appearance.materialId}
        onChange={setMaterial}
      />
    </ControlSection>
  );
}

export function ColourControls() {
  const { bag, appearance } = useCurrentSceneModel();
  const setColour = useDesignStore((state) => state.setColour);
  const hideComponent = useDesignStore((state) => state.hideComponent);
  const pickedRole = useEditorStore((state) => state.pickedRole);
  const pickRole = useEditorStore((state) => state.pickRole);

  const activeRole = bag.colourRoles.includes(pickedRole) ? pickedRole : "body";
  const isHidden = (role: ColourRole) =>
    isOptionalComponent(role) && !appearance.visibleComponents[role];
  const noneOption = isOptionalComponent(activeRole)
    ? {
        label: strings.withoutComponent[activeRole],
        isSelected: isHidden(activeRole),
        onSelect: () => hideComponent(activeRole),
      }
    : undefined;

  return (
    <ControlSection title={strings.configure.colours}>
      <div className="space-y-3">
        <ChoiceGroup
          legend={strings.configure.colours}
          look="pills"
          choices={bag.colourRoles.map((role) => ({
            value: role,
            label: strings.roles[role],
            icon: <RoleDot colour={isHidden(role) ? null : appearance.colours[role]} />,
          }))}
          value={activeRole}
          onChange={pickRole}
        />
        <ColourPicker
          label={strings.roles[activeRole]}
          value={appearance.colours[activeRole]}
          noneOption={noneOption}
          onChange={(hexColour) => setColour(activeRole, hexColour)}
        />
      </div>
    </ControlSection>
  );
}

/** The part's current colour, or an empty ring when the part is left off. */
function RoleDot({ colour }: { colour: string | null }) {
  return (
    <span
      className={`size-2.5 rounded-full ${colour ? "inset-ring inset-ring-black/20" : "border border-control"}`}
      style={{ backgroundColor: colour ?? "transparent" }}
    />
  );
}
