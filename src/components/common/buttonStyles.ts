const SHAPE =
  "inline-flex h-9 items-center justify-center rounded-full text-sm whitespace-nowrap " +
  "transition disabled:cursor-not-allowed disabled:opacity-35 pointer-coarse:h-11";

/** Shared by buttons and links that look like buttons. */
export const buttonStyles = {
  /** The one main action in a view. It looks raised and sinks when pressed. */
  primary: `${SHAPE} bg-accent px-6 text-ink shadow-[0_3px_0_var(--color-accent-strong)] hover:brightness-105 active:translate-y-[3px] active:shadow-none`,
  /** Other actions that need a visible button. */
  secondary: `${SHAPE} bg-stage px-4 hover:bg-stage-strong`,
  /** Secondary actions laid over a pink or patterned backdrop. */
  overlay: `${SHAPE} bg-canvas px-4 hover:bg-stage-strong`,
  /** Quiet actions beside stronger ones. */
  text: `${SHAPE} text-muted hover:text-ink`,
  /** A round button holding only an icon. */
  icon: `${SHAPE} w-9 shrink-0 hover:bg-stage-strong pointer-coarse:w-11`,
};
