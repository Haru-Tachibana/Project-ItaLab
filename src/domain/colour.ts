const HEX_COLOUR = /^#?([0-9a-f]{6})$/i;

/** Returns an upper-case #RRGGBB colour, or null when the input is not a valid colour. */
export function parseHexColour(input: string): string | null {
  const digits = HEX_COLOUR.exec(input.trim())?.[1];
  return digits ? `#${digits.toUpperCase()}` : null;
}

/**
 * How much red, green and blue the deepest shadow keeps. Keeping more red than blue makes shadows
 * warm, so pale fabrics look creamy instead of grey.
 */
const SHADOW_CHANNEL_RATIOS = [0.38, 0.23, 0.14] as const;

/** Mixes a colour towards white (positive amount) or its own deepest shadow (negative amount). */
export function shadeColour(hexColour: string, amount: number): string {
  const weight = Math.min(Math.abs(amount), 1);
  const channels = SHADOW_CHANNEL_RATIOS.map((shadowRatio, index) => {
    const start = 1 + index * 2;
    const channel = Number.parseInt(hexColour.slice(start, start + 2), 16);
    const target = amount >= 0 ? 255 : channel * shadowRatio;
    return Math.round(channel + (target - channel) * weight);
  });
  return `#${channels.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

/** The share of red, green and blue left in the deepest fold of satin. Slightly warm. */
const SATIN_SHADOW_RATIOS = [0.47, 0.4, 0.38] as const;
/** Above zero, folds are more saturated than the lit fabric, as in real satin. */
const SATIN_SHADOW_SATURATION = 0.7;

/** The darkest shadow of satin. It keeps its hue: blue stays blue instead of turning grey. */
export function satinShadow(hexColour: string): string {
  const channels = SATIN_SHADOW_RATIOS.map((ratio, index) => {
    const start = 1 + index * 2;
    return { ratio, value: Number.parseInt(hexColour.slice(start, start + 2), 16) };
  });
  const brightest = Math.max(...channels.map(({ value }) => value), 1);
  const digits = channels.map(({ ratio, value }) => {
    const kept = ratio * (value / brightest) ** SATIN_SHADOW_SATURATION;
    return Math.round(value * kept)
      .toString(16)
      .padStart(2, "0");
  });
  return `#${digits.join("")}`.toUpperCase();
}
