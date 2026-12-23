import { useCallback, useState, type RefCallback } from "react";

export interface ElementSize {
  width: number;
  height: number;
}

/** Tracks an element's content size. The size is null until the first measurement. */
export function useElementSize<T extends Element>(): [RefCallback<T>, ElementSize | null] {
  const [size, setSize] = useState<ElementSize | null>(null);

  const ref = useCallback((element: T | null) => {
    if (!element) {
      return;
    }
    const observer = new ResizeObserver(([entry]) => {
      if (entry) {
        const { width, height } = entry.contentRect;
        setSize(width > 0 && height > 0 ? { width, height } : null);
      }
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return [ref, size];
}
