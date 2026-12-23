import {
  Link,
  NavLink,
  Outlet,
  ScrollRestoration,
  useLocation,
  useNavigation,
  type Location,
} from "react-router";
import { LoadingMark } from "@/components/common/LoadingMark";
import { SaveBar } from "@/components/project/SaveBar";
import { DESIGN_STEPS } from "@/config/navigation";
import { strings } from "@/i18n";
import { useProjectStore } from "@/stores/projectStore";
import { useSaveBeforeLeaving } from "@/stores/useSaveBeforeLeaving";
import { MainNavigation } from "./MainNavigation";

/** The first page of every visit shares one key, so its path is used to tell visits apart. */
function scrollKey({ key, pathname }: Location): string {
  return key === "default" ? pathname : key;
}

export function AppShell() {
  const { pathname } = useLocation();
  const isReady = useProjectStore((state) => state.isReady);
  /** True while the next page is still downloading. */
  const isOpeningPage = useNavigation().state === "loading";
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
        <header className="flex flex-wrap items-center gap-x-2 py-2 sm:gap-x-4 lg:py-3 text-[0.8125rem] lg:grid lg:grid-cols-[1fr_auto_1fr]">
          <div className="contents lg:flex lg:items-center lg:gap-6">
            <Link
              to="/"
              className={`group flex items-center gap-2 font-display text-2xl lg:mr-0 ${isDesigning ? "" : "mr-auto"}`}
            >
              <img
                src="/logo.svg"
                alt=""
                className="size-11 transition-transform group-hover:-rotate-12"
              />
              {/* On phones the save status needs this space, so the logo stands alone. */}
              <span className={isDesigning ? "sr-only sm:not-sr-only" : ""}>
                {strings.common.brand}
              </span>
            </Link>
            {isDesigning && <SaveBar />}
          </div>
          <div className="lg:col-start-3 lg:justify-self-end">
            <MainNavigation />
          </div>
          {isDesigning && <StepNavigation />}
        </header>
        <main
          id="main"
          aria-busy={isOpeningPage}
          className="pt-2 pb-12 transition-opacity delay-150 aria-busy:opacity-50 lg:pt-4"
        >
          {isReady ? <Outlet /> : <LoadingMark />}
        </main>
        <ScrollRestoration getKey={scrollKey} />
      </div>
    </>
  );
}

/** Sits in the middle of the header on wide screens. Elsewhere it fills a row of its own. */
function StepNavigation() {
  return (
    <nav aria-label={strings.nav.steps} className="w-full lg:col-start-2 lg:row-start-1 lg:w-auto">
      <ol className="grid grid-cols-7 lg:flex lg:gap-1">
        {DESIGN_STEPS.map((step) => (
          <li key={step.id}>
            <NavLink
              end
              to={step.path}
              className="group flex h-11 items-center justify-center whitespace-nowrap text-muted transition-colors hover:text-ink aria-[current=page]:text-ink lg:px-3"
            >
              <span className="relative py-1.5 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-1 after:rounded-full after:transition-colors group-hover:after:bg-stage-strong group-aria-[current=page]:after:bg-accent">
                {strings.steps[step.id]}
              </span>
            </NavLink>
          </li>
        ))}
      </ol>
    </nav>
  );
}
