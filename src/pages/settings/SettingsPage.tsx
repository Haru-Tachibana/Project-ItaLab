import { useState } from "react";
import { buttonStyles } from "@/components/common/buttonStyles";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { ControlSection } from "@/components/common/ControlSection";
import { PageHeading } from "@/components/common/PageHeading";
import { StorageFailureNotice } from "@/components/project/StorageFailureNotice";
import { useStrings } from "@/i18n";
import { useLibraryStore } from "@/stores/libraryStore";
import { useStorageStatus } from "@/stores/storageStatus";

const BYTES_PER_MEGABYTE = 1024 * 1024;

export function SettingsPage() {
  const strings = useStrings();
  const { refresh, ...storage } = useStorageStatus();
  return (
    <div className="max-w-2xl space-y-10">
      <PageHeading title={strings.nav.settings} />
      <ControlSection title={strings.settings.storageTitle}>
        <div className="space-y-3 leading-relaxed text-muted">
          <p>{strings.settings.storageBody}</p>
          <StorageStatus {...storage} />
        </div>
      </ControlSection>
      <ControlSection title={strings.settings.removeTitle}>
        <RemoveEverything onRemoved={() => void refresh()} />
      </ControlSection>
    </div>
  );
}

function RemoveEverything({ onRemoved }: { onRemoved: () => void }) {
  const strings = useStrings();
  const [isAsking, setIsAsking] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const { failure, removeEverything } = useLibraryStore();

  const remove = async () => {
    setIsAsking(false);
    setIsDone(await removeEverything());
    onRemoved();
  };

  return (
    <div className="space-y-3">
      <p className="leading-relaxed text-muted">{strings.settings.removeBody}</p>
      <button type="button" className={buttonStyles.secondary} onClick={() => setIsAsking(true)}>
        {strings.settings.remove}
      </button>
      {isDone && (
        <p role="status" className="text-sm text-muted">
          {strings.settings.removed}
        </p>
      )}
      <StorageFailureNotice reason={failure} />
      {isAsking && (
        <ConfirmDialog
          title={strings.settings.confirmTitle}
          body={strings.settings.confirmBody}
          confirmLabel={strings.settings.confirm}
          onClose={() => setIsAsking(false)}
          onConfirm={() => void remove()}
        />
      )}
    </div>
  );
}

type StorageStatusProps = Omit<ReturnType<typeof useStorageStatus>, "refresh">;

/** Takes up its room before the browser has answered, so that the button below stays in place. */
function StorageStatus({ status, wasDeclined, requestPersistence }: StorageStatusProps) {
  const labels = useStrings().settings;
  const usedMegabytes = (status?.usedBytes ?? 0) / BYTES_PER_MEGABYTE;
  const outlook = status?.isPersistent
    ? labels.persistent
    : wasDeclined
      ? labels.declined
      : labels.notPersistent;
  return (
    <div className={`space-y-3 ${status ? "" : "invisible"}`}>
      {status?.usedBytes !== null && <p>{labels.used(usedMegabytes.toFixed(1))}</p>}
      <p role="status">{outlook}</p>
      {!status?.isPersistent && (
        <button
          type="button"
          className={`${buttonStyles.secondary} text-ink`}
          onClick={() => void requestPersistence()}
        >
          {labels.requestPersistence}
        </button>
      )}
    </div>
  );
}
