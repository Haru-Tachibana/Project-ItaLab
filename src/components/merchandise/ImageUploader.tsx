import { useState, type DragEvent } from "react";
import { strings } from "@/i18n";
import { MAXIMUM_IMAGE_MEGABYTES, SUPPORTED_IMAGE_TYPES } from "@/services/assets/importImage";
import { useAssetStore } from "@/stores/assetStore";

/** Adds pictures by choosing or dropping files, and explains any that could not be used. */
export function ImageUploader() {
  const isImporting = useAssetStore((state) => state.isImporting);
  const failures = useAssetStore((state) => state.failures);
  const importFiles = useAssetStore((state) => state.importFiles);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const drop = (event: DragEvent) => {
    event.preventDefault();
    setIsDraggingOver(false);
    if (!isImporting) {
      void importFiles([...event.dataTransfer.files]);
    }
  };

  return (
    <div>
      <label
        className={`flex min-h-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-md border border-dashed p-4 text-center has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent ${
          isDraggingOver ? "border-accent bg-accent-soft" : "border-control hover:bg-sunken"
        }`}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDraggingOver(true);
        }}
        onDragLeave={() => setIsDraggingOver(false)}
        onDrop={drop}
      >
        <span className="font-medium">
          {isImporting ? strings.images.importing : strings.images.upload}
        </span>
        <span className="text-sm text-muted">
          {strings.images.formats(MAXIMUM_IMAGE_MEGABYTES)}
        </span>
        <input
          type="file"
          multiple
          className="sr-only"
          accept={SUPPORTED_IMAGE_TYPES.join()}
          disabled={isImporting}
          onChange={(event) => {
            const files = [...(event.target.files ?? [])];
            // Clearing the input allows the same file to be chosen again.
            event.target.value = "";
            void importFiles(files);
          }}
        />
      </label>
      {failures.length > 0 && (
        <ul role="alert" className="mt-3 space-y-1 text-sm text-accent-strong">
          {failures.map((failure, index) => (
            <li key={index} className="break-words">
              {failure.fileName}: {strings.images.failures[failure.reason]}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
