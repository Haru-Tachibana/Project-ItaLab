import { useId, type ReactNode } from "react";

export interface Choice<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
}

interface ChoiceGroupProps<T extends string> {
  legend: string;
  /** Tabs suit a list of names. Segments suit two or three short, equal choices. */
  look: "tabs" | "segments";
  choices: readonly Choice<T>[];
  value: T;
  onChange: (value: T) => void;
}

const LOOKS = {
  tabs: {
    group: "flex flex-wrap gap-x-5",
    choice:
      "flex items-center gap-1.5 border-b-[1.5px] border-transparent py-1.5 text-muted " +
      "hover:text-ink has-checked:border-accent has-checked:text-ink pointer-coarse:py-2.5",
  },
  segments: {
    group: "grid auto-cols-fr grid-flow-col rounded-full bg-stage p-0.5",
    choice:
      "flex h-8 items-center justify-center rounded-full px-2 whitespace-nowrap text-muted " +
      "hover:text-ink has-checked:bg-canvas has-checked:text-accent has-checked:shadow-sm " +
      "pointer-coarse:h-10",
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
            className={`cursor-pointer text-sm transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink ${styles.choice}`}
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
