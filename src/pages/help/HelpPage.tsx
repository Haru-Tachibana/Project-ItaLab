import { Link } from "react-router";
import { buttonStyles } from "@/components/common/buttonStyles";
import { ControlSection } from "@/components/common/ControlSection";
import { PageHeading } from "@/components/common/PageHeading";
import { useStrings } from "@/i18n";

export function HelpPage() {
  const strings = useStrings();
  const { help } = strings;
  return (
    <div className="max-w-2xl space-y-10">
      <PageHeading title={strings.nav.help} intro={help.intro} />
      {help.sections.map((section) => (
        <ControlSection key={section.title} title={section.title}>
          <div className="divide-y divide-line">
            {section.items.map((item) => (
              <details key={item.question} className="group">
                <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 rounded-xl py-2.5 [&::-webkit-details-marker]:hidden">
                  {item.question}
                  <span
                    aria-hidden="true"
                    className="text-xl leading-none text-accent-strong transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="pb-4 leading-relaxed text-muted">{item.answer}</p>
              </details>
            ))}
          </div>
        </ControlSection>
      ))}
      <ControlSection title={help.keysTitle}>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 text-sm">
          {help.keys.map(({ keys, action }) => (
            <div key={keys} className="contents">
              <dt>{keys}</dt>
              <dd className="text-muted">{action}</dd>
            </div>
          ))}
        </dl>
      </ControlSection>
      <Link to="/design" className={buttonStyles.primary}>
        {strings.landing.start}
      </Link>
    </div>
  );
}
