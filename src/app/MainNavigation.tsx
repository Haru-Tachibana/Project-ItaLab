import { useEffect, useId, useRef, useState } from "react";
import { NavLink } from "react-router";
import { IconButton } from "@/components/common/IconButton";
import { strings } from "@/i18n";

const MAIN_LINKS = [
  { to: "/designs", label: strings.nav.myDesigns },
  { to: "/library", label: strings.nav.library },
  { to: "/settings", label: strings.nav.settings },
  { to: "/help", label: strings.nav.help },
];

/** The site's main links: in a row where there is room, and behind a menu button on phones. */
export function MainNavigation() {
  return (
    <>
      <nav aria-label={strings.nav.label} className="hidden gap-x-6 md:flex">
        {MAIN_LINKS.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className="block py-2 whitespace-nowrap text-muted transition-colors hover:text-ink aria-[current=page]:text-ink"
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
      <NavigationMenu />
    </>
  );
}

function NavigationMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const closeFromOutside = (event: Event) => {
      if (event.target instanceof Node && !containerRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    };
    const closeWithEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        containerRef.current?.querySelector("button")?.focus();
      }
    };
    document.addEventListener("pointerdown", closeFromOutside);
    document.addEventListener("focusin", closeFromOutside);
    document.addEventListener("keydown", closeWithEscape);
    return () => {
      document.removeEventListener("pointerdown", closeFromOutside);
      document.removeEventListener("focusin", closeFromOutside);
      document.removeEventListener("keydown", closeWithEscape);
    };
  }, [isOpen]);

  return (
    <nav ref={containerRef} aria-label={strings.nav.label} className="relative md:hidden">
      <IconButton
        icon={isOpen ? "close" : "menu"}
        label={isOpen ? strings.nav.closeMenu : strings.nav.openMenu}
        expansion={{ isExpanded: isOpen, controls: menuId }}
        onClick={() => setIsOpen(!isOpen)}
      />
      <ul
        id={menuId}
        hidden={!isOpen}
        className="absolute top-full right-0 z-30 mt-1 w-44 rounded-3xl border-2 border-line bg-canvas p-2 text-sm shadow-lg"
      >
        {MAIN_LINKS.map((link) => (
          <li key={link.to}>
            <NavLink
              to={link.to}
              className="flex h-11 items-center rounded-2xl px-4 hover:bg-stage aria-[current=page]:bg-stage"
              onClick={() => setIsOpen(false)}
            >
              {link.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
