import { useEffect, useId, useRef, type KeyboardEvent, type PointerEvent } from "react";
import {
  applyCropGesture,
  cropScale,
  type CropGesture,
  type FramePoint,
  type PictureCrop,
} from "@/domain/crop";
import type { SizeMm } from "@/domain/geometry";
import type { MerchandiseGeometry } from "@/domain/merchandise";
import { merchandisePath } from "@/domain/shapes";
import { strings } from "@/i18n";

interface ImageCropperProps {
  image: HTMLImageElement;
  size: SizeMm;
  geometry: MerchandiseGeometry;
  crop: PictureCrop;
  /** Receives a function, because several finger movements can arrive before the next redraw. */
  onChange: (change: (crop: PictureCrop) => PictureCrop) => void;
}

/** Room around the frame, so the part being cut off stays visible. */
const MARGIN_RATIO = 0.16;
const ARROW_KEY_STEP_MM = 1;
const ARROW_DIRECTIONS: Record<string, FramePoint> = {
  ArrowLeft: { x: -ARROW_KEY_STEP_MM, y: 0 },
  ArrowRight: { x: ARROW_KEY_STEP_MM, y: 0 },
  ArrowUp: { x: 0, y: -ARROW_KEY_STEP_MM },
  ArrowDown: { x: 0, y: ARROW_KEY_STEP_MM },
};
const FRAME_CENTRE: FramePoint = { x: 0, y: 0 };
/** A trackpad pinch reports much smaller steps than a mouse wheel. */
const WHEEL_ZOOM_SPEED = 0.002;
const TRACKPAD_PINCH_SPEED = 0.01;

function middle(first: FramePoint, second: FramePoint): FramePoint {
  return { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 };
}

function distance(first: FramePoint, second: FramePoint): number {
  return Math.hypot(first.x - second.x, first.y - second.y);
}

/** Converts a position on screen to millimetres from the middle of the frame. */
function toFramePoint(svg: SVGSVGElement, clientX: number, clientY: number): FramePoint {
  const point = new DOMPoint(clientX, clientY).matrixTransform(svg.getScreenCTM()?.inverse());
  return { x: point.x, y: point.y };
}

/** Positions a picture behind an outline by dragging, pinching, scrolling or arrow keys. */
export function ImageCropper({ image, size, geometry, crop, onChange }: ImageCropperProps) {
  const clipId = useId();
  const svgRef = useRef<SVGSVGElement>(null);
  const pointers = useRef(new Map<number, FramePoint>());

  const imageSize = { width: image.naturalWidth, height: image.naturalHeight };
  const frame = { width: size.widthMm, height: size.heightMm };
  const scale = cropScale(crop, imageSize, frame);
  const margin = Math.max(frame.width, frame.height) * MARGIN_RATIO;
  const viewWidth = frame.width + margin * 2;
  const viewHeight = frame.height + margin * 2;
  const outline = merchandisePath(geometry, size);
  const outlineTransform =
    `translate(${-frame.width / 2} ${-frame.height / 2}) ` +
    `scale(${outline.scaleX} ${outline.scaleY})`;

  const applyGesture = (gesture: CropGesture) => {
    onChange((current) => applyCropGesture(current, imageSize, frame, gesture));
  };

  // React listens for wheel events passively, which would let the page zoom or scroll as well.
  const applyGestureRef = useRef(applyGesture);
  useEffect(() => {
    applyGestureRef.current = applyGesture;
  });
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) {
      return;
    }
    const zoomWithWheel = (event: WheelEvent) => {
      event.preventDefault();
      const point = toFramePoint(svg, event.clientX, event.clientY);
      // Browsers report a trackpad pinch as a wheel event with the control key held.
      const speed = event.ctrlKey ? TRACKPAD_PINCH_SPEED : WHEEL_ZOOM_SPEED;
      applyGestureRef.current({
        from: point,
        to: point,
        scaleBy: Math.exp(-event.deltaY * speed),
      });
    };
    svg.addEventListener("wheel", zoomWithWheel, { passive: false });
    return () => svg.removeEventListener("wheel", zoomWithWheel);
  }, []);

  const startPointer = (event: PointerEvent<SVGSVGElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    pointers.current.set(
      event.pointerId,
      toFramePoint(event.currentTarget, event.clientX, event.clientY),
    );
  };

  const movePointer = (event: PointerEvent<SVGSVGElement>) => {
    const before = pointers.current.get(event.pointerId);
    if (!before) {
      return;
    }
    const after = toFramePoint(event.currentTarget, event.clientX, event.clientY);
    const otherId = [...pointers.current.keys()].find((id) => id !== event.pointerId);
    const other = otherId === undefined ? undefined : pointers.current.get(otherId);
    pointers.current.set(event.pointerId, after);

    if (!other) {
      applyGesture({ from: before, to: after, scaleBy: 1 });
      return;
    }
    const distanceBefore = distance(before, other);
    applyGesture({
      from: middle(before, other),
      to: middle(after, other),
      scaleBy: distanceBefore > 0 ? distance(after, other) / distanceBefore : 1,
    });
  };

  const endPointer = (event: PointerEvent) => {
    pointers.current.delete(event.pointerId);
  };

  const moveWithKeyboard = (event: KeyboardEvent) => {
    const step = ARROW_DIRECTIONS[event.key];
    if (step) {
      event.preventDefault();
      applyGesture({ from: FRAME_CENTRE, to: step, scaleBy: 1 });
    }
  };

  const picture = (
    <image
      href={image.src}
      width={imageSize.width}
      height={imageSize.height}
      transform={
        `rotate(${crop.rotationDegrees}) scale(${scale}) ` +
        `translate(${-crop.centreX * imageSize.width} ${-crop.centreY * imageSize.height})`
      }
    />
  );

  return (
    <svg
      ref={svgRef}
      viewBox={`${-viewWidth / 2} ${-viewHeight / 2} ${viewWidth} ${viewHeight}`}
      className="block h-[42dvh] w-full cursor-move touch-none rounded-2xl bg-stage select-none"
      role="application"
      aria-label={strings.crop.area}
      tabIndex={0}
      onKeyDown={moveWithKeyboard}
      onPointerDown={startPointer}
      onPointerMove={movePointer}
      onPointerUp={endPointer}
      onPointerCancel={endPointer}
    >
      <clipPath id={clipId}>
        <path d={outline.pathData} transform={outlineTransform} />
      </clipPath>
      <g opacity={0.25}>{picture}</g>
      <g clipPath={`url(#${clipId})`}>{picture}</g>
      <path
        d={outline.pathData}
        transform={outlineTransform}
        className="fill-none stroke-accent stroke-[2.5]"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
