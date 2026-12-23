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
    <div className="flex items-center gap-2 text-sm">
      <label htmlFor={id} className="text-muted">
        {label}
      </label>
      <select
        id={id}
        className="h-10 rounded-md border border-control bg-surface px-2"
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
    </div>
  );
}
