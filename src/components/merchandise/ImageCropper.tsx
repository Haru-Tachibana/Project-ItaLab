import { useId, useRef, type KeyboardEvent, type PointerEvent } from "react";
import { clampCrop, cropSourceRect, ZOOM_LIMITS } from "@/domain/crop";
import type { CropSettings } from "@/domain/design";
import type { SizeMm } from "@/domain/geometry";
import type { MerchandiseGeometry } from "@/domain/merchandise";
import { merchandisePath } from "@/domain/shapes";
import { strings } from "@/i18n";
import { Slider } from "../common/Slider";

interface ImageCropperProps {
  image: HTMLImageElement;
  size: SizeMm;
  geometry: MerchandiseGeometry;
  crop: CropSettings;
  quarterTurns: number;
  onChange: (crop: CropSettings) => void;
}

/** Room around the item, so the part being cut off stays visible. */
const MARGIN_RATIO = 0.18;
const ARROW_KEY_STEP_MM = 1;
const ARROW_DIRECTIONS: Record<string, readonly [x: number, y: number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/**
 * Positions a picture within an outline by dragging, arrow keys or zoom.
 * It works for any shape and size, in millimetres, and never alters the original picture.
 */
export function ImageCropper(props: ImageCropperProps) {
  const { image, size, geometry, crop, quarterTurns, onChange } = props;
  const clipId = useId();
  const svgRef = useRef<SVGSVGElement>(null);
  const lastPointer = useRef<{ x: number; y: number } | null>(null);

  const isSideways = quarterTurns % 2 === 1;
  const width = isSideways ? size.heightMm : size.widthMm;
  const height = isSideways ? size.widthMm : size.heightMm;
  const imageSize = { width: image.naturalWidth, height: image.naturalHeight };
  const source = cropSourceRect(imageSize, width / height, crop);
  const mmPerPixel = width / source.width;
  const margin = Math.max(size.widthMm, size.heightMm) * MARGIN_RATIO;
  const viewWidth = size.widthMm + margin * 2;
  const outline = merchandisePath(geometry, size);
  const outlineTransform = `scale(${outline.scaleX} ${outline.scaleY})`;

  /** Moves the picture by a distance on screen, allowing for the picture's own rotation. */
  const movePicture = (deltaXMm: number, deltaYMm: number) => {
    const radians = (-quarterTurns * Math.PI) / 2;
    const alongX = deltaXMm * Math.cos(radians) - deltaYMm * Math.sin(radians);
    const alongY = deltaXMm * Math.sin(radians) + deltaYMm * Math.cos(radians);
    const moved = {
      ...crop,
      centreX: crop.centreX - alongX / mmPerPixel / imageSize.width,
      centreY: crop.centreY - alongY / mmPerPixel / imageSize.height,
    };
    onChange(clampCrop(moved, imageSize, width / height));
  };

  const drag = (event: PointerEvent) => {
    const svg = svgRef.current;
    if (!lastPointer.current || !svg) {
      return;
    }
    const mmPerScreenPixel = viewWidth / svg.getBoundingClientRect().width;
    movePicture(
      (event.clientX - lastPointer.current.x) * mmPerScreenPixel,
      (event.clientY - lastPointer.current.y) * mmPerScreenPixel,
    );
    lastPointer.current = { x: event.clientX, y: event.clientY };
  };

  const moveWithKeyboard = (event: KeyboardEvent) => {
    const direction = ARROW_DIRECTIONS[event.key];
    if (direction) {
      event.preventDefault();
      movePicture(direction[0] * ARROW_KEY_STEP_MM, direction[1] * ARROW_KEY_STEP_MM);
    }
  };

  const picture = (
    <g
      transform={
        `translate(${size.widthMm / 2} ${size.heightMm / 2}) rotate(${quarterTurns * 90}) ` +
        `translate(${-width / 2} ${-height / 2})`
      }
    >
      <image
        href={image.src}
        x={-source.x * mmPerPixel}
        y={-source.y * mmPerPixel}
        width={imageSize.width * mmPerPixel}
        height={imageSize.height * mmPerPixel}
        preserveAspectRatio="none"
      />
    </g>
  );

  return (
    <div className="space-y-3">
      <svg
        ref={svgRef}
        viewBox={`${-margin} ${-margin} ${viewWidth} ${size.heightMm + margin * 2}`}
        className="mx-auto block max-h-72 w-full cursor-move touch-none rounded-md bg-sunken"
        role="application"
        aria-label={strings.crop.area}
        tabIndex={0}
        onKeyDown={moveWithKeyboard}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          lastPointer.current = { x: event.clientX, y: event.clientY };
        }}
        onPointerMove={drag}
        onPointerUp={() => {
          lastPointer.current = null;
        }}
        onPointerCancel={() => {
          lastPointer.current = null;
        }}
      >
        <clipPath id={clipId}>
          <path d={outline.pathData} transform={outlineTransform} />
        </clipPath>
        <g opacity={0.25}>{picture}</g>
        <g clipPath={`url(#${clipId})`}>{picture}</g>
        <path
          d={outline.pathData}
          transform={outlineTransform}
          className="fill-none stroke-accent stroke-2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <Slider
        label={strings.crop.zoom}
        unit="×"
        limits={ZOOM_LIMITS}
        value={crop.zoom}
        onChange={(zoom) => onChange(clampCrop({ ...crop, zoom }, imageSize, width / height))}
      />
    </div>
  );
}
