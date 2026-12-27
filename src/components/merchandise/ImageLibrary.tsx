import { useState, type DragEvent } from "react";
import { useStrings } from "@/i18n";
import { useAssetStore } from "@/stores/assetStore";
import { selectDesign, useDesignStore } from "@/stores/designStore";
import { Icon } from "../common/Icon";
import { ImageUploadTile } from "./ImageUploader";

interface ImageLibraryProps {
  /** Pictures with a position in the mixed order, shown as a number. */
  orderedAssetIds?: readonly string[];
  /** The one picture in use, where only one can be. */
  selectedAssetId?: string;
  /** Accepts one file at a time. */
  isSingle?: boolean;
  onChoose: (assetId: string) => void;
}

/** The pictures in this design. Files can be dropped anywhere on it. */
export function ImageLibrary({
  orderedAssetIds,
  selectedAssetId,
  isSingle = false,
  onChoose,
}: ImageLibraryProps) {
  const assetIds = useDesignStore((state) => selectDesign(state).assetIds);
  const { isBusy, openFiles } = useAssetStore();
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const drop = (event: DragEvent) => {
    event.preventDefault();
    setIsDraggingOver(false);
    if (!isBusy) {
      const files = [...event.dataTransfer.files];
      void openFiles(isSingle ? files.slice(0, 1) : files);
    }
  };

  return (
    <ul
      className={`grid grid-cols-4 gap-2 rounded-xl ${
        isDraggingOver ? "outline-2 outline-offset-4 outline-accent outline-dashed" : ""
      }`}
      onDragOver={(event) => {
        event.preventDefault();
        setIsDraggingOver(true);
      }}
      onDragLeave={() => setIsDraggingOver(false)}
      onDrop={drop}
    >
      <li>
        <ImageUploadTile isSingle={isSingle} />
      </li>
      {assetIds.map((assetId) => (
        <li key={assetId} className="group relative">
          <ImageThumbnail
            assetId={assetId}
            order={orderedAssetIds && orderedAssetIds.indexOf(assetId) + 1}
            isSelected={selectedAssetId === undefined ? undefined : selectedAssetId === assetId}
            onChoose={onChoose}
          />
        </li>
      ))}
    </ul>
  );
}

interface ImageThumbnailProps {
  assetId: string;
  /** Position in the mixed order, or 0 when not chosen. Undefined outside mixed placement. */
  order: number | undefined;
  /** Undefined where pictures are not a single choice. */
  isSelected: boolean | undefined;
  onChoose: (assetId: string) => void;
}

function ImageThumbnail({ assetId, order, isSelected, onChoose }: ImageThumbnailProps) {
  const strings = useStrings();
  const asset = useAssetStore((state) => state.assets[assetId]);
  const removeAsset = useDesignStore((state) => state.removeAsset);
  if (!asset) {
    // Holds the place while the picture loads, so that nothing below it moves.
    return <div className="aspect-square rounded-2xl bg-stage" />;
  }
  const { fileName } = asset.metadata;
  return (
    <>
      <button
        type="button"
        aria-label={strings.images.choose(fileName)}
        aria-pressed={order === undefined ? isSelected : order > 0}
        className="block aspect-square w-full overflow-hidden rounded-2xl bg-stage p-1.5 transition-colors hover:bg-stage-strong aria-pressed:outline-3 aria-pressed:outline-accent"
        onClick={() => onChoose(assetId)}
      >
        <img src={asset.image.src} alt="" className="size-full object-contain" />
      </button>
      {order !== undefined && order > 0 && (
        <span className="pointer-events-none absolute bottom-1 left-1 grid size-5 place-items-center rounded-full bg-accent text-xs">
          {order}
        </span>
      )}
      <button
        type="button"
        aria-label={strings.images.remove(fileName)}
        title={strings.images.removeShort}
        className="absolute -top-1.5 -right-1.5 grid size-6 place-items-center rounded-full bg-canvas text-muted shadow-sm ring-1 ring-line hover:text-ink pointer-fine:opacity-0 pointer-fine:group-focus-within:opacity-100 pointer-fine:group-hover:opacity-100"
        onClick={() => removeAsset(assetId)}
      >
        <Icon name="close" className="size-3.5" />
      </button>
    </>
  );
}
