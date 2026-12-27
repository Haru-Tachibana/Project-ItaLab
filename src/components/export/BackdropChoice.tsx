import type { Backdrop } from "@/domain/backdrop";
import { nameFor, useStrings } from "@/i18n";
import { SwatchChoiceGroup } from "../common/SwatchChoiceGroup";

interface BackdropChoiceProps {
  backdrops: readonly Backdrop[];
  value: string;
  onChange: (backdropId: string) => void;
}

export function BackdropChoice({ backdrops, value, onChange }: BackdropChoiceProps) {
  const strings = useStrings();
  return (
    <SwatchChoiceGroup
      legend={strings.preview.backdrop}
      choices={backdrops.map((backdrop) => ({
        value: backdrop.id,
        label: nameFor(strings.names.backdrops, backdrop.id),
        sample: <BackdropSample backdrop={backdrop} />,
      }))}
      value={value}
      onChange={onChange}
    />
  );
}

function BackdropSample({ backdrop }: { backdrop: Backdrop }) {
  const look = backdrop.hasHearts ? "bag-backdrop" : backdrop.colour ? "" : "checkerboard";
  return (
    <span
      className={`block size-full ${look}`}
      style={{ backgroundColor: backdrop.colour ?? undefined }}
    />
  );
}
