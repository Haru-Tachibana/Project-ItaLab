import { useState } from "react";
import { useNavigate } from "react-router";
import type { Design } from "@/domain/design";
import { designName, useStrings } from "@/i18n";
import { selectDesign, useDesignStore } from "@/stores/designStore";
import { useBackupStore } from "@/stores/backupStore";
import { useLibraryStore } from "@/stores/libraryStore";
import { useProjectStore } from "@/stores/projectStore";
import { buttonStyles } from "../common/buttonStyles";
import { ConfirmDialog } from "../common/ConfirmDialog";
import { IconButton } from "../common/IconButton";
import { NameDialog } from "./NameDialog";
import { useDraftGuard } from "./useDraftGuard";

/** Everything that can be done with one stored design. */
export function DesignActions({ design }: { design: Design }) {
  const strings = useStrings();
  const name = designName(design, strings);
  const navigate = useNavigate();
  const open = useProjectStore((state) => state.open);
  const { rename, duplicate, remove } = useLibraryStore();
  const saveBackup = useBackupStore((state) => state.save);
  const { guard, dialog } = useDraftGuard();
  const [openDialog, setOpenDialog] = useState<"rename" | "remove" | null>(null);
  const closeDialog = () => setOpenDialog(null);

  const edit = async () => {
    if (await open(design.id)) {
      await navigate("/design/configure");
    }
  };
  const startEditing = () => {
    const isAlreadyOpen = selectDesign(useDesignStore.getState()).id === design.id;
    if (isAlreadyOpen) {
      void edit();
    } else {
      guard(() => void edit());
    }
  };

  return (
    <div className="flex items-center">
      <button
        type="button"
        className={`${buttonStyles.secondary} mr-auto`}
        aria-label={strings.designs.editDesign(name)}
        onClick={startEditing}
      >
        {strings.designs.edit}
      </button>
      <IconButton
        icon="rename"
        label={strings.designs.rename}
        onClick={() => setOpenDialog("rename")}
      />
      <IconButton
        icon="duplicate"
        label={strings.designs.duplicate}
        onClick={() => void duplicate(design)}
      />
      <IconButton
        icon="download"
        label={strings.backup.save}
        onClick={() => void saveBackup(design)}
      />
      <IconButton
        icon="remove"
        label={strings.designs.remove}
        onClick={() => setOpenDialog("remove")}
      />
      {dialog}
      {openDialog === "rename" && (
        <NameDialog
          isRenaming
          currentName={design.name}
          onClose={closeDialog}
          onConfirm={(name) => {
            closeDialog();
            void rename(design, name);
          }}
        />
      )}
      {openDialog === "remove" && (
        <ConfirmDialog
          title={strings.dialogs.removeTitle(name)}
          body={strings.dialogs.removeBody}
          confirmLabel={strings.dialogs.removeConfirm}
          onClose={closeDialog}
          onConfirm={() => {
            closeDialog();
            void remove(design);
          }}
        />
      )}
    </div>
  );
}
