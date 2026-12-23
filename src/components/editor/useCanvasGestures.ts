import { useCallback, useEffect, useRef, useState, type PointerEvent, type RefObject } from "react";
import type { PixelPoint, ViewGesture } from "@/rendering/workspaceView";

interface CanvasGestureOptions {
  elementRef: RefObject<HTMLElement | null>;
  /** One finger or the mouse moves the view only when there is more to see. */
  canPan: boolean;
  /** True when something at this point is dragged by itself, such as an item. */
  isDraggableAt: (point: PixelPoint) => boolean;
  onGesture: (gesture: ViewGesture) => void;
}

/** Movement below this distance still counts as a click. */
const CLICK_TOLERANCE_PX = 4;
/** A trackpad pinch reports much smaller steps than a mouse wheel. */
const WHEEL_ZOOM_SPEED = 0.002;
const TRACKPAD_PINCH_SPEED = 0.01;

function middle(first: PixelPoint, second: PixelPoint): PixelPoint {
  return { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 };
}

function distance(first: PixelPoint, second: PixelPoint): number {
  return Math.hypot(first.x - second.x, first.y - second.y);
}

function pointIn(element: Element, event: { clientX: number; clientY: number }): PixelPoint {
  const { left, top } = element.getBoundingClientRect();
  return { x: event.clientX - left, y: event.clientY - top };
}

/** Moves and zooms a canvas by dragging, pinching or scrolling. */
export function useCanvasGestures(options: CanvasGestureOptions) {
  const { elementRef, canPan, isDraggableAt, onGesture } = options;
  const pointers = useRef(new Map<number, PixelPoint>());
  const pressedAt = useRef<PixelPoint | null>(null);
  const isOnDraggable = useRef(false);
  const hasMoved = useRef(false);
  const [isPinching, setIsPinching] = useState(false);

  // React listens for wheel events passively, which would let the page zoom or scroll as well.
  const latest = useRef({ canPan, onGesture });
  useEffect(() => {
    latest.current = { canPan, onGesture };
  });
  useEffect(() => {
    const element = elementRef.current;
    if (!element) {
      return;
    }
    const handleWheel = (event: WheelEvent) => {
      const point = pointIn(element, event);
      if (event.ctrlKey || event.metaKey) {
        // Browsers report a trackpad pinch as a wheel event with the control key held.
        const speed = event.ctrlKey ? TRACKPAD_PINCH_SPEED : WHEEL_ZOOM_SPEED;
        event.preventDefault();
        latest.current.onGesture({
          from: point,
          to: point,
          scaleBy: Math.exp(-event.deltaY * speed),
        });
      } else if (latest.current.canPan) {
        event.preventDefault();
        latest.current.onGesture({
          from: point,
          to: { x: point.x - event.deltaX, y: point.y - event.deltaY },
          scaleBy: 1,
        });
      }
    };
    element.addEventListener("wheel", handleWheel, { passive: false });
    return () => element.removeEventListener("wheel", handleWheel);
  }, [elementRef]);

  const startPointer = (event: PointerEvent<HTMLElement>) => {
    const point = pointIn(event.currentTarget, event);
    if (event.isPrimary) {
      // A primary pointer starts a new gesture, so anything left from the last one is stale.
      pointers.current.clear();
      pressedAt.current = point;
      hasMoved.current = false;
      isOnDraggable.current = isDraggableAt(point);
    }
    pointers.current.set(event.pointerId, point);
    if (pointers.current.size > 1) {
      hasMoved.current = true;
      setIsPinching(true);
    }
  };

  const movePointer = (event: PointerEvent<HTMLElement>) => {
    const before = pointers.current.get(event.pointerId);
    if (!before) {
      return;
    }
    if (event.pointerType === "mouse" && event.buttons === 0) {
      // The button was released outside the canvas.
      pointers.current.delete(event.pointerId);
      return;
    }
    const after = pointIn(event.currentTarget, event);
    const otherId = [...pointers.current.keys()].find((id) => id !== event.pointerId);
    const other = otherId === undefined ? undefined : pointers.current.get(otherId);
    if (other) {
      pointers.current.set(event.pointerId, after);
      const distanceBefore = distance(before, other);
      onGesture({
        from: middle(before, other),
        to: middle(after, other),
        scaleBy: distanceBefore > 0 ? distance(after, other) / distanceBefore : 1,
      });
      return;
    }
    if (isOnDraggable.current || !canPan) {
      return;
    }
    if (!hasMoved.current) {
      if (pressedAt.current && distance(pressedAt.current, after) < CLICK_TOLERANCE_PX) {
        return;
      }
      hasMoved.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    pointers.current.set(event.pointerId, after);
    onGesture({ from: before, to: after, scaleBy: 1 });
  };

  const endPointer = (event: PointerEvent<HTMLElement>) => {
    pointers.current.delete(event.pointerId);
    if (pointers.current.size < 2) {
      setIsPinching(false);
    }
  };

  /** Runs a click handler, unless the pointer moved the view instead of clicking. */
  const whenClicked = useCallback((action: () => void) => {
    if (!hasMoved.current) {
      action();
    }
  }, []);

  return {
    isPinching,
    whenClicked,
    handlers: {
      onPointerDown: startPointer,
      onPointerMove: movePointer,
      onPointerUp: endPointer,
      onPointerCancel: endPointer,
    },
  };
}
