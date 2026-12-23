const BASE =
  "inline-flex min-h-11 items-center justify-center rounded-md px-5 text-sm font-medium whitespace-nowrap " +
  "transition-colors disabled:cursor-not-allowed disabled:opacity-40";

/** Shared by buttons and links that look like buttons. */
export const buttonStyles = {
  primary: `${BASE} bg-accent text-white hover:bg-accent-strong`,
  secondary: `${BASE} border border-control bg-surface text-ink hover:bg-sunken`,
};
