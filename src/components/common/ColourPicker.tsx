import { useId, useState, type ReactNode } from "react";
import { COLOUR_SWATCHES } from "@/config/colours";
import { parseHexColour } from "@/domain/colour";
import { nameFor, useStrings } from "@/i18n";

interface ColourPickerProps {
  /** What is being coloured, used to label the controls. */
  label: string;
  value: string;
  onChange: (hexColour: string) => void;
  /** Choices ahead of the presets that are not a colour of their own. */
  specialChoices?: readonly SpecialColourChoice[];
}

export interface SpecialColourChoice {
  label: string;
  /** Shown in the swatch. Null leaves it empty, for parts that can be left off. */
  colour: string | null;
  isSelected: boolean;
  onSelect: () => void;
}

/** Round preset swatches, the system colour picker and direct HEX entry. */
export function ColourPicker(props: ColourPickerProps) {
  const strings = useStrings();
  const { label, value, onChange, specialChoices = [] } = props;
  const special = specialChoices.find((choice) => choice.isSelected);
  const preset = COLOUR_SWATCHES.find((swatch) => swatch.hex === value);
  const colourName =
    special?.label ??
    (preset && nameFor(strings.names.colours, preset.id)) ??
    strings.configure.customColour;

  return (
    <div role="group" aria-label={label}>
      <div className="mb-2 flex min-h-7 items-center justify-between gap-4 text-sm">
        <span className="py-1 text-muted">{colourName}</span>
        {/* Remounting on an outside change discards any half-typed text. */}
        {special?.colour !== null && <HexInput key={value} value={value} onChange={onChange} />}
      </div>
      <div className="-mx-1 flex flex-wrap">
        {specialChoices.map((choice) => (
          <SwatchButton
            key={choice.label}
            label={choice.label}
            colour={choice.colour ?? undefined}
            isSelected={choice.isSelected}
            onClick={choice.onSelect}
          >
            {choice.colour === null ? <EmptyMark /> : <MatchingMark />}
          </SwatchButton>
        ))}
        {COLOUR_SWATCHES.map(({ id, hex }) => (
          <SwatchButton
            key={hex}
            label={`${nameFor(strings.names.colours, id)} ${hex}`}
            colour={hex}
            isSelected={!special && hex === value}
            onClick={() => onChange(hex)}
          />
        ))}
        <CustomColourSwatch value={value} isSelected={!special && !preset} onChange={onChange} />
      </div>
    </div>
  );
}

function EmptyMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-full text-control" aria-hidden="true">
      <path d="M4 20 20 4" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

/** Two linked rings on a light disc, which stay visible on any colour. */
function MatchingMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-full text-ink" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="8" fill="white" fillOpacity="0.85" />
      <g stroke="currentColor" strokeWidth="1.5">
        <circle cx="9.7" cy="12" r="3.1" />
        <circle cx="14.3" cy="12" r="3.1" />
      </g>
    </svg>
  );
}

const SWATCH_RING =
  "grid size-9 place-items-center rounded-full border-[2.5px] border-transparent " +
  "transition-colors hover:border-line pointer-coarse:size-11";
const SWATCH_FILL =
  "block size-6.5 overflow-hidden rounded-full inset-ring inset-ring-black/15 pointer-coarse:size-8";

interface SwatchButtonProps {
  label: string;
  colour?: string;
  isSelected: boolean;
  onClick: () => void;
  children?: ReactNode;
}

function SwatchButton({ label, colour, isSelected, onClick, children }: SwatchButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={isSelected}
      title={label}
      className={`${SWATCH_RING} aria-pressed:border-accent`}
      onClick={onClick}
    >
      <span className={SWATCH_FILL} style={{ backgroundColor: colour }}>
        {children}
      </span>
    </button>
  );
}

const COLOUR_WHEEL =
  "conic-gradient(#e2607a, #e8b15a, #d8d86a, #6fbf8a, #5fa8d8, #8a78d0, #cf6fb4, #e2607a)";

/** Opens the system colour picker. Shows the chosen colour once it is not a preset. */
function CustomColourSwatch(props: {
  value: string;
  isSelected: boolean;
  onChange: (hexColour: string) => void;
}) {
  const strings = useStrings();
  const { value, isSelected, onChange } = props;
  return (
    <label
      title={strings.configure.pickColour}
      data-selected={isSelected}
      className={`${SWATCH_RING} relative cursor-pointer has-focus-visible:outline-3 has-focus-visible:outline-accent data-[selected=true]:border-accent`}
    >
      <span
        className={SWATCH_FILL}
        style={{ background: isSelected ? value : COLOUR_WHEEL }}
        aria-hidden="true"
      />
      <input
        type="color"
        aria-label={strings.configure.pickColour}
        className="absolute inset-0 size-full cursor-pointer opacity-0"
        value={value.toLowerCase()}
        onChange={(event) => onChange(event.target.value.toUpperCase())}
      />
    </label>
  );
}

function HexInput({ value, onChange }: Pick<ColourPickerProps, "value" | "onChange">) {
  const strings = useStrings();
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
    <div className="text-right">
      <input
        type="text"
        aria-label={strings.configure.hexLabel}
        aria-invalid={hasError}
        aria-describedby={hasError ? errorId : undefined}
        className="h-8 w-24 rounded-full bg-stage text-center tabular-nums uppercase hover:bg-stage-strong pointer-coarse:h-10"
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
        <p id={errorId} role="alert" className="mt-1 text-xs text-berry">
          {strings.configure.hexError}
        </p>
      )}
    </div>
  );
}
