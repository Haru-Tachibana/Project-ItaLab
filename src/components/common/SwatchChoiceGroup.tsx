import { useId, type ReactNode } from "react";

interface SwatchChoice<T extends string> {
  value: T;
  label: string;
  /** Fills the circle, for example with a sample of the material. */
  sample: ReactNode;
}

interface SwatchChoiceGroupProps<T extends string> {
  legend: string;
  choices: readonly SwatchChoice<T>[];
  value: T;
  onChange: (value: T) => void;
}

/** Round samples with a name beneath, for choices that are easier to see than to read. */
export function SwatchChoiceGroup<T extends string>(props: SwatchChoiceGroupProps<T>) {
  const { legend, choices, value, onChange } = props;
  const name = useId();
  return (
    <fieldset>
      <legend className="sr-only">{legend}</legend>
      <div className="flex flex-wrap gap-3">
        {choices.map((choice) => (
          <label
            key={choice.value}
            className="group flex cursor-pointer flex-col items-center gap-1.5 text-xs text-muted has-checked:text-ink"
          >
            <input
              type="radio"
              className="sr-only"
              name={name}
              value={choice.value}
              checked={choice.value === value}
              onChange={() => onChange(choice.value)}
            />
            <span className="grid size-14 place-items-center rounded-full border-[2.5px] border-transparent transition-colors group-hover:border-line group-has-checked:border-accent group-has-focus-visible:outline-3 group-has-focus-visible:outline-offset-2 group-has-focus-visible:outline-accent">
              <span className="block size-11 overflow-hidden rounded-full inset-ring inset-ring-black/10">
                {choice.sample}
              </span>
            </span>
            {choice.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
