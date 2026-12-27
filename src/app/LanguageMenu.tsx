import { buttonStyles } from "@/components/common/buttonStyles";
import { ChoiceGroup } from "@/components/common/ChoiceGroup";
import { Icon } from "@/components/common/Icon";
import { usePopover } from "@/components/common/usePopover";
import { LANGUAGES, useLanguage, useStrings, type LanguageId } from "@/i18n";
import { chooseLanguage } from "@/stores/chooseLanguage";

/** Each language in its own words. Choosing one changes every text at once. */
export function LanguageChoice() {
  const strings = useStrings();
  const { id } = useLanguage();
  return (
    <ChoiceGroup<string>
      legend={strings.nav.language}
      look="list"
      choices={LANGUAGES.map((language) => ({
        value: language.id,
        label: language.name,
        languageTag: language.id,
      }))}
      value={id}
      onChange={(languageId) => void chooseLanguage(languageId as LanguageId)}
    />
  );
}

/** The button in the header that opens the choice of languages. */
export function LanguageMenu() {
  const strings = useStrings();
  const language = useLanguage();
  const { isOpen, setIsOpen, containerRef, panelId } = usePopover<HTMLDivElement>();
  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        className={`${buttonStyles.compact} gap-1.5`}
        aria-label={`${strings.nav.language}: ${language.name}`}
        title={strings.nav.language}
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen(!isOpen)}
      >
        <Icon name="globe" className="size-4" />
      </button>
      <div
        id={panelId}
        hidden={!isOpen}
        className="absolute top-full right-0 z-30 mt-2 w-36 rounded-3xl border-2 border-line bg-canvas p-2 shadow-lg"
      >
        <LanguageChoice />
      </div>
    </div>
  );
}
