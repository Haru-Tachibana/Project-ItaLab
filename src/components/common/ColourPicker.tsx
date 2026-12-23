import { useId, useState, type ReactNode } from "react";
import { COLOUR_SWATCHES } from "@/config/colours";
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

/** Round preset swatches, the system colour picker and direct HEX entry. */
export function ColourPicker({ label, value, onChange, noneOption }: ColourPickerProps) {
  const isNone = noneOption?.isSelected ?? false;
  const preset = COLOUR_SWATCHES.find((swatch) => swatch.hex === value);
  const colourName = isNone ? noneOption?.label : (preset?.name ?? strings.configure.customColour);

  return (
    <div role="group" aria-label={label}>
      <div className="mb-2 flex min-h-7 items-start justify-between gap-4 text-sm">
        <span className="py-1 text-muted">{colourName}</span>
        {/* Remounting on an outside change discards any half-typed text. */}
        {!isNone && <HexInput key={value} value={value} onChange={onChange} />}
      </div>
      <div className="-mx-1 flex flex-wrap">
        {noneOption && (
          <SwatchButton label={noneOption.label} isSelected={isNone} onClick={noneOption.onSelect}>
            <svg viewBox="0 0 24 24" className="size-full text-control" aria-hidden="true">
              <path d="M4 20 20 4" stroke="currentColor" strokeWidth="1.4" />
            </svg>
          </SwatchButton>
        )}
        {COLOUR_SWATCHES.map(({ name, hex }) => (
          <SwatchButton
            key={hex}
            label={`${name} ${hex}`}
            colour={hex}
            isSelected={!isNone && hex === value}
            onClick={() => onChange(hex)}
          />
        ))}
        <CustomColourSwatch value={value} isSelected={!isNone && !preset} onChange={onChange} />
      </div>
    </div>
  );
}

const SWATCH_RING =
  "grid size-9 place-items-center rounded-full border-[1.5px] border-transparent " +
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
  const { value, isSelected, onChange } = props;
  return (
    <label
      title={strings.configure.pickColour}
      data-selected={isSelected}
      className={`${SWATCH_RING} relative cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-ink data-[selected=true]:border-accent`}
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
        className="w-20 border-b border-line bg-transparent py-1 text-right tabular-nums uppercase hover:border-control aria-invalid:border-accent"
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
        <p id={errorId} role="alert" className="mt-1 text-xs text-accent">
          {strings.configure.hexError}
        </p>
      )}
    </div>
  );
}
