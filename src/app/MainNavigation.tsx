import { NavLink } from "react-router";
import { IconButton } from "@/components/common/IconButton";
import { usePopover } from "@/components/common/usePopover";
import { useStrings } from "@/i18n";
import { LanguageChoice, LanguageMenu } from "./LanguageMenu";
import { ThemeChoice, ThemeMenu } from "./ThemeMenu";

const MAIN_LINKS = [
  { to: "/designs", label: "myDesigns" },
  { to: "/library", label: "library" },
  { to: "/settings", label: "settings" },
  { to: "/help", label: "help" },
] as const;

/** The site's main links: in a row where there is room, and behind a menu button on phones. */
export function MainNavigation() {
  const strings = useStrings();
  return (
    <>
      <nav aria-label={strings.nav.label} className="hidden items-center gap-x-5 md:flex">
        {MAIN_LINKS.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className="block py-2 whitespace-nowrap text-muted transition-colors hover:text-ink aria-[current=page]:text-ink"
          >
            {strings.nav[link.label]}
          </NavLink>
        ))}
        <ThemeMenu />
        <LanguageMenu />
      </nav>
      <NavigationMenu />
    </>
  );
}

function NavigationMenu() {
  const strings = useStrings();
  const { isOpen, setIsOpen, containerRef, panelId } = usePopover<HTMLElement>();
  return (
    <nav ref={containerRef} aria-label={strings.nav.label} className="relative md:hidden">
      <IconButton
        icon={isOpen ? "close" : "menu"}
        label={isOpen ? strings.nav.closeMenu : strings.nav.openMenu}
        expansion={{ isExpanded: isOpen, controls: panelId }}
        onClick={() => setIsOpen(!isOpen)}
      />
      <div
        id={panelId}
        hidden={!isOpen}
        className="absolute top-full right-0 z-30 mt-1 max-h-[calc(100dvh-5rem)] w-44 overflow-y-auto rounded-3xl border-2 border-line bg-canvas p-2 text-sm shadow-lg"
      >
        <ul>
          {MAIN_LINKS.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                className="flex h-11 items-center rounded-2xl px-4 hover:bg-stage aria-[current=page]:bg-stage"
                onClick={() => setIsOpen(false)}
              >
                {strings.nav[link.label]}
              </NavLink>
            </li>
          ))}
        </ul>
        <div className="mt-2 border-t-2 border-line px-1 pt-3 pb-1">
          <p className="mb-2 px-3" aria-hidden="true">
            {strings.nav.theme}
          </p>
          <ThemeChoice />
        </div>
        <div className="mt-2 border-t-2 border-line pt-3">
          <p className="mb-1 px-4" aria-hidden="true">
            {strings.nav.language}
          </p>
          <LanguageChoice />
        </div>
      </div>
    </nav>
  );
}
