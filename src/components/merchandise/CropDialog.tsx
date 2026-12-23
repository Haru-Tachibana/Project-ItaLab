import { useState } from "react";
import { merchandiseRegistry } from "@/config/merchandise";
import {
  clampCrop,
  INITIAL_CROP,
  normaliseRotation,
  ROTATION_LIMITS,
  ZOOM_LIMITS,
  type PictureCrop,
} from "@/domain/crop";
import type { MerchandiseSlot } from "@/domain/layout";
import { strings } from "@/i18n";
import type { PendingPicture } from "@/services/assets/pictureFile";
import { useAssetStore } from "@/stores/assetStore";
import { buttonStyles } from "../common/buttonStyles";
import { ChoiceGroup } from "../common/ChoiceGroup";
import { IconButton } from "../common/IconButton";
import { Modal } from "../common/Modal";
import { Slider } from "../common/Slider";
import { ImageCropper } from "./ImageCropper";

const QUARTER_TURN_DEGREES = 90;

/** Opens for each uploaded picture in turn. */
export function CropDialog({ slots }: { slots: readonly MerchandiseSlot[] }) {
  const picture = useAssetStore((state) => state.pending[0]);
  // The key gives every picture a fresh window with its own crop.
  return picture ? <CropWindow key={picture.id} picture={picture} slots={slots} /> : null;
}

function shapeKey(slot: MerchandiseSlot): string {
  return `${slot.definitionId}-${slot.orientation}`;
}

/** One slot for each different shape in the layout. */
function distinctShapes(slots: readonly MerchandiseSlot[]): MerchandiseSlot[] {
  return [...new Map(slots.map((slot) => [shapeKey(slot), slot])).values()];
}

function describeShape(slot: MerchandiseSlot): string {
  const { name } = merchandiseRegistry.get(slot.definitionId);
  return `${name} ${slot.widthMm}×${slot.heightMm}`;
}

interface CropWindowProps {
  picture: PendingPicture;
  slots: readonly MerchandiseSlot[];
}

function CropWindow({ picture, slots }: CropWindowProps) {
  const { uploadTotal, pending, isBusy, confirmCrop, skipPicture } = useAssetStore();
  const shapes = distinctShapes(slots);
  const [shapeId, setShapeId] = useState<string | null>(null);
  const [crop, setCrop] = useState<PictureCrop>(INITIAL_CROP);
  const shape = shapes.find((candidate) => shapeKey(candidate) === shapeId) ?? shapes[0];
  if (!shape) {
    return null;
  }

  const { preview } = picture;
  const imageSize = { width: preview.naturalWidth, height: preview.naturalHeight };
  const frame = { width: shape.widthMm, height: shape.heightMm };
  const adjust = (changes: Partial<PictureCrop>) =>
    setCrop((current) => clampCrop({ ...current, ...changes }, imageSize, frame));

  const position = uploadTotal - pending.length + 1;
  const title =
    uploadTotal > 1 ? strings.crop.titleWithCount(position, uploadTotal) : strings.crop.title;

  return (
    <Modal title={title} closeLabel={strings.crop.skip} onClose={skipPicture}>
      <div className="space-y-4">
        {shapes.length > 1 && (
          <ChoiceGroup
            legend={strings.crop.shape}
            look="pills"
            choices={shapes.map((slot) => ({ value: shapeKey(slot), label: describeShape(slot) }))}
            value={shapeKey(shape)}
            onChange={(nextShapeId) => {
              setShapeId(nextShapeId);
              setCrop(INITIAL_CROP);
            }}
          />
        )}
        <ImageCropper
          image={preview}
          size={shape}
          geometry={shape.geometry}
          crop={crop}
          onChange={setCrop}
        />
        <p className="text-center text-sm text-muted">{strings.crop.hint}</p>
        <Slider
          label={strings.crop.zoom}
          unit="×"
          limits={ZOOM_LIMITS}
          value={Math.round(crop.zoom * 10) / 10}
          onChange={(zoom) => adjust({ zoom })}
        />
        <div className="flex items-center gap-2">
          <div className="flex-1">
            <Slider
              label={strings.crop.rotation}
              unit="°"
              limits={ROTATION_LIMITS}
              value={crop.rotationDegrees}
              onChange={(rotationDegrees) => adjust({ rotationDegrees })}
            />
          </div>
          <IconButton
            icon="rotate"
            label={strings.crop.quarterTurn}
            onClick={() =>
              adjust({
                rotationDegrees: normaliseRotation(crop.rotationDegrees + QUARTER_TURN_DEGREES),
              })
            }
          />
        </div>
        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            className={buttonStyles.text}
            disabled={isBusy}
            title={strings.crop.cancelHint}
            onClick={() => setCrop(INITIAL_CROP)}
          >
            {strings.crop.cancel}
          </button>
          <button
            type="button"
            className={buttonStyles.primary}
            disabled={isBusy}
            onClick={() => void confirmCrop(crop, frame)}
          >
            {isBusy ? strings.crop.saving : strings.crop.confirm}
          </button>
        </div>
      </div>
    </Modal>
  );
}
