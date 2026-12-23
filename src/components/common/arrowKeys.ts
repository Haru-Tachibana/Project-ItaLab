export const ARROW_KEY_STEP_MM = 1;

/** Movement in millimetres for each arrow key, shared by everything that can be nudged. */
export const ARROW_KEY_STEPS: Readonly<Record<string, { x: number; y: number }>> = {
  ArrowLeft: { x: -ARROW_KEY_STEP_MM, y: 0 },
  ArrowRight: { x: ARROW_KEY_STEP_MM, y: 0 },
  ArrowUp: { x: 0, y: -ARROW_KEY_STEP_MM },
  ArrowDown: { x: 0, y: ARROW_KEY_STEP_MM },
};
