import { useId } from "react";

interface SliderProps {
  label: string;
  value: number;
  limits: { min: number; max: number; step: number };
  unit?: string;
  onChange: (value: number) => void;
}

export function Slider({ label, value, limits, unit = "", onChange }: SliderProps) {
  const id = useId();
  return (
    <div>
      <div className="flex justify-between text-sm">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id} className="text-muted tabular-nums">
          {value}
          {unit}
        </output>
      </div>
      <input
        id={id}
        type="range"
        className="h-8 w-full accent-accent"
        min={limits.min}
        max={limits.max}
        step={limits.step}
        value={value}
        onChange={(event) => onChange(event.target.valueAsNumber)}
      />
    </div>
  );
}
