import { useId } from "react";
import type { Choice } from "./ChoiceGroup";

interface DropdownProps<T extends string> {
  label: string;
  choices: readonly Choice<T>[];
  value: T;
  onChange: (value: T) => void;
}

export function Dropdown<T extends string>({ label, choices, value, onChange }: DropdownProps<T>) {
  const id = useId();
  return (
    <div className="flex items-center gap-1.5 text-sm">
      <label htmlFor={id} className="text-muted">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          className="pill-select h-9 pointer-coarse:h-10"
          value={value}
          onChange={(event) => {
            const selected = choices.find((choice) => choice.value === event.target.value);
            if (selected) {
              onChange(selected.value);
            }
          }}
        >
          {choices.map((choice) => (
            <option key={choice.value} value={choice.value}>
              {choice.label}
            </option>
          ))}
        </select>
        <svg
          viewBox="0 0 20 20"
          className="pointer-events-none absolute top-1/2 right-3 size-3 -translate-y-1/2 fill-none stroke-accent-strong stroke-3"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 7L10 13L16 7" />
        </svg>
      </div>
    </div>
  );
}
