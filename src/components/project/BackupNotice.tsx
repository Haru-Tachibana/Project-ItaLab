import { strings } from "@/i18n";
import { useBackupOutcome, type BackupOutcome } from "@/stores/backupStore";

function describe(outcome: BackupOutcome): { text: string; isProblem: boolean } {
  const { backup, saving } = strings;
  switch (outcome.type) {
    case "saved":
      return outcome.missingCount > 0
        ? { text: backup.savedIncomplete(outcome.missingCount), isProblem: true }
        : { text: backup.saved, isProblem: false };
    case "opened":
      return { text: backup.opened(outcome.name), isProblem: false };
    case "not-saved":
      return {
        text: outcome.isTooLarge ? backup.tooLargeToSave : backup.notSaved,
        isProblem: true,
      };
    case "cannot-open":
      return { text: backup.failures[outcome.reason], isProblem: true };
    case "cannot-store":
      return { text: saving.failures[outcome.reason], isProblem: true };
  }
}

/** Says how saving or opening a backup went. */
export function BackupNotice() {
  const outcome = useBackupOutcome();
  if (!outcome) {
    return null;
  }
  const { text, isProblem } = describe(outcome);
  return (
    <p
      role={isProblem ? "alert" : "status"}
      className={`text-sm ${isProblem ? "text-berry" : "text-muted"}`}
    >
      {text}
    </p>
  );
}
