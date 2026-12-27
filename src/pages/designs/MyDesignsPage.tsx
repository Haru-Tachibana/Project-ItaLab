import { useNavigate } from "react-router";
import { buttonStyles } from "@/components/common/buttonStyles";
import { Kaomoji } from "@/components/common/Decorations";
import { DesignCardPlaceholders } from "@/components/project/DesignPlaceholders";
import { PageHeading } from "@/components/common/PageHeading";
import { BackupNotice } from "@/components/project/BackupNotice";
import { DesignCard } from "@/components/project/DesignCard";
import { DraftNotice } from "@/components/project/DraftNotice";
import { OpenBackupButton } from "@/components/project/OpenBackupButton";
import { StorageFailureNotice } from "@/components/project/StorageFailureNotice";
import { useDraftGuard } from "@/components/project/useDraftGuard";
import { useStrings } from "@/i18n";
import { useLibrary } from "@/stores/libraryStore";
import { isDraftWaiting, useProjectStore } from "@/stores/projectStore";

export function MyDesignsPage() {
  const strings = useStrings();
  const navigate = useNavigate();
  const { designs, unreadableCount, failure, refresh } = useLibrary();
  const projectFailure = useProjectStore((state) => state.failure);
  const hasWaitingDraft = useProjectStore(isDraftWaiting);
  const startNew = useProjectStore((state) => state.startNew);
  const { guard, dialog } = useDraftGuard();

  const createDesign = async () => {
    if (await startNew()) {
      await navigate("/design");
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageHeading title={strings.nav.myDesigns} />
        <div className="flex items-center gap-3">
          <OpenBackupButton />
          <button
            type="button"
            className={buttonStyles.primary}
            onClick={() => guard(() => void createDesign())}
          >
            {strings.designs.startNew}
          </button>
        </div>
        {dialog}
      </div>
      <StorageFailureNotice reason={failure ?? projectFailure} />
      <BackupNotice />
      <DraftNotice onAdded={() => void refresh()} />
      {unreadableCount > 0 && (
        <p className="text-sm text-muted">{strings.designs.unreadable(unreadableCount)}</p>
      )}
      {designs === null && <DesignCardPlaceholders />}
      {designs?.length === 0 && !failure && !hasWaitingDraft && (
        <div className="flex flex-col items-center gap-4 py-16 text-center">
          <img src="/logo.svg" alt="" className="size-28" />
          <p>
            {strings.designs.empty} <Kaomoji text={strings.designs.emptyKaomoji} />
          </p>
        </div>
      )}
      <ul className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {designs?.map((design) => (
          <li key={design.id}>
            <DesignCard design={design} />
          </li>
        ))}
      </ul>
    </div>
  );
}
