import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "@/app/App";
import { useProjectStore } from "@/stores/projectStore";
import "@chinese-fonts/hcqyt/dist/ChillRoundFRegular/result.css";
import "@fontsource/zcool-kuaile/index.css";
import "./index.css";

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Root element is missing from index.html");
}

void useProjectStore.getState().start();

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
