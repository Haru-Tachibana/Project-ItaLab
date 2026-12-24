import { Link } from "react-router";
import { BagStage } from "@/components/bag/BagStage";
import { buttonStyles } from "@/components/common/buttonStyles";
import { Bow, Heart, Kaomoji } from "@/components/common/Decorations";
import { ColourPicker } from "@/components/common/ColourPicker";
import { themeRegistry } from "@/config/themes";
import { strings } from "@/i18n";
import { useDesignStore } from "@/stores/designStore";
import { useCurrentSceneModel } from "@/stores/sceneModel";
import { useThemeStore } from "@/stores/themeStore";

/** A card for each feature, in pastels that differ from one another in every theme. */
function useFeatureColours(): string[] {
  const { id, colours } = useThemeStore((state) => state.theme);
  const [second, ...others] = themeRegistry.all.filter((theme) => theme.id !== id);
  const last = others.at(-1);
  return [
    colours.stage,
    "var(--color-butter)",
    ...[second, last].flatMap((theme) => (theme ? [theme.colours.stage] : [])),
  ];
}

/** Visitors can recolour the bag straight away. It is their real design, not a sample. */
export function LandingPage() {
  const model = useCurrentSceneModel();
  const featureColours = useFeatureColours();
  const setColour = useDesignStore((state) => state.setColour);

  return (
    <div className="space-y-20 pb-10">
      <title>{strings.common.brand}</title>
      <section className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-14">
        <BagStage
          model={model}
          label={model.bag.name}
          className="h-[52dvh] lg:h-[calc(100dvh-8rem)] lg:min-h-120"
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
      <section>
        <h2 className="sr-only">{strings.landing.featuresTitle}</h2>
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {strings.landing.features.map((feature, index) => (
            <div
              key={feature.title}
              className="stitched rounded-[2rem] p-7"
              style={{ backgroundColor: featureColours[index % featureColours.length] }}
            >
              <dt className="flex items-center gap-2 font-display text-xl">
                <Heart />
                {feature.title}
              </dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-muted">
                {feature.body} <Kaomoji text={feature.kaomoji} />
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
