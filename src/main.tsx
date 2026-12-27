import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App, preloadPages } from "@/app/App";
import { startLanguage } from "@/stores/chooseLanguage";
import { useProjectStore } from "@/stores/projectStore";
import "@chinese-fonts/hcqyt/dist/ChillRoundFRegular/result.css";
import "@fontsource/zcool-kuaile/index.css";
import "./index.css";

const PRELOAD_DELAY_MS = 2000;

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Root element is missing from index.html");
}

void useProjectStore.getState().start();

void startLanguage().then(() =>
  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>,
  ),
);

setTimeout(preloadPages, PRELOAD_DELAY_MS);
