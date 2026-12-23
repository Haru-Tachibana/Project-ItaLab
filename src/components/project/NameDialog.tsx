import { useId, useState, type FormEvent } from "react";
import { strings } from "@/i18n";
import { buttonStyles } from "../common/buttonStyles";
import { Modal } from "../common/Modal";

const MAXIMUM_NAME_LENGTH = 40;

interface NameDialogProps {
  currentName: string;
  onConfirm: (name: string) => void;
  onClose: () => void;
}

export function NameDialog({ currentName, onConfirm, onClose }: NameDialogProps) {
  const inputId = useId();
  const [name, setName] = useState(currentName);
  const trimmed = name.trim();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (trimmed) {
      onConfirm(trimmed);
    }
  };

  return (
    <Modal title={strings.dialogs.nameTitle} closeLabel={strings.dialogs.close} onClose={onClose}>
      <form onSubmit={submit}>
        <label htmlFor={inputId} className="sr-only">
          {strings.dialogs.nameLabel}
        </label>
        <input
          id={inputId}
          type="text"
          autoFocus
          maxLength={MAXIMUM_NAME_LENGTH}
          className="h-11 w-full rounded-full bg-stage px-5 hover:bg-stage-strong"
          value={name}
          onFocus={(event) => event.target.select()}
          onChange={(event) => setName(event.target.value)}
        />
        <div className="mt-6 flex items-center justify-between">
          <button type="button" className={buttonStyles.text} onClick={onClose}>
            {strings.dialogs.cancel}
          </button>
          <button type="submit" className={buttonStyles.primary} disabled={!trimmed}>
            {strings.dialogs.nameConfirm}
          </button>
        </div>
      </form>
    </Modal>
  );
}
