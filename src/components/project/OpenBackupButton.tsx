import { useStrings } from "@/i18n";
import { useBackupStore } from "@/stores/backupStore";
import { buttonStyles } from "../common/buttonStyles";

/** Chooses a backup file and adds its design to the library. */
export function OpenBackupButton() {
  const strings = useStrings();
  const { isBusy, open } = useBackupStore();
  return (
    <label
      className={`${buttonStyles.secondary} cursor-pointer has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent`}
    >
      {isBusy ? strings.backup.working : strings.backup.open}
      {/* No "accept" filter: phones do not know this file type and would grey it out. */}
      <input
        type="file"
        className="sr-only"
        disabled={isBusy}
        onChange={(event) => {
          const file = event.target.files?.[0];
          // Clearing the input allows the same file to be chosen again.
          event.target.value = "";
          if (file) {
            void open(file);
          }
        }}
      />
    </label>
  );
}
