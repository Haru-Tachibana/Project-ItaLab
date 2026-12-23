import { buttonStyles } from "./buttonStyles";
import { Icon, type IconName } from "./Icon";

interface IconButtonProps {
  icon: IconName;
  label: string;
  /** Matches the compact text buttons. */
  isCompact?: boolean;
  disabled?: boolean;
  /** For a button that opens and closes another element. */
  expansion?: { isExpanded: boolean; controls: string };
  onClick: () => void;
}

export function IconButton(props: IconButtonProps) {
  const { icon, label, isCompact = false, disabled, expansion, onClick } = props;
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-expanded={expansion?.isExpanded}
      aria-controls={expansion?.controls}
      className={isCompact ? buttonStyles.compactIcon : buttonStyles.icon}
      disabled={disabled}
      onClick={onClick}
    >
      <Icon name={icon} className={isCompact ? "size-4" : undefined} />
    </button>
  );
}
