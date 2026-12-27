import { buttonStyles } from "@/components/common/buttonStyles";
import { SwatchChoiceGroup } from "@/components/common/SwatchChoiceGroup";
import { usePopover } from "@/components/common/usePopover";
import { themeRegistry } from "@/config/themes";
import { nameFor, useStrings } from "@/i18n";
import { useThemeStore } from "@/stores/themeStore";

/** One sample for each theme. Choosing one recolours the whole interface at once. */
export function ThemeChoice() {
  const strings = useStrings();
  const { theme, pickTheme } = useThemeStore();
  return (
    <SwatchChoiceGroup
      legend={strings.nav.theme}
      choices={themeRegistry.all.map(({ id, colours }) => ({
        value: id,
        label: nameFor(strings.names.themes, id),
        sample: (
          <span
            className="block size-full"
            style={{
              background: `linear-gradient(135deg, ${colours.stageStrong} 50%, ${colours.accent} 50%)`,
            }}
          />
        ),
      }))}
      value={theme.id}
      onChange={pickTheme}
    />
  );
}

/** The button in the header that opens the choice of themes. */
export function ThemeMenu() {
  const strings = useStrings();
  const { isOpen, setIsOpen, containerRef, panelId } = usePopover<HTMLDivElement>();
  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        className={`${buttonStyles.compact} gap-1.5`}
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="size-3.5 rounded-full bg-accent" />
        {strings.nav.theme}
      </button>
      <div
        id={panelId}
        hidden={!isOpen}
        className="absolute top-full right-0 z-30 mt-2 w-max rounded-3xl border-2 border-line bg-canvas p-4 shadow-lg"
      >
        <ThemeChoice />
      </div>
    </div>
  );
}
