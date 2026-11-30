// The theme (plan 0033, §1): Ant Design's tokens over a light or a dark
// scheme, chosen by the user or the system, a compact density on wide
// screens and a comfortable one on phones, the catalog's language.
import { ConfigProvider, Grid, theme as antTheme } from "antd";
import deDE from "antd/locale/de_DE";
import enUS from "antd/locale/en_US";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useLang } from "@tycheg/reasonr-runtime";

export type Mode = "light" | "dark" | "system";

const storeKey = "reasonr.theme";

function savedMode(): Mode {
  try {
    const m = localStorage.getItem(storeKey);
    if (m === "light" || m === "dark" || m === "system") return m;
  } catch {
    // storage is unavailable
  }
  return "system";
}

function systemDark(): boolean {
  return typeof matchMedia === "function" && matchMedia("(prefers-color-scheme: dark)").matches;
}

export interface ThemeState {
  mode: Mode;
  dark: boolean;
  setMode(m: Mode): void;
}

const ThemeContext = createContext<ThemeState>({ mode: "system", dark: false, setMode: () => {} });

/** useTheme is the theme mode, whether it is dark now, and its setter. */
export function useTheme(): ThemeState {
  return useContext(ThemeContext);
}

/** Brand colors: the primary color of the tokens; a tenant may override it. */
export interface Brand {
  primary?: string;
}

/** UiProvider applies the theme, the density and the language to the catalog. */
export function UiProvider({ brand, children }: { brand?: Brand; children: ReactNode }) {
  const [mode, setModeState] = useState<Mode>(savedMode);
  const [sysDark, setSysDark] = useState(systemDark);
  const screens = Grid.useBreakpoint();
  const { lang } = useLang();
  useEffect(() => {
    if (typeof matchMedia !== "function") return;
    const q = matchMedia("(prefers-color-scheme: dark)");
    const on = () => setSysDark(q.matches);
    q.addEventListener?.("change", on);
    return () => q.removeEventListener?.("change", on);
  }, []);
  const dark = mode === "dark" || (mode === "system" && sysDark);
  const state = useMemo<ThemeState>(() => ({
    mode, dark, setMode: (m) => {
      try {
        localStorage.setItem(storeKey, m);
      } catch {
        // storage is unavailable
      }
      setModeState(m);
    },
  }), [mode, dark]);
  const algorithm = [dark ? antTheme.darkAlgorithm : antTheme.defaultAlgorithm];
  if (screens.lg) algorithm.push(antTheme.compactAlgorithm);
  return (
    <ThemeContext.Provider value={state}>
      <ConfigProvider
        locale={lang === "de" ? deDE : enUS}
        theme={{ algorithm, cssVar: {}, token: { colorPrimary: brand?.primary ?? "#2f6fed", borderRadius: 8, fontFamily: "Inter, system-ui, -apple-system, Segoe UI, Roboto, sans-serif" } }}
      >
        {children}
      </ConfigProvider>
    </ThemeContext.Provider>
  );
}
