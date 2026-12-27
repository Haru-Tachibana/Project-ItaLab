import type { ComponentType } from "react";
import { createBrowserRouter, RouterProvider } from "react-router";
import { LoadingMark } from "@/components/common/LoadingMark";
import { LandingPage } from "@/pages/landing/LandingPage";
import { NotFoundPage } from "@/pages/notFound/NotFoundPage";
import { AppShell } from "./AppShell";
import { ErrorPage } from "./ErrorPage";
import { LanguageProvider } from "./LanguageProvider";
import { ThemeProvider } from "./ThemeProvider";

type LoadPage = () => Promise<ComponentType>;

/** Each page is its own download, so the first visit fetches only what it shows. */
const PAGES: Record<string, LoadPage> = {
  "/design": async () => (await import("@/pages/catalogue/CataloguePage")).CataloguePage,
  "/design/configure": async () => (await import("@/pages/configure/ConfigurePage")).ConfigurePage,
  "/design/layout": async () => (await import("@/pages/layout/LayoutPage")).LayoutPage,
  "/design/merchandise": async () =>
    (await import("@/pages/merchandise/MerchandisePage")).MerchandisePage,
  "/design/editor": async () => (await import("@/pages/editor/EditorPage")).EditorPage,
  "/design/preview": async () => (await import("@/pages/preview/PreviewPage")).PreviewPage,
  "/design/export": async () => (await import("@/pages/export/ExportPage")).ExportPage,
  "/designs": async () => (await import("@/pages/designs/MyDesignsPage")).MyDesignsPage,
  "/designs/:id": async () => (await import("@/pages/designs/DesignDetailsPage")).DesignDetailsPage,
  "/library": async () => (await import("@/pages/library/LibraryPage")).LibraryPage,
  "/settings": async () => (await import("@/pages/settings/SettingsPage")).SettingsPage,
  "/help": async () => (await import("@/pages/help/HelpPage")).HelpPage,
};

const router = createBrowserRouter([
  {
    element: <AppShell />,
    errorElement: <ErrorPage />,
    HydrateFallback: LoadingMark,
    children: [
      { path: "/", element: <LandingPage /> },
      ...Object.entries(PAGES).map(([path, load]) => ({
        path,
        lazy: async () => ({ Component: await load() }),
      })),
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);

/** Fetches the other pages once the first is busy no longer, so that moving on is instant. */
export function preloadPages(): void {
  Promise.all(Object.values(PAGES).map((load) => load())).catch((error: unknown) => {
    // Each page is fetched again when it is opened.
    console.warn("Could not fetch pages in advance", error);
  });
}

export function App() {
  return (
    <LanguageProvider>
      <ThemeProvider>
        <RouterProvider router={router} />
      </ThemeProvider>
    </LanguageProvider>
  );
}
