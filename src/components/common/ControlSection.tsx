import type { ReactNode } from "react";

interface ControlSectionProps {
  title: string;
  /** The current choice, shown beside the title. */
  detail?: string;
  children: ReactNode;
}

/** A titled group of controls. Space separates the groups, so they need no frames. */
export function ControlSection({ title, detail, children }: ControlSectionProps) {
  return (
    <section>
      <h2 className="mb-3 font-medium">
        {title}
        {detail && <span className="ml-2 font-normal text-muted">{detail}</span>}
      </h2>
      {children}
    </section>
  );
}
