const SHAPE =
  "inline-flex h-9 items-center justify-center rounded-full text-sm whitespace-nowrap " +
  "transition-colors disabled:cursor-not-allowed disabled:opacity-35 pointer-coarse:h-11";

/** Shared by buttons and links that look like buttons. */
export const buttonStyles = {
  /** The one main action in a view. */
  primary: `${SHAPE} bg-accent px-5 font-medium text-white hover:bg-accent-strong`,
  /** Other actions that need a visible button. */
  secondary: `${SHAPE} bg-stage px-4 hover:bg-stage-strong`,
  /** Quiet actions beside stronger ones. */
  text: `${SHAPE} text-muted hover:text-ink`,
  /** A round button holding only an icon. */
  icon: `${SHAPE} w-9 shrink-0 hover:bg-stage-strong pointer-coarse:w-11`,
};
