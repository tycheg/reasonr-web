import { createContext } from "react";

/** MenuMode is how the shell lays out the app's menu: a sidebar, or a tab bar on phones (plan 0033). */
export const MenuMode = createContext<"inline" | "horizontal">("inline");
