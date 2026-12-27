import { Link } from "react-router";
import { BagStage } from "@/components/bag/BagStage";
import { buttonStyles } from "@/components/common/buttonStyles";
import { Bow, Kaomoji } from "@/components/common/Decorations";
import { ColourPicker } from "@/components/common/ColourPicker";
import { nameFor, useStrings } from "@/i18n";
import { useDesignStore } from "@/stores/designStore";
import { useCurrentSceneModel } from "@/stores/sceneModel";

/** Visitors can recolour the bag straight away. It is their real design, not a sample. */
export function LandingPage() {
  const strings = useStrings();
  const model = useCurrentSceneModel();
  const setColour = useDesignStore((state) => state.setColour);

  return (
    <>
      <title>{strings.common.brand}</title>
      <section className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-14">
        <BagStage
          model={model}
          label={nameFor(strings.names.bags, model.bag.id).name}
          className="h-[52dvh] lg:h-[calc(100dvh-13.75rem)] lg:min-h-120"
        />
        <div>
          <Bow className="mb-3 h-10" />
          <h1 className="text-3xl leading-tight lg:text-[2.75rem] lg:leading-[1.2]">
            {strings.landing.title.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </h1>
          <p className="mt-5 leading-relaxed text-pretty text-muted">
            {strings.landing.intro} <Kaomoji text={strings.landing.introKaomoji} />
          </p>
          <div className="mt-5">
            <ColourPicker
              label={strings.roles.body}
              value={model.appearance.colours.body}
              onChange={(hexColour) => setColour("body", hexColour)}
            />
          </div>
          <div className="mt-9 flex items-center gap-5">
            <Link to="/design" className={buttonStyles.primary}>
              {strings.landing.start}
            </Link>
            <Link to="/designs" className={buttonStyles.text}>
              {strings.nav.myDesigns}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
