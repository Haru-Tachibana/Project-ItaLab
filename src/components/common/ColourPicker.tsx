import { useId, useState } from "react";
import { COLOUR_SWATCHES } from "@/config/appearances";
import { parseHexColour } from "@/domain/colour";
import { strings } from "@/i18n";

interface ColourPickerProps {
  /** What is being coloured, used to label the controls. */
  label: string;
  value: string;
  onChange: (hexColour: string) => void;
  /** Adds a "none" choice, for parts that can be left off. */
  noneOption?: { label: string; isSelected: boolean; onSelect: () => void };
}

/** Preset swatches, the system colour picker and direct HEX entry. */
export function ColourPicker({ label, value, onChange, noneOption }: ColourPickerProps) {
  return (
    <div role="group" aria-label={label} className="space-y-3">
      {noneOption && (
        <button
          type="button"
          aria-pressed={noneOption.isSelected}
          className="min-h-10 w-full rounded-md border border-control bg-surface text-sm hover:bg-sunken aria-pressed:border-accent aria-pressed:bg-accent-soft aria-pressed:text-accent-strong"
          onClick={noneOption.onSelect}
        >
          {noneOption.label}
        </button>
      )}
      <div className="grid grid-cols-6 gap-2">
        {COLOUR_SWATCHES.map((swatch) => (
          <button
            key={swatch}
            type="button"
            aria-label={swatch}
            aria-pressed={swatch === value && !noneOption?.isSelected}
            className="h-10 rounded-md border border-control aria-pressed:outline-2 aria-pressed:outline-offset-2 aria-pressed:outline-ink"
            style={{ backgroundColor: swatch }}
            onClick={() => onChange(swatch)}
          />
        ))}
      </div>
      <div className="flex items-start gap-2">
        <input
          type="color"
          aria-label={strings.configure.pickColour}
          className="h-11 w-14 shrink-0 cursor-pointer rounded-md border border-control bg-surface p-1"
          value={value.toLowerCase()}
          onChange={(event) => onChange(event.target.value.toUpperCase())}
        />
        {/* Remounting on an outside change discards any half-typed text. */}
        <HexInput key={value} value={value} onChange={onChange} />
      </div>
    </div>
  );
}

function HexInput({ value, onChange }: Pick<ColourPickerProps, "value" | "onChange">) {
  const [draft, setDraft] = useState(value);
  const [hasError, setHasError] = useState(false);
  const errorId = useId();

  const commit = () => {
    const parsed = parseHexColour(draft);
    setHasError(parsed === null);
    if (parsed && parsed !== value) {
      onChange(parsed);
    }
  };

  return (
    <div className="min-w-0 flex-1">
      <input
        type="text"
        aria-label={strings.configure.hexLabel}
        aria-invalid={hasError}
        aria-describedby={hasError ? errorId : undefined}
        className="h-11 w-full rounded-md border border-control bg-surface px-3 font-mono text-sm uppercase aria-invalid:border-accent-strong"
        value={draft}
        spellCheck={false}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            commit();
          }
        }}
      />
      {hasError && (
        <p id={errorId} role="alert" className="mt-1 text-sm text-accent-strong">
          {strings.configure.hexError}
        </p>
      )}
    </div>
  );
}
