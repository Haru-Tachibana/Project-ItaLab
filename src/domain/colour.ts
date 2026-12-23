const HEX_COLOUR = /^#?([0-9a-f]{6})$/i;

/** Returns an upper-case #RRGGBB colour, or null when the input is not a valid colour. */
export function parseHexColour(input: string): string | null {
  const digits = HEX_COLOUR.exec(input.trim())?.[1];
  return digits ? `#${digits.toUpperCase()}` : null;
}

/** Mixes a colour towards white (positive amount) or black (negative amount). */
export function shadeColour(hexColour: string, amount: number): string {
  const target = amount >= 0 ? 255 : 0;
  const weight = Math.min(Math.abs(amount), 1);
  const channels = [1, 3, 5].map((start) => {
    const channel = Number.parseInt(hexColour.slice(start, start + 2), 16);
    return Math.round(channel + (target - channel) * weight);
  });
  return `#${channels.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}
