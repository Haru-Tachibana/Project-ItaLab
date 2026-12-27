import { useCallback, useState } from "react";
import { Link } from "react-router";
import { ColourControls, MaterialControls } from "@/components/bag/AppearanceControls";
import { buttonStyles } from "@/components/common/buttonStyles";
import { ChoiceGroup } from "@/components/common/ChoiceGroup";
import { PageHeading } from "@/components/common/PageHeading";
import { StepLinks } from "@/components/common/StepLinks";
import { WorkArea } from "@/components/common/WorkArea";
import { Workspace } from "@/components/editor/Workspace";
import { ArrangementControls } from "@/components/merchandise/ArrangementControls";
import { ArtworkControls } from "@/components/merchandise/ArtworkControls";
import { PredefinedControls } from "@/components/merchandise/PredefinedControls";
import { PatternControls } from "@/components/pattern/PatternControls";
import type { ColourRole } from "@/domain/bag";
import { layoutName, useStrings } from "@/i18n";
import { useCurrentLayout, type CurrentLayout } from "@/stores/currentLayout";
import { useEditorStore } from "@/stores/editorStore";
import { useCurrentSceneModel } from "@/stores/sceneModel";

/** What the controls beside the workspace are for. Picking something on the bag changes it. */
type EditorFocus = "bag" | "contents";

export function EditorPage() {
  const strings = useStrings();
  const layout = useCurrentLayout();
  const { bag } = useCurrentSceneModel();
  const pickRole = useEditorStore((state) => state.pickRole);
  const pickSlot = useEditorStore((state) => state.pickSlot);
  const [focus, setFocus] = useState<EditorFocus>("contents");

  const selectPart = (role: ColourRole) => {
    pickRole(role);
    setFocus("bag");
  };
  const selectItem = useCallback(
    (itemId: string) => {
      pickSlot(itemId);
      setFocus("contents");
    },
    [pickSlot],
  );

  return (
    <WorkArea
      stage={
        <Workspace
          key={bag.id}
          layout={layout}
          isEditingContents={focus === "contents"}
          onSelectPart={selectPart}
          onSelectItem={selectItem}
          onSelectArtwork={() => setFocus("contents")}
          className="h-[46dvh] lg:h-[calc(100dvh-8rem)]"
        />
      }
    >
      <PageHeading title={strings.editor.title} intro={strings.editor.intro} />
      <ChoiceGroup
        legend={strings.editor.focus}
        look="segments"
        choices={[
          { value: "contents", label: strings.editor.contents },
          { value: "bag", label: strings.editor.bag },
        ]}
        value={focus}
        onChange={setFocus}
      />
      {focus === "bag" ? (
        <>
          <ColourControls />
          <MaterialControls />
          <PatternControls />
        </>
      ) : (
        <ContentsControls layout={layout} />
      )}
      <StepLinks current="editor" />
    </WorkArea>
  );
}

function ContentsControls({ layout }: { layout: CurrentLayout }) {
  const strings = useStrings();
  switch (layout.mode) {
    case "custom":
      return <ArrangementControls layout={layout} isItemFirst />;
    case "full-panel":
      return <ArtworkControls layout={layout} />;
    case "predefined":
      return (
        <>
          {layout.template && <PredefinedControls layout={layout} />}
          <div className="space-y-3">
            <p className="text-sm text-muted">
              {layout.template
                ? strings.editor.fixedPositions(layoutName(layout.template, strings))
                : strings.merchandise.needsLayout}
            </p>
            <Link to="/design/layout" className={buttonStyles.secondary}>
              {layout.template ? strings.editor.changeLayout : strings.merchandise.chooseLayout}
            </Link>
          </div>
        </>
      );
  }
}
