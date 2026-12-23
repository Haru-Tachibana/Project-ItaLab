import { useCurrentLayout } from "@/stores/currentLayout";
import { ArrangementEditor } from "./ArrangementEditor";
import { ArtworkEditor } from "./ArtworkEditor";
import { PredefinedEditor } from "./PredefinedEditor";

/** Each layout mode has its own way of placing pictures. */
export function MerchandisePage() {
  const layout = useCurrentLayout();
  switch (layout.mode) {
    case "predefined":
      return <PredefinedEditor layout={layout} />;
    case "custom":
      return <ArrangementEditor layout={layout} />;
    case "full-panel":
      return <ArtworkEditor layout={layout} />;
  }
}
