import { PATTERN_TARGETS } from "@/domain/bag";
import {
  PATTERN_LIMITS,
  PATTERN_TYPES,
  type PatternSettings,
  type PatternType,
} from "@/domain/pattern";
import { useStrings } from "@/i18n";
import { SampleCanvas } from "@/rendering/SampleCanvas";
import { selectDesign, useDesignStore } from "@/stores/designStore";
import { Checkbox } from "../common/Checkbox";
import { ColourPicker } from "../common/ColourPicker";
import { ControlSection } from "../common/ControlSection";
import { Slider } from "../common/Slider";
import { SwatchChoiceGroup } from "../common/SwatchChoiceGroup";

/** Samples use a fixed size, so they stay recognisable whatever size the user picks. */
const SAMPLE_MOTIF: Record<PatternType, Pick<PatternSettings, "sizeMm" | "density">> = {
  solid: { sizeMm: 6, density: 1 },
  dots: { sizeMm: 5, density: 1.3 },
  hearts: { sizeMm: 8, density: 1.7 },
};

export function PatternControls() {
  const strings = useStrings();
  const { pattern, patternTargets, colours } = useDesignStore(
    (state) => selectDesign(state).appearance,
  );
  const updatePattern = useDesignStore((state) => state.updatePattern);
  const setPatternTarget = useDesignStore((state) => state.setPatternTarget);

  return (
    <ControlSection
      title={strings.configure.pattern}
      detail={pattern.type === "solid" ? undefined : strings.patternTypes[pattern.type]}
    >
      <div className="space-y-5">
        <SwatchChoiceGroup
          legend={strings.configure.pattern}
          choices={PATTERN_TYPES.map((type) => ({
            value: type,
            label: strings.patternTypes[type],
            sample: (
              <SampleCanvas
                colour={colours.body}
                pattern={{ type, colour: pattern.colour, ...SAMPLE_MOTIF[type] }}
              />
            ),
          }))}
          value={pattern.type}
          onChange={(type) => updatePattern({ type })}
        />
        {pattern.type !== "solid" && (
          <>
            <ColourPicker
              label={strings.configure.patternColour}
              value={pattern.colour}
              onChange={(colour) => updatePattern({ colour })}
            />
            <div className="space-y-1">
              <Slider
                label={strings.configure.patternSize}
                unit=" mm"
                limits={PATTERN_LIMITS.sizeMm}
                value={pattern.sizeMm}
                onChange={(sizeMm) => updatePattern({ sizeMm })}
              />
              <Slider
                label={strings.configure.density}
                limits={PATTERN_LIMITS.density}
                value={pattern.density}
                onChange={(density) => updatePattern({ density })}
              />
            </div>
            <fieldset className="flex items-center gap-x-5">
              <legend className="float-left mr-5 text-sm">
                {strings.configure.patternTargets}
              </legend>
              {PATTERN_TARGETS.map((target) => (
                <Checkbox
                  key={target}
                  label={strings.roles[target]}
                  checked={patternTargets.includes(target)}
                  onChange={(isEnabled) => setPatternTarget(target, isEnabled)}
                />
              ))}
            </fieldset>
          </>
        )}
      </div>
    </ControlSection>
  );
}
