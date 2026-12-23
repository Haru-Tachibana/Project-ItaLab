import { useState, type ReactNode } from "react";
import { materialRegistry } from "@/config/materials";
import { isOptionalComponent, type ColourRole } from "@/domain/bag";
import { strings } from "@/i18n";
import { useCurrentSceneModel } from "@/stores/sceneModel";
import { useDesignStore } from "@/stores/designStore";
import { ChoiceGroup } from "../common/ChoiceGroup";
import { ColourPicker } from "../common/ColourPicker";
import { PatternControls } from "../pattern/PatternControls";

export function AppearanceControls() {
  return (
    <div className="divide-y divide-line">
      <ControlSection title={strings.configure.material}>
        <MaterialSelector />
      </ControlSection>
      <ControlSection title={strings.configure.colours}>
        <ColourControls />
      </ControlSection>
      <ControlSection title={strings.configure.pattern}>
        <PatternControls />
      </ControlSection>
    </div>
  );
}

function ControlSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="py-5 first:pt-0 last:pb-0">
      <h2 className="mb-3 font-medium">{title}</h2>
      {children}
    </section>
  );
}

function MaterialSelector() {
  const { appearance } = useCurrentSceneModel();
  const setMaterial = useDesignStore((state) => state.setMaterial);
  return (
    <ChoiceGroup
      legend={strings.configure.material}
      hideLegend
      choices={materialRegistry.all.map(({ id, name }) => ({ value: id, label: name }))}
      value={appearance.materialId}
      onChange={setMaterial}
    />
  );
}

function ColourControls() {
  const { bag, appearance } = useCurrentSceneModel();
  const setColour = useDesignStore((state) => state.setColour);
  const hideComponent = useDesignStore((state) => state.hideComponent);
  const [selectedRole, setSelectedRole] = useState<ColourRole>("body");

  const activeRole = bag.colourRoles.includes(selectedRole) ? selectedRole : "body";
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
    <div className="space-y-4">
      <ChoiceGroup
        legend={strings.configure.colours}
        hideLegend
        choices={bag.colourRoles.map((role) => ({
          value: role,
          label: strings.roles[role],
          icon: <RoleSwatch colour={isHidden(role) ? null : appearance.colours[role]} />,
        }))}
        value={activeRole}
        onChange={setSelectedRole}
      />
      <ColourPicker
        label={strings.roles[activeRole]}
        value={appearance.colours[activeRole]}
        noneOption={noneOption}
        onChange={(hexColour) => setColour(activeRole, hexColour)}
      />
    </div>
  );
}

/** The part's current colour, or a dashed ring when the part is left off. */
function RoleSwatch({ colour }: { colour: string | null }) {
  return (
    <span
      className={`size-4 rounded-full border border-control ${colour ? "" : "border-dashed"}`}
      style={{ backgroundColor: colour ?? "transparent" }}
    />
  );
}
