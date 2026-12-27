import { useState } from "react";
import {
  clampCrop,
  INITIAL_CROP,
  normaliseRotation,
  ROTATION_LIMITS,
  ZOOM_LIMITS,
  type PictureCrop,
} from "@/domain/crop";
import { aspectRatio } from "@/domain/merchandise";
import { useStrings } from "@/i18n";
import type { PendingPicture, PreviousCrop } from "@/services/assets/pictureFile";
import { useAssetStore } from "@/stores/assetStore";
import { buttonStyles } from "../common/buttonStyles";
import { ChoiceGroup } from "../common/ChoiceGroup";
import { IconButton } from "../common/IconButton";
import { Modal } from "../common/Modal";
import { Slider } from "../common/Slider";
import type { CropShape, CropShapesFor } from "./cropShapes";
import { ImageCropper } from "./ImageCropper";

const QUARTER_TURN_DEGREES = 90;

/** Shapes match when their proportions differ by less than this share. */
const ASPECT_TOLERANCE = 0.01;

interface CropDialogProps {
  shapesFor: CropShapesFor;
}

/** Opens for each uploaded picture in turn, or for one that is being cropped again. */
export function CropDialog({ shapesFor }: CropDialogProps) {
  const picture = useAssetStore((state) => state.pending[0]);
  // The key gives every picture a fresh window with its own crop.
  return picture ? <CropWindow key={picture.id} picture={picture} shapesFor={shapesFor} /> : null;
}

/** The shape a picture was cropped to before, if it is still on offer. */
function previousShape(
  shapes: readonly CropShape[],
  recropOf: PreviousCrop | undefined,
): CropShape | undefined {
  return (
    recropOf &&
    shapes.find(
      ({ size }) => Math.abs(aspectRatio(size) / recropOf.aspectRatio - 1) < ASPECT_TOLERANCE,
    )
  );
}

interface CropWindowProps extends CropDialogProps {
  picture: PendingPicture;
}

function CropWindow({ picture, shapesFor }: CropWindowProps) {
  const strings = useStrings();
  const { uploadTotal, pending, isBusy, confirmCrop, skipPicture } = useAssetStore();
  const { preview, recropOf } = picture;
  const imageSize = { width: preview.naturalWidth, height: preview.naturalHeight };
  const shapes = shapesFor(imageSize);
  const startingShape = previousShape(shapes, recropOf);
  /** A picture that is cropped again starts from its last crop. */
  const startingCrop = (chosen: CropShape | undefined) =>
    recropOf && startingShape && chosen?.id === startingShape.id ? recropOf.crop : INITIAL_CROP;
  const [shapeId, setShapeId] = useState(startingShape?.id);
  const [crop, setCrop] = useState<PictureCrop>(() => startingCrop(startingShape));
  const shape = shapes.find((candidate) => candidate.id === shapeId) ?? shapes[0];
  if (!shape) {
    return null;
  }

  const frame = { width: shape.size.widthMm, height: shape.size.heightMm };
  const adjust = (changes: Partial<PictureCrop>) =>
    setCrop((current) => clampCrop({ ...current, ...changes }, imageSize, frame));

  const position = uploadTotal - pending.length + 1;
  const title =
    uploadTotal > 1 ? strings.crop.titleWithCount(position, uploadTotal) : strings.crop.title;

  return (
    <Modal
      title={title}
      closeLabel={recropOf ? strings.crop.keep : strings.crop.skip}
      onClose={skipPicture}
    >
      <div className="space-y-4">
        {shapes.length > 1 && (
          <ChoiceGroup
            legend={strings.crop.shape}
            look="pills"
            choices={shapes.map(({ id, label }) => ({ value: id, label }))}
            value={shape.id}
            onChange={(nextShapeId) => {
              setShapeId(nextShapeId);
              setCrop(startingCrop(shapes.find((candidate) => candidate.id === nextShapeId)));
            }}
          />
        )}
        <ImageCropper
          image={preview}
          size={shape.size}
          outline={shape.outline}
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
            onClick={() => setCrop(startingCrop(shape))}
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
