import { Link } from "react-router";
import { DESIGN_STEPS, type DesignStepId } from "@/config/navigation";
import { strings } from "@/i18n";
import { buttonStyles } from "./buttonStyles";

/** Previous and next links for one step of the design journey. */
export function StepLinks({ current }: { current: DesignStepId }) {
  const index = DESIGN_STEPS.findIndex((step) => step.id === current);
  const previous = DESIGN_STEPS[index - 1];
  const next = DESIGN_STEPS[index + 1];
  return (
    <nav
      aria-label={strings.nav.stepLinks}
      className="flex justify-between border-t border-line pt-5"
    >
      {previous ? (
        <Link to={previous.path} className={buttonStyles.secondary}>
          {strings.common.previous}
        </Link>
      ) : (
        <span />
      )}
      {next && (
        <Link to={next.path} className={buttonStyles.primary}>
          {strings.common.next}
        </Link>
      )}
    </nav>
  );
}
