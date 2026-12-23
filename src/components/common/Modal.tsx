import { useEffect, useId, useRef, type ReactNode } from "react";
import { IconButton } from "./IconButton";

interface ModalProps {
  title: string;
  closeLabel: string;
  onClose: () => void;
  children: ReactNode;
}

/** A window above the page. The browser keeps focus inside it and handles the Escape key. */
export function Modal({ title, closeLabel, onClose, children }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="m-auto max-h-dvh w-full max-w-xl overflow-y-auto rounded-3xl bg-canvas p-4 text-ink backdrop:bg-ink/50 sm:p-6"
      onCancel={(event) => {
        // The owner decides when to remove the window, so it must not close by itself.
        event.preventDefault();
        onClose();
      }}
    >
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 id={titleId} className="text-lg font-medium">
          {title}
        </h2>
        <IconButton icon="close" label={closeLabel} onClick={onClose} />
      </div>
      {children}
    </dialog>
  );
}
