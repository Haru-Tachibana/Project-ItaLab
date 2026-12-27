import { useState } from "react";
import { Link } from "react-router";
import { buttonStyles } from "@/components/common/buttonStyles";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { ControlSection } from "@/components/common/ControlSection";
import { PageHeading } from "@/components/common/PageHeading";
import { StorageFailureNotice } from "@/components/project/StorageFailureNotice";
import { SOURCE_CODE_URL } from "@/config/navigation";
import { useStrings } from "@/i18n";
import { useLibraryStore } from "@/stores/libraryStore";
import { useStorageStatus } from "@/stores/storageStatus";

const BYTES_PER_MEGABYTE = 1024 * 1024;

export function SettingsPage() {
  const strings = useStrings();
  const { status, wasDeclined, refresh, requestPersistence } = useStorageStatus();
  return (
    <div className="max-w-2xl space-y-10">
      <PageHeading title={strings.nav.settings} intro={strings.settings.intro} />
      <ControlSection title={strings.settings.storageTitle}>
        <div className="space-y-3 leading-relaxed text-muted">
          <p>{strings.settings.storageBody}</p>
          {status && status.usedBytes !== null && (
            <p>{strings.settings.used((status.usedBytes / BYTES_PER_MEGABYTE).toFixed(1))}</p>
          )}
          <p role="status">
            {status?.isPersistent && strings.settings.persistent}
            {status && !status.isPersistent && wasDeclined && strings.settings.declined}
            {status && !status.isPersistent && !wasDeclined && strings.settings.notPersistent}
          </p>
          {status && !status.isPersistent && (
            <button
              type="button"
              className={`${buttonStyles.secondary} text-ink`}
              onClick={() => void requestPersistence()}
            >
              {strings.settings.requestPersistence}
            </button>
          )}
        </div>
      </ControlSection>
      <ControlSection title={strings.settings.moveTitle}>
        <p className="mb-3 leading-relaxed text-muted">{strings.settings.moveBody}</p>
        <Link to="/designs" className={buttonStyles.secondary}>
          {strings.settings.toDesigns}
        </Link>
      </ControlSection>
      <ControlSection title={strings.settings.removeTitle}>
        <RemoveEverything onRemoved={() => void refresh()} />
      </ControlSection>
      <ControlSection title={strings.settings.aboutTitle}>
        <p className="leading-relaxed text-muted">
          {strings.settings.aboutBody}{" "}
          <a
            href={SOURCE_CODE_URL}
            target="_blank"
            rel="noreferrer"
            className="text-ink underline decoration-accent decoration-2 underline-offset-4"
          >
            {strings.settings.sourceCode}
          </a>
        </p>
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
