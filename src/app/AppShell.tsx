import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from "react-router";
import { DESIGN_STEPS } from "@/config/navigation";
import { strings } from "@/i18n";

const MAIN_LINKS = [
  { to: "/designs", label: strings.nav.myDesigns },
  { to: "/library", label: strings.nav.library },
  { to: "/settings", label: strings.nav.settings },
  { to: "/help", label: strings.nav.help },
];

export function AppShell() {
  const { pathname } = useLocation();
  const isDesigning = DESIGN_STEPS.some((step) => step.path === pathname);

  return (
    <div className="mx-auto flex min-h-screen max-w-7xl flex-col px-4 sm:px-6">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-surface focus:p-3"
      >
        {strings.common.skipToContent}
      </a>
      <header className="flex flex-wrap items-center justify-between gap-x-6 border-b border-line py-3">
        <Link to="/" className="py-2 text-xl font-semibold text-accent-strong">
          {strings.common.brand}
        </Link>
        <nav aria-label={strings.nav.label} className="flex flex-wrap gap-x-5 text-sm">
          {MAIN_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className="py-2 text-muted hover:text-ink aria-[current=page]:text-accent-strong"
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </header>
      {isDesigning && <StepNavigation />}
      <main id="main" className="flex-1 py-8">
        <Outlet />
      </main>
      <ScrollRestoration />
    </div>
  );
}

function StepNavigation() {
  return (
    <nav aria-label={strings.nav.steps} className="overflow-x-auto border-b border-line">
      <ol className="flex min-w-max gap-6 text-sm">
        {DESIGN_STEPS.map((step, index) => (
          <li key={step.id}>
            <NavLink
              end
              to={step.path}
              className="flex gap-1.5 border-b-2 border-transparent py-3 text-muted hover:text-ink aria-[current=page]:border-accent aria-[current=page]:font-medium aria-[current=page]:text-accent-strong"
            >
              <span className="tabular-nums">{index + 1}</span>
              {strings.steps[step.id]}
            </NavLink>
          </li>
        ))}
      </ol>
    </nav>
  );
}
