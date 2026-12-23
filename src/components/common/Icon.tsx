const ICON_PATHS = {
  undo: "M7 5 3.5 8.5 7 12 M3.5 8.5 H12 a4 4 0 0 1 0 8 H9",
  redo: "M13 5 16.5 8.5 13 12 M16.5 8.5 H8 a4 4 0 0 0 0 8 H11",
  close: "M5 5 15 15 M15 5 5 15",
  plus: "M10 4 V16 M4 10 H16",
  previous: "M12 5 7 10 12 15",
  next: "M8 5 13 10 8 15",
  rotate: "M15.5 10 a5.5 5.5 0 1 1 -2 -4.2 M13.8 2.8 V6 H10.6",
} as const;

export type IconName = keyof typeof ICON_PATHS;

/** Decorative. The button around it carries the label. */
export function Icon({ name, className = "size-5" }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
      <path
        d={ICON_PATHS[name]}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
