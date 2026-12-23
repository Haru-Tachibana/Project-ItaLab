import { createBrowserRouter, RouterProvider } from "react-router";
import { strings } from "@/i18n";
import { CataloguePage } from "@/pages/catalogue/CataloguePage";
import { ConfigurePage } from "@/pages/configure/ConfigurePage";
import { DesignDetailsPage } from "@/pages/designs/DesignDetailsPage";
import { MyDesignsPage } from "@/pages/designs/MyDesignsPage";
import { EditorPage } from "@/pages/editor/EditorPage";
import { ExportPage } from "@/pages/export/ExportPage";
import { LandingPage } from "@/pages/landing/LandingPage";
import { LayoutPage } from "@/pages/layout/LayoutPage";
import { MerchandisePage } from "@/pages/merchandise/MerchandisePage";
import { NotFoundPage } from "@/pages/notFound/NotFoundPage";
import { PlaceholderPage } from "@/pages/placeholder/PlaceholderPage";
import { PreviewPage } from "@/pages/preview/PreviewPage";
import { AppShell } from "./AppShell";
import { ErrorPage } from "./ErrorPage";

const router = createBrowserRouter([
  {
    element: <AppShell />,
    errorElement: <ErrorPage />,
    children: [
      { path: "/", element: <LandingPage /> },
      { path: "/design", element: <CataloguePage /> },
      { path: "/design/configure", element: <ConfigurePage /> },
      { path: "/design/layout", element: <LayoutPage /> },
      {
        path: "/design/merchandise",
        element: <MerchandisePage />,
      },
      { path: "/design/editor", element: <EditorPage /> },
      { path: "/design/preview", element: <PreviewPage /> },
      { path: "/design/export", element: <ExportPage /> },
      { path: "/designs", element: <MyDesignsPage /> },
      { path: "/designs/:id", element: <DesignDetailsPage /> },
      { path: "/library", element: <PlaceholderPage title={strings.nav.library} /> },
      { path: "/settings", element: <PlaceholderPage title={strings.nav.settings} /> },
      { path: "/help", element: <PlaceholderPage title={strings.nav.help} /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);

export function App() {
  return <RouterProvider router={router} />;
}
