import { useId, type ReactNode } from "react";

export interface Choice<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
  /** When the label is in another language than the page. */
  languageTag?: string;
}

interface ChoiceGroupProps<T extends string> {
  legend: string;
  /** Pills suit several names, segments two or three short ones, a list a narrow menu. */
  look: "pills" | "segments" | "list";
  choices: readonly Choice<T>[];
  value: T;
  onChange: (value: T) => void;
}

const LOOKS = {
  pills: {
    group: "flex flex-wrap gap-1",
    choice:
      "flex h-8 items-center gap-1.5 rounded-full px-2.5 text-muted hover:bg-stage " +
      "hover:text-ink has-checked:bg-accent has-checked:text-ink pointer-coarse:h-10",
  },
  segments: {
    group: "grid auto-cols-fr grid-flow-col rounded-full bg-stage p-0.5",
    choice:
      "flex h-8 items-center justify-center rounded-full px-2 whitespace-nowrap text-muted " +
      "hover:text-ink has-checked:bg-accent has-checked:text-ink " +
      "pointer-coarse:h-10",
  },
  list: {
    group: "grid gap-1",
    choice:
      "flex h-9 items-center rounded-full px-4 text-muted hover:bg-stage hover:text-ink " +
      "has-checked:bg-accent has-checked:text-ink pointer-coarse:h-11",
  },
};

/** One choice out of several, built on native radio buttons for keyboard support. */
export function ChoiceGroup<T extends string>(props: ChoiceGroupProps<T>) {
  const { legend, look, choices, value, onChange } = props;
  const name = useId();
  const styles = LOOKS[look];
  return (
    <fieldset>
      <legend className="sr-only">{legend}</legend>
      <div className={styles.group}>
        {choices.map((choice) => (
          <label
            key={choice.value}
            lang={choice.languageTag}
            className={`cursor-pointer text-sm transition-colors has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent ${styles.choice}`}
          >
            <input
              type="radio"
              className="sr-only"
              name={name}
              value={choice.value}
              checked={choice.value === value}
              onChange={() => onChange(choice.value)}
            />
            {choice.icon}
            {choice.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
