import type { ReactNode } from "react";

interface WorkAreaProps {
  /** Stays in view while the controls scroll. */
  stage: ReactNode;
  children: ReactNode;
}

/** The two-column arrangement of the design steps: a large stage beside its controls. */
export function WorkArea({ stage, children }: WorkAreaProps) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-12">
      <div className="sticky top-0 z-10 self-start bg-canvas pb-2 lg:top-6 lg:pb-0">{stage}</div>
      <div className="space-y-9 lg:py-2">{children}</div>
    </div>
  );
}
