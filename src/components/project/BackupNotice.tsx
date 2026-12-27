import { designName, type Strings, useStrings } from "@/i18n";
import { useBackupOutcome, type BackupOutcome } from "@/stores/backupStore";

function describe(outcome: BackupOutcome, strings: Strings): { text: string; isProblem: boolean } {
  const { backup, saving } = strings;
  switch (outcome.type) {
    case "saved":
      return outcome.missingCount > 0
        ? { text: backup.savedIncomplete(outcome.missingCount), isProblem: true }
        : { text: backup.saved, isProblem: false };
    case "opened":
      return { text: backup.opened(designName(outcome, strings)), isProblem: false };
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
  const strings = useStrings();
  const outcome = useBackupOutcome();
  if (!outcome) {
    return null;
  }
  const { text, isProblem } = describe(outcome, strings);
  return (
    <p
      role={isProblem ? "alert" : "status"}
      className={`text-sm ${isProblem ? "text-berry" : "text-muted"}`}
    >
      {text}
    </p>
  );
}
