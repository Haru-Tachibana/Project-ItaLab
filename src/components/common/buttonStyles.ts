const BASE =
  "relative inline-flex items-center justify-center rounded-full whitespace-nowrap transition " +
  "disabled:cursor-not-allowed disabled:opacity-35 before:absolute before:inset-x-0";

/**
 * Every button has one of two sizes, each with matching text. On touch screens both can be
 * tapped across 44 pixels: the invisible "before" area makes up what the visible button lacks.
 */
const SHAPE = `${BASE} h-9 text-sm pointer-coarse:h-10 pointer-coarse:before:-inset-y-0.5`;
const COMPACT_SHAPE = `${BASE} h-8 text-[0.8125rem] pointer-coarse:before:-inset-y-1.5`;

/** Shared by buttons and links that look like buttons. */
export const buttonStyles = {
  /** The one main action in a view. It looks raised and sinks when pressed. */
  primary: `${SHAPE} bg-accent px-6 text-ink shadow-[0_3px_0_var(--color-accent-strong)] hover:brightness-105 active:translate-y-[3px] active:shadow-none`,
  /** Other actions that need a visible button. */
  secondary: `${SHAPE} bg-stage px-4 hover:bg-stage-strong`,
  /** For the page header, where the text around it is small too. */
  compact: `${COMPACT_SHAPE} bg-stage px-3 hover:bg-stage-strong`,
  /** Secondary actions laid over a pink or patterned backdrop. */
  overlay: `${SHAPE} bg-canvas px-4 hover:bg-stage-strong`,
  /** Controls above or on top of the canvas, which should take little room from it. */
  compactOverlay: `${COMPACT_SHAPE} bg-canvas px-3 hover:bg-stage-strong`,
  /** Quiet actions beside stronger ones. */
  text: `${SHAPE} text-muted hover:text-ink`,
  /** A round button holding only an icon. */
  icon: `${SHAPE} w-9 shrink-0 hover:bg-stage-strong pointer-coarse:w-10 pointer-coarse:before:-inset-x-0.5`,
  compactIcon: `${COMPACT_SHAPE} w-9 shrink-0 hover:bg-stage-strong`,
};
