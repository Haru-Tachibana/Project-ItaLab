import { PATTERN_TARGETS } from "@/domain/bag";
import { PATTERN_LIMITS, PATTERN_TYPES, type PatternType } from "@/domain/pattern";
import { strings } from "@/i18n";
import { selectDesign, useDesignStore } from "@/stores/designStore";
import { Checkbox } from "../common/Checkbox";
import { ChoiceGroup } from "../common/ChoiceGroup";
import { ColourPicker } from "../common/ColourPicker";
import { Slider } from "../common/Slider";

const PATTERN_LABELS: Record<PatternType, string> = strings.patternTypes;

export function PatternControls() {
  const { pattern, patternTargets } = useDesignStore((state) => selectDesign(state).appearance);
  const updatePattern = useDesignStore((state) => state.updatePattern);
  const setPatternTarget = useDesignStore((state) => state.setPatternTarget);

  return (
    <div className="space-y-4">
      <ChoiceGroup
        legend={strings.configure.pattern}
        hideLegend
        choices={PATTERN_TYPES.map((type) => ({ value: type, label: PATTERN_LABELS[type] }))}
        value={pattern.type}
        onChange={(type) => updatePattern({ type })}
      />
      {pattern.type !== "solid" && (
        <>
          <fieldset className="flex flex-wrap items-center gap-x-6">
            <legend className="text-sm">{strings.configure.patternTargets}</legend>
            {PATTERN_TARGETS.map((target) => (
              <Checkbox
                key={target}
                label={strings.roles[target]}
                checked={patternTargets.includes(target)}
                onChange={(isEnabled) => setPatternTarget(target, isEnabled)}
              />
            ))}
          </fieldset>
          <ColourPicker
            label={strings.configure.patternColour}
            value={pattern.colour}
            onChange={(colour) => updatePattern({ colour })}
          />
          <Slider
            label={strings.configure.patternSize}
            unit=" mm"
            limits={PATTERN_LIMITS.sizeMm}
            value={pattern.sizeMm}
            onChange={(sizeMm) => updatePattern({ sizeMm })}
          />
          <Slider
            label={strings.configure.spacingX}
            unit=" mm"
            limits={PATTERN_LIMITS.spacingMm}
            value={pattern.spacingXMm}
            onChange={(spacingXMm) => updatePattern({ spacingXMm })}
          />
          <Slider
            label={strings.configure.spacingY}
            unit=" mm"
            limits={PATTERN_LIMITS.spacingMm}
            value={pattern.spacingYMm}
            onChange={(spacingYMm) => updatePattern({ spacingYMm })}
          />
          <Slider
            label={strings.configure.rotation}
            unit="°"
            limits={PATTERN_LIMITS.rotationDegrees}
            value={pattern.rotationDegrees}
            onChange={(rotationDegrees) => updatePattern({ rotationDegrees })}
          />
          <Slider
            label={strings.configure.density}
            limits={PATTERN_LIMITS.density}
            value={pattern.density}
            onChange={(density) => updatePattern({ density })}
          />
        </>
      )}
    </div>
  );
}
