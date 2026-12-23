import { useState, type ReactNode } from "react";
import { materialRegistry } from "@/config/materials";
import type { ColourRole } from "@/domain/bag";
import { strings } from "@/i18n";
import { useCurrentSceneModel } from "@/stores/sceneModel";
import { useDesignStore } from "@/stores/designStore";
import { Checkbox } from "../common/Checkbox";
import { ChoiceGroup } from "../common/ChoiceGroup";
import { ColourPicker } from "../common/ColourPicker";
import { PatternControls } from "../pattern/PatternControls";

export function AppearanceControls() {
  return (
    <div className="divide-y divide-line">
      <ControlSection title={strings.configure.material}>
        <MaterialSelector />
      </ControlSection>
      <ControlSection title={strings.configure.components}>
        <ComponentToggles />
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

function ComponentToggles() {
  const { bag, appearance } = useCurrentSceneModel();
  const setComponentVisible = useDesignStore((state) => state.setComponentVisible);
  return (
    <div className="flex flex-wrap gap-x-6">
      {bag.optionalComponents.map((component) => (
        <Checkbox
          key={component}
          label={strings.components[component]}
          checked={appearance.visibleComponents[component]}
          onChange={(isVisible) => setComponentVisible(component, isVisible)}
        />
      ))}
    </div>
  );
}

function ColourControls() {
  const { bag, appearance } = useCurrentSceneModel();
  const setColour = useDesignStore((state) => state.setColour);
  const [selectedRole, setSelectedRole] = useState<ColourRole>("body");

  const hiddenRoles: readonly ColourRole[] = bag.optionalComponents.filter(
    (component) => !appearance.visibleComponents[component],
  );
  const availableRoles = bag.colourRoles.filter((role) => !hiddenRoles.includes(role));
  const activeRole = availableRoles.includes(selectedRole) ? selectedRole : "body";

  return (
    <div className="space-y-4">
      <ChoiceGroup
        legend={strings.configure.colours}
        hideLegend
        choices={availableRoles.map((role) => ({
          value: role,
          label: strings.roles[role],
          icon: (
            <span
              className="size-4 rounded-full border border-control"
              style={{ backgroundColor: appearance.colours[role] }}
            />
          ),
        }))}
        value={activeRole}
        onChange={setSelectedRole}
      />
      <ColourPicker
        label={strings.roles[activeRole]}
        value={appearance.colours[activeRole]}
        onChange={(hexColour) => setColour(activeRole, hexColour)}
      />
    </div>
  );
}
