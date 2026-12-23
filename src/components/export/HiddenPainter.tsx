import type Konva from "konva";
import { useEffect, useRef, type ReactNode } from "react";
import { Layer, Stage } from "react-konva";
import type { PixelSize } from "@/rendering/viewport";

interface HiddenPainterProps {
  /** Size of the drawing. The picture is this many times larger as `pixelRatio` says. */
  size: PixelSize;
  pixelRatio?: number;
  mimeType: string;
  quality?: number;
  onPainted: (image: Blob) => void;
  onFailed?: () => void;
  children: ReactNode;
}

/** Draws a scene out of sight, once, and hands over the finished picture. */
export function HiddenPainter(props: HiddenPainterProps) {
  const { size, children } = props;
  const stageRef = useRef<Konva.Stage>(null);
  const latest = useRef(props);
  useEffect(() => {
    latest.current = props;
  });

  useEffect(() => {
    let isCurrent = true;
    const paint = async () => {
      const { mimeType, quality, pixelRatio = 1 } = latest.current;
      const image = await stageRef.current?.toBlob({ mimeType, quality, pixelRatio });
      if (!isCurrent) {
        return;
      }
      // Browsers give nothing back when a picture is larger than they can handle.
      if (!(image instanceof Blob)) {
        throw new Error("The browser returned no picture");
      }
      latest.current.onPainted(image);
    };
    paint().catch((error: unknown) => {
      console.error("Could not draw a picture", error);
      if (isCurrent) {
        latest.current.onFailed?.();
      }
    });
    return () => {
      isCurrent = false;
    };
  }, []);

  return (
    <div className="invisible absolute size-0 overflow-hidden" aria-hidden="true">
      <Stage ref={stageRef} {...size} listening={false}>
        <Layer>{children}</Layer>
      </Stage>
    </div>
  );
}
