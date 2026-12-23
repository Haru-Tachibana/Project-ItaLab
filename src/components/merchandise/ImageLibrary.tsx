import { strings } from "@/i18n";
import { useAssetStore } from "@/stores/assetStore";
import { selectDesign, useDesignStore } from "@/stores/designStore";

interface ImageLibraryProps {
  /** Pictures with a position in the mixed order, shown as a number. */
  orderedAssetIds?: readonly string[];
  isDisabled: boolean;
  onChoose: (assetId: string) => void;
}

/** The pictures in this design. Choosing one applies the current way of placing pictures. */
export function ImageLibrary({ orderedAssetIds, isDisabled, onChoose }: ImageLibraryProps) {
  const assetIds = useDesignStore((state) => selectDesign(state).assetIds);
  const removeAsset = useDesignStore((state) => state.removeAsset);
  const assets = useAssetStore((state) => state.assets);

  if (assetIds.length === 0) {
    return <p className="text-sm text-muted">{strings.images.empty}</p>;
  }
  return (
    <ul className="grid grid-cols-4 gap-2">
      {assetIds.map((assetId) => {
        const asset = assets[assetId];
        if (!asset) {
          return null;
        }
        const { fileName } = asset.metadata;
        const order = (orderedAssetIds?.indexOf(assetId) ?? -1) + 1;
        return (
          <li key={assetId} className="relative">
            <button
              type="button"
              aria-label={strings.images.choose(fileName)}
              aria-pressed={orderedAssetIds ? order > 0 : undefined}
              disabled={isDisabled}
              className="block aspect-square w-full overflow-hidden rounded-md border border-line bg-sunken hover:border-accent disabled:opacity-50 aria-pressed:border-accent aria-pressed:outline-2 aria-pressed:outline-accent"
              onClick={() => onChoose(assetId)}
            >
              <img src={asset.image.src} alt="" className="size-full object-contain" />
            </button>
            {order > 0 && (
              <span className="pointer-events-none absolute bottom-1 left-1 grid size-6 place-items-center rounded-full bg-accent text-xs text-white">
                {order}
              </span>
            )}
            <button
              type="button"
              aria-label={strings.images.remove(fileName)}
              title={strings.images.removeShort}
              className="absolute top-0 right-0 grid size-7 place-items-center rounded-bl-md bg-surface/90 text-ink hover:text-accent-strong"
              onClick={() => removeAsset(assetId)}
            >
              <svg viewBox="0 0 12 12" className="size-3" aria-hidden="true">
                <path d="M2 2 10 10 M10 2 2 10" stroke="currentColor" strokeWidth="1.6" />
              </svg>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
