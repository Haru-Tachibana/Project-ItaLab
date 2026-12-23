import { buttonStyles } from "./buttonStyles";
import { Icon, type IconName } from "./Icon";

interface IconButtonProps {
  icon: IconName;
  label: string;
  disabled?: boolean;
  /** For a button that opens and closes another element. */
  expansion?: { isExpanded: boolean; controls: string };
  onClick: () => void;
}

export function IconButton({ icon, label, disabled, expansion, onClick }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-expanded={expansion?.isExpanded}
      aria-controls={expansion?.controls}
      className={buttonStyles.icon}
      disabled={disabled}
      onClick={onClick}
    >
      <Icon name={icon} />
    </button>
  );
}
