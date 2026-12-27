import { useState } from "react";
import { Link } from "react-router";
import { useStrings } from "@/i18n";
import { selectDesign, useDesignStore } from "@/stores/designStore";
import { useProjectStore } from "@/stores/projectStore";
import { buttonStyles } from "../common/buttonStyles";
import { Heart } from "../common/Decorations";
import { NameDialog } from "./NameDialog";

/** Reminds the user of a draft that is not in the library yet. */
export function DraftNotice({ onAdded }: { onAdded: () => void }) {
  const strings = useStrings();
  const isWaiting = useProjectStore((state) => state.hasStarted && !state.isInLibrary);
  const addToLibrary = useProjectStore((state) => state.addToLibrary);
  const name = useDesignStore((state) => selectDesign(state).name);
  const [isNaming, setIsNaming] = useState(false);
  if (!isWaiting) {
    return null;
  }

  const add = async (newName: string) => {
    if (await addToLibrary(newName)) {
      onAdded();
    }
  };

  return (
    <section className="stitched flex flex-wrap items-center gap-3 rounded-[2rem] bg-butter px-7 py-5">
      <Heart />
      <p className="mr-auto">{strings.designs.draftWaiting}</p>
      <Link to="/design/configure" className={buttonStyles.overlay}>
        {strings.designs.edit}
      </Link>
      <button type="button" className={buttonStyles.primary} onClick={() => setIsNaming(true)}>
        {strings.saving.addToLibrary}
      </button>
      {isNaming && (
        <NameDialog
          currentName={name}
          onClose={() => setIsNaming(false)}
          onConfirm={(newName) => {
            setIsNaming(false);
            void add(newName);
          }}
        />
      )}
    </section>
  );
}
