import { useEffect, useState } from "react";
import {
  PICTURE_FORMATS,
  PICTURE_SIZES_PX,
  type PictureFormat,
  type PictureSize,
} from "@/config/pictureExport";
import type { Backdrop } from "@/domain/backdrop";
import { designName, useStrings } from "@/i18n";
import { pictureSize } from "@/rendering/pictureFrame";
import { downloadFile, safeFileName } from "@/services/export/downloadFile";
import { useAssetImages, useAssetStore } from "@/stores/assetStore";
import { useCurrentLayout } from "@/stores/currentLayout";
import { selectDesign, useDesignStore } from "@/stores/designStore";
import { useCurrentSceneModel } from "@/stores/sceneModel";
import { buttonStyles } from "../common/buttonStyles";
import { ChoiceGroup } from "../common/ChoiceGroup";
import { DesignPicture } from "./DesignPicture";
import { HiddenPainter } from "./HiddenPainter";

interface PictureExportProps {
  backdrop: Backdrop;
  format: PictureFormat;
  onFormatChange: (format: PictureFormat) => void;
}

type ExportState =
  { status: "idle" | "painting" | "failed" } | { status: "saved"; url: string; fileName: string };

const JPG_QUALITY = 0.93;
/** The scene is laid out at this size and enlarged while painting, which needs far less memory. */
const LAYOUT_LONGEST_SIDE_PX = 1024;

/** Chooses format and size, then draws the picture and downloads it. */
export function PictureExport({ backdrop, format, onFormatChange }: PictureExportProps) {
  const strings = useStrings();
  const design = useDesignStore(selectDesign);
  const name = designName(design, strings);
  const model = useCurrentSceneModel();
  const layout = useCurrentLayout();
  const images = useAssetImages();
  const missingCount = useAssetStore((state) => state.missingCount);
  const [size, setSize] = useState<PictureSize>("standard");
  const [state, setState] = useState<ExportState>({ status: "idle" });
  useEffect(
    () => () => {
      if (state.status === "saved") {
        URL.revokeObjectURL(state.url);
      }
    },
    [state],
  );

  const labels = strings.exporting;
  const { mimeType, extension } = PICTURE_FORMATS[format];
  const layoutSize = pictureSize(model.bag, LAYOUT_LONGEST_SIDE_PX);
  const describeSize = (option: PictureSize) => {
    const { width, height } = pictureSize(model.bag, PICTURE_SIZES_PX[option]);
    return `${width} × ${height}`;
  };
  const finish = (image: Blob) => {
    const fileName = safeFileName(name, extension);
    downloadFile(image, fileName);
    setState({ status: "saved", url: URL.createObjectURL(image), fileName });
  };

  return (
    <div className="space-y-4">
      <ChoiceGroup
        legend={labels.format}
        look="segments"
        choices={Object.entries(PICTURE_FORMATS).map(([value, { label }]) => ({
          value: value as PictureFormat,
          label,
        }))}
        value={format}
        onChange={onFormatChange}
      />
      <ChoiceGroup
        legend={labels.size}
        look="segments"
        choices={[
          { value: "standard", label: labels.sizes.standard },
          { value: "high", label: labels.sizes.high },
        ]}
        value={size}
        onChange={setSize}
      />
      <p className="text-sm text-muted tabular-nums">{labels.pixels(describeSize(size))}</p>
      {missingCount > 0 && (
        <p role="alert" className="text-sm text-berry">
          {labels.missingPictures(missingCount)}
        </p>
      )}
      <button
        type="button"
        className={`${buttonStyles.primary} w-full`}
        disabled={state.status === "painting"}
        onClick={() => setState({ status: "painting" })}
      >
        {state.status === "painting" ? labels.painting : labels.save}
      </button>
      {state.status === "painting" && (
        <HiddenPainter
          size={layoutSize}
          pixelRatio={PICTURE_SIZES_PX[size] / LAYOUT_LONGEST_SIDE_PX}
          mimeType={mimeType}
          quality={JPG_QUALITY}
          onPainted={finish}
          onFailed={() => setState({ status: "failed" })}
        >
          <DesignPicture
            model={model}
            layout={layout}
            images={images}
            backdrop={backdrop}
            size={layoutSize}
          />
        </HiddenPainter>
      )}
      {state.status === "failed" && (
        <p role="alert" className="text-sm text-berry">
          {labels.failed}
        </p>
      )}
      {state.status === "saved" && (
        <div className="flex items-center gap-3 text-sm">
          <img
            src={state.url}
            alt={labels.result}
            className="checkerboard w-24 shrink-0 rounded-2xl ring-1 ring-line"
          />
          <p role="status">
            {labels.saved(state.fileName)}
            <span className="mt-1 hidden text-muted pointer-coarse:block">{labels.longPress}</span>
          </p>
        </div>
      )}
    </div>
  );
}
