import { useStrings } from "@/i18n";
import type { StorageFailureReason } from "@/services/storage/StorageError";

export function StorageFailureNotice({ reason }: { reason: StorageFailureReason | null }) {
  const strings = useStrings();
  return (
    reason && (
      <p role="alert" className="text-sm text-berry">
        {strings.saving.failures[reason]}
      </p>
    )
  );
}
