# Plan 0033: progress

| Stage | State |
|---|---|
| W1 | Partly done 2026-11-30, see the list below |
| W2, W3 | Not started |

## W1

Done:

- **Theme.** A light and a dark theme, chosen by the user or the system and kept in the browser (`UiProvider`, `useTheme`).
- **Density.** Compact on wide screens, comfortable on phones. The tokens are Ant Design's, with CSS variables.
- **App shell.**
  - A sidebar on wide screens, and a header with a menu drawer on phones (below the `md` breakpoint).
  - The user menu switches the language and the theme.
  - Tables scroll horizontally on narrow screens.
- **Languages.** English by default and German, chosen by the user (`reasonr.lang`) or the browser. The app API is asked in that language (`Accept-Language`). The runtime's and the catalog's own texts are in both languages (`useT`).
- **Formats.** Values are formatted through `Intl` by the language (`formatValue`): money (a value with `amount` and `currency`), dates, timestamps, decimals, numbers and booleans.
- **PWA.** The built-in bundle has a web app manifest, an icon and a service worker that caches the shell and never caches data.

Not done:

- tenant themes from `engine.yaml` (`ui.themes`);
- a manifest per app (the manifest is the bundle's, with `start_url` `/ui/`);
- Web Push.

## Deviation

**The catalog stays on Ant Design.** The plan said plain React with CSS modules and no external library. The catalog is themed through Ant Design's tokens instead of being rewritten. Whether to rewrite it is the author's decision.
