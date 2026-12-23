import type { ReactNode } from "react";
import { Heart } from "./Decorations";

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
      <h2 className="mb-3 flex items-center gap-2 text-xl">
        <Heart />
        {title}
        {detail && <span className="font-sans text-sm text-muted">{detail}</span>}
      </h2>
      {children}
    </section>
  );
}
