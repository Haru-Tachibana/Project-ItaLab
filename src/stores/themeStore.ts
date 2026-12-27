import { create } from "zustand";
import { DEFAULT_THEME_ID, themeRegistry } from "@/config/themes";
import type { Theme } from "@/domain/theme";
import { themePreference } from "@/services/preferences/themePreference";

interface ThemeStore {
  theme: Theme;
  pickTheme: (themeId: string) => void;
}

function storedTheme(): Theme {
  const themeId = themePreference.read();
  return themeRegistry.get(
    themeId !== null && themeRegistry.has(themeId) ? themeId : DEFAULT_THEME_ID,
  );
}

export const useThemeStore = create<ThemeStore>()((set) => ({
  theme: storedTheme(),
  pickTheme: (themeId) => {
    set({ theme: themeRegistry.get(themeId) });
    themePreference.keep(themeId);
  },
}));
