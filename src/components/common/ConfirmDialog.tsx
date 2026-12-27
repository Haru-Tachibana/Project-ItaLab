import type { ReactNode } from "react";
import { useStrings } from "@/i18n";
import { buttonStyles } from "./buttonStyles";
import { Modal } from "./Modal";

interface ConfirmDialogProps {
  title: string;
  body: string;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
  /** A further choice, shown between cancel and confirm. */
  children?: ReactNode;
}

export function ConfirmDialog(props: ConfirmDialogProps) {
  const strings = useStrings();
  const { title, body, confirmLabel, onConfirm, onClose, children } = props;
  return (
    <Modal title={title} closeLabel={strings.dialogs.close} onClose={onClose}>
      <p className="text-muted">{body}</p>
      <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
        <button type="button" className={`${buttonStyles.text} mr-auto`} onClick={onClose}>
          {strings.dialogs.cancel}
        </button>
        {children}
        <button type="button" className={buttonStyles.primary} onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
