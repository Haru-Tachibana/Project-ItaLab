import { Link } from "react-router";
import { BagPreview } from "@/components/bag/BagPreview";
import { buttonStyles } from "@/components/common/buttonStyles";
import { bagRegistry, DEFAULT_BAG_ID } from "@/config/bags";
import { strings } from "@/i18n";
import { buildDefaultSceneModel } from "@/stores/sceneModel";

const heroModel = buildDefaultSceneModel(DEFAULT_BAG_ID);

export function LandingPage() {
  return (
    <div className="space-y-16">
      <title>{strings.common.brand}</title>
      <section className="grid items-center gap-8 md:grid-cols-2">
        <div>
          <h1 className="text-3xl leading-snug font-semibold lg:text-4xl lg:leading-snug">
            {strings.landing.title}
          </h1>
          <p className="mt-4 max-w-prose leading-relaxed text-pretty text-muted">
            {strings.landing.intro}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/design" className={buttonStyles.primary}>
              {strings.nav.startDesigning}
            </Link>
            <Link to="/designs" className={buttonStyles.secondary}>
              {strings.nav.myDesigns}
            </Link>
          </div>
        </div>
        <BagPreview
          model={heroModel}
          label={bagRegistry.get(DEFAULT_BAG_ID).name}
          className="h-96 md:h-[32rem]"
        />
      </section>
      <section>
        <h2 className="text-xl font-semibold">{strings.landing.featuresTitle}</h2>
        <dl className="mt-6 grid gap-x-10 gap-y-6 sm:grid-cols-2">
          {strings.landing.features.map((feature) => (
            <div key={feature.title} className="border-t border-line pt-4">
              <dt className="font-medium">{feature.title}</dt>
              <dd className="mt-1 text-muted">{feature.body}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
