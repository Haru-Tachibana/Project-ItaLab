const ICON_PATHS = {
  undo: "M7 5 3.5 8.5 7 12 M3.5 8.5 H12 a4 4 0 0 1 0 8 H9",
  redo: "M13 5 16.5 8.5 13 12 M16.5 8.5 H8 a4 4 0 0 0 0 8 H11",
  close: "M5 5 15 15 M15 5 5 15",
  menu: "M3.5 5.5 H16.5 M3.5 10 H16.5 M3.5 14.5 H16.5",
  download: "M10 3.5 V12.5 M6 9 L10 13 L14 9 M4 16.5 H16",
  minus: "M4 10 H16",
  plus: "M10 4 V16 M4 10 H16",
  previous: "M12 5 7 10 12 15",
  next: "M8 5 13 10 8 15",
  rotate: "M15.5 10 a5.5 5.5 0 1 1 -2 -4.2 M13.8 2.8 V6 H10.6",
  rename: "M4 16 L4.8 12.6 L13 4.4 a1.6 1.6 0 0 1 2.6 2.6 L7.4 15.2 Z M11.6 5.8 L14.2 8.4",
  duplicate: "M7.5 7.5 h8.5 v8.5 h-8.5 Z M12.5 7.5 V4 H4 v8.5 H7.5",
  remove: "M4 6 H16 M8 6 V4 h4 v2 M5.5 6 L6.3 16 h7.4 L14.5 6 M8.5 9 V13 M11.5 9 V13",
  orientation: "M3.5 4 h6 v9 h-6 Z M12 9.5 h4.5 v7 h-9 V15.5",
  toFront: "M4 16.5 H16 M10 13 V3.5 M6 7.5 L10 3.5 L14 7.5",
  toBack: "M4 3.5 H16 M10 7 V16.5 M6 12.5 L10 16.5 L14 12.5",
  globe:
    "M10 2.8 a7.2 7.2 0 1 0 0 14.4 a7.2 7.2 0 1 0 0 -14.4 M2.8 10 H17.2 M10 2.8 C5.8 7 5.8 13 10 17.2 C14.2 13 14.2 7 10 2.8",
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
