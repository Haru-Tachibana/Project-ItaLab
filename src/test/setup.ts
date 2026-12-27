import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";
import { showLanguage } from "@/i18n";

await showLanguage("zh-CN");

afterEach(cleanup);
