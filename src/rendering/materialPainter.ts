import { shadeColour } from "@/domain/colour";
import type { RectMm } from "@/domain/geometry";
import type { MaterialDefinition, MaterialTexture, SheenStop } from "@/domain/material";

const TEXTURE_TILE_PX = 64;
/** Size of one texture tile on the bag. */
const TEXTURE_TILE_MM = 16;

/** Size of the smallest repeated detail in each texture. */
const TEXTURE_DETAIL_MM: Record<MaterialTexture, number> = { none: 0, twill: 1, mesh: 0.8 };
/** Detail at or below the first size would shimmer, so texture fades in between the two sizes. */
const DETAIL_HIDDEN_PX = 1;
const DETAIL_VISIBLE_PX = 3;

const textureTiles = new Map<MaterialTexture, HTMLCanvasElement | null>();

/** Paints sheen and texture over a colour. The caller has already clipped to the part. */
export function paintMaterial(
  context: CanvasRenderingContext2D,
  material: MaterialDefinition,
  bounds: RectMm,
  surfaceColour: string,
): void {
  paintSheen(context, material, bounds, shadeColour(surfaceColour, -1));
  paintTexture(context, material, bounds);
}

function paintSheen(
  context: CanvasRenderingContext2D,
  { sheen }: MaterialDefinition,
  bounds: RectMm,
  shadowColour: string,
): void {
  const radians = (sheen.angleDegrees * Math.PI) / 180;
  const directionX = Math.cos(radians);
  const directionY = Math.sin(radians);
  const centreX = bounds.xMm + bounds.widthMm / 2;
  const centreY = bounds.yMm + bounds.heightMm / 2;
  const reach =
    (Math.abs(directionX) * bounds.widthMm + Math.abs(directionY) * bounds.heightMm) / 2;
  const gradient = context.createLinearGradient(
    centreX - directionX * reach,
    centreY - directionY * reach,
    centreX + directionX * reach,
    centreY + directionY * reach,
  );
  addSheenStops(gradient, sheen.stops, shadowColour);
  context.fillStyle = gradient;
  context.fillRect(bounds.xMm, bounds.yMm, bounds.widthMm, bounds.heightMm);
}

/** Adds light and shadow to a gradient. It goes over the plain colour of a surface. */
export function addSheenStops(
  gradient: CanvasGradient,
  stops: readonly SheenStop[],
  shadowColour: string,
): void {
  for (const stop of stops) {
    gradient.addColorStop(stop.offset, sheenColour(stop, shadowColour));
  }
}

function sheenColour({ strength }: SheenStop, shadowColour: string): string {
  const colour = strength >= 0 ? "#FFFFFF" : shadowColour;
  const alpha = Math.round(Math.abs(strength) * 255);
  return colour + alpha.toString(16).padStart(2, "0");
}

function paintTexture(
  context: CanvasRenderingContext2D,
  material: MaterialDefinition,
  bounds: RectMm,
): void {
  const visibility = textureVisibility(context, material.texture);
  if (visibility === 0) {
    return;
  }
  const tile = textureTile(material.texture);
  const pattern = tile && context.createPattern(tile, "repeat");
  if (!pattern) {
    return;
  }
  const scale = TEXTURE_TILE_MM / TEXTURE_TILE_PX;
  pattern.setTransform(new DOMMatrix().scale(scale));
  context.save();
  context.globalAlpha *= material.textureOpacity * visibility;
  context.fillStyle = pattern;
  context.fillRect(bounds.xMm, bounds.yMm, bounds.widthMm, bounds.heightMm);
  context.restore();
}

/** How visible the texture should be at the current drawing scale, from 0 to 1. */
function textureVisibility(context: CanvasRenderingContext2D, texture: MaterialTexture): number {
  const pixelsPerMm = context.getTransform().a;
  const detailPx = TEXTURE_DETAIL_MM[texture] * pixelsPerMm;
  const progress = (detailPx - DETAIL_HIDDEN_PX) / (DETAIL_VISIBLE_PX - DETAIL_HIDDEN_PX);
  return Math.min(Math.max(progress, 0), 1);
}

function textureTile(texture: MaterialTexture): HTMLCanvasElement | null {
  const cached = textureTiles.get(texture);
  if (cached !== undefined) {
    return cached;
  }
  const tile = createTextureTile(texture);
  textureTiles.set(texture, tile);
  return tile;
}

function createTextureTile(texture: MaterialTexture): HTMLCanvasElement | null {
  if (texture === "none") {
    return null;
  }
  const canvas = document.createElement("canvas");
  canvas.width = TEXTURE_TILE_PX;
  canvas.height = TEXTURE_TILE_PX;
  const context = canvas.getContext("2d");
  if (!context) {
    return null;
  }
  if (texture === "twill") {
    drawTwill(context);
  } else {
    drawMesh(context);
  }
  return canvas;
}

/** Fine diagonal ribs. Soft edges keep them smooth, and the period divides the tile evenly. */
function drawTwill(context: CanvasRenderingContext2D): void {
  const ribPeriodPx = 8;
  const image = context.createImageData(TEXTURE_TILE_PX, TEXTURE_TILE_PX);
  for (let y = 0; y < TEXTURE_TILE_PX; y += 1) {
    for (let x = 0; x < TEXTURE_TILE_PX; x += 1) {
      const height = Math.sin(((x + y) / ribPeriodPx) * Math.PI * 2);
      const channel = height > 0 ? 255 : 0;
      const index = (y * TEXTURE_TILE_PX + x) * 4;
      image.data.set([channel, channel, channel, Math.abs(height) * 255], index);
    }
  }
  context.putImageData(image, 0, 0);
}

/** A net of light threads with small dark holes. */
function drawMesh(context: CanvasRenderingContext2D): void {
  const cellPx = 8;
  const threadPx = 3;
  context.fillStyle = "#FFFFFF";
  context.fillRect(0, 0, TEXTURE_TILE_PX, TEXTURE_TILE_PX);
  context.fillStyle = "#000000";
  for (let y = 0; y < TEXTURE_TILE_PX; y += cellPx) {
    for (let x = 0; x < TEXTURE_TILE_PX; x += cellPx) {
      context.fillRect(x, y, cellPx - threadPx, cellPx - threadPx);
    }
  }
}
