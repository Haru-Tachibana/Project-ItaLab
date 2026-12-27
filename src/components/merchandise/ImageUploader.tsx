import { useStrings } from "@/i18n";
import { MAXIMUM_IMAGE_MEGABYTES, SUPPORTED_IMAGE_TYPES } from "@/services/assets/pictureFile";
import { useAssetStore } from "@/stores/assetStore";
import { selectDesign, useDesignStore } from "@/stores/designStore";
import { Icon } from "../common/Icon";

/** A square that sits among the picture thumbnails and opens the file chooser. */
export function ImageUploadTile({ isSingle }: { isSingle: boolean }) {
  const strings = useStrings();
  const isBusy = useAssetStore((state) => state.isBusy);
  const openFiles = useAssetStore((state) => state.openFiles);
  return (
    <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-accent bg-stage text-xs transition-colors hover:bg-stage-strong has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent">
      <Icon name="plus" />
      {isBusy ? strings.images.importing : strings.images.upload}
      <input
        type="file"
        multiple={!isSingle}
        className="sr-only"
        accept={SUPPORTED_IMAGE_TYPES.join()}
        disabled={isBusy}
        onChange={(event) => {
          const files = [...(event.target.files ?? [])];
          // Clearing the input allows the same file to be chosen again.
          event.target.value = "";
          void openFiles(files);
        }}
      />
    </label>
  );
}

/** Says which files work until the first one is in, and explains any that could not be used. */
export function ImageUploadNotes({ isSingle = false }: { isSingle?: boolean }) {
  const strings = useStrings();
  const failures = useAssetStore((state) => state.failures);
  const hasPictures = useDesignStore((state) => selectDesign(state).assetIds.length > 0);
  const missingCount = useAssetStore((state) => state.missingCount);
  return (
    <>
      {!hasPictures && (
        <p className="text-xs leading-relaxed text-muted">
          {isSingle ? strings.images.dropOne : strings.images.dropSeveral}
          {strings.images.formats(MAXIMUM_IMAGE_MEGABYTES)}
        </p>
      )}
      {missingCount > 0 && (
        <p role="alert" className="text-sm text-berry">
          {strings.saving.missingPictures(missingCount)}
        </p>
      )}
      {failures.length > 0 && (
        <ul role="alert" className="space-y-1 text-sm text-berry">
          {failures.map((failure, index) => (
            <li key={index} className="break-words">
              {failure.fileName}: {strings.images.failures[failure.reason]}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
