import { useId, type CSSProperties } from "react";

interface SliderProps {
  label: string;
  value: number;
  limits: { min: number; max: number; step: number };
  unit?: string;
  onChange: (value: number) => void;
}

export function Slider({ label, value, limits, unit = "", onChange }: SliderProps) {
  const id = useId();
  const progress = ((value - limits.min) / (limits.max - limits.min)) * 100;
  return (
    <div className="grid grid-cols-[3rem_1fr_3.5rem] items-center gap-3 text-sm">
      <label htmlFor={id} className="whitespace-nowrap">
        {label}
      </label>
      <input
        id={id}
        type="range"
        className="slider"
        style={{ "--progress": `${progress}%` } as CSSProperties}
        min={limits.min}
        max={limits.max}
        step={limits.step}
        value={value}
        onChange={(event) => onChange(event.target.valueAsNumber)}
      />
      <output htmlFor={id} className="text-right whitespace-nowrap text-muted tabular-nums">
        {value}
        {unit}
      </output>
    </div>
  );
}
