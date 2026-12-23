import { Link, NavLink, Outlet, ScrollRestoration, useLocation, type Location } from "react-router";
import { LoadingMark } from "@/components/common/LoadingMark";
import { SaveBar } from "@/components/project/SaveBar";
import { DESIGN_STEPS } from "@/config/navigation";
import { strings } from "@/i18n";
import { useProjectStore } from "@/stores/projectStore";
import { useSaveBeforeLeaving } from "@/stores/useSaveBeforeLeaving";

const MAIN_LINKS = [
  { to: "/designs", label: strings.nav.myDesigns },
  { to: "/library", label: strings.nav.library },
  { to: "/settings", label: strings.nav.settings },
  { to: "/help", label: strings.nav.help },
];

const LINK_STYLE =
  "block py-2 whitespace-nowrap text-muted transition-colors hover:text-ink aria-[current=page]:text-ink";

/** The first page of every visit shares one key, so its path is used to tell visits apart. */
function scrollKey({ key, pathname }: Location): string {
  return key === "default" ? pathname : key;
}

export function AppShell() {
  const { pathname } = useLocation();
  const isReady = useProjectStore((state) => state.isReady);
  useSaveBeforeLeaving();
  const isDesigning = DESIGN_STEPS.some((step) => step.path === pathname);

  return (
    <>
      <div className="lace" />
      <div className="mx-auto min-h-[calc(100dvh-16px)] max-w-[90rem] px-4 sm:px-8">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-canvas focus:p-3"
        >
          {strings.common.skipToContent}
        </a>
        <header className="flex flex-wrap items-center gap-x-6 py-3 text-[0.8125rem] lg:grid lg:grid-cols-[1fr_auto_1fr]">
          <div className="contents lg:flex lg:items-center lg:gap-6">
            <Link
              to="/"
              className="group mr-auto lg:mr-0 flex items-center gap-2 font-display text-2xl"
            >
              <img
                src="/logo.svg"
                alt=""
                className="size-11 transition-transform group-hover:-rotate-12"
              />
              {strings.common.brand}
            </Link>
            {isDesigning && <SaveBar />}
          </div>
          {isDesigning && <StepNavigation />}
          <nav
            aria-label={strings.nav.label}
            className="flex gap-x-4 sm:gap-x-6 lg:col-start-3 lg:justify-self-end"
          >
            {MAIN_LINKS.map((link) => (
              <NavLink key={link.to} to={link.to} className={LINK_STYLE}>
                {link.label}
              </NavLink>
            ))}
          </nav>
        </header>
        <main id="main" className="pt-2 pb-12 lg:pt-4">
          {isReady ? <Outlet /> : <LoadingMark />}
        </main>
        <ScrollRestoration getKey={scrollKey} />
      </div>
    </>
  );
}

/** Sits in the middle of the header on wide screens and on its own row below it otherwise. */
function StepNavigation() {
  return (
    <nav
      aria-label={strings.nav.steps}
      className="order-last -mx-4 w-[calc(100%+2rem)] overflow-x-auto px-4 lg:order-none lg:mx-0 lg:w-auto lg:px-0"
    >
      <ol className="flex min-w-max gap-1">
        {DESIGN_STEPS.map((step) => (
          <li key={step.id}>
            <NavLink
              end
              to={step.path}
              className={`${LINK_STYLE} relative px-3 after:absolute after:inset-x-3 after:bottom-0.5 after:h-1 after:rounded-full after:transition-colors hover:after:bg-stage-strong aria-[current=page]:after:bg-accent`}
            >
              {strings.steps[step.id]}
            </NavLink>
          </li>
        ))}
      </ol>
    </nav>
  );
}
