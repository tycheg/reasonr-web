# Plan 0033: progress

| Stage | State |
|---|---|
| W1 | Partly done 2026-11-30, see the list below |
| W2 | Partly done 2026-11-30. Declared in the compiler's `std/ui.rr` and implemented in `packages/std-ui/src/more.tsx`, with unit tests in `packages/std-ui/test/more.test.tsx`:
- `StateBadge` and `Stepper` (plan 0031): the tone and the steps follow the enumeration's order; the taxi example shows an order's status with `StateBadge`;
- `Countdown` (plan 0031): ticks every second and turns overdue;
- `KpiTile` and `Chart(label, amount)` (plan 0032): a chart is bars sized by the largest row;
- `Timeline` (plan 0028): rows with their children, for an aggregate's history;
- `FileLink`, `Gallery` and `FileInput` (plan 0028): the runtime's `Api.upload` and `Api.download` carry the session, and `file` defaults to them;
- `PhoneInput`;
- `SuggestInput(suggest, key, label)` (plan 0026): suggestions from a query or an external system's query that the app API proxies.

A fix too: React keeps the props `key` and `ref`, so a primitive's parameter of that name never reached its implementation (EntityPicker's `key`). The runtime and the generated types pass them as `keyOf` and `refOf`.

A table shows a page's totals (`.totals(field)`) above its rows, in the enumeration's order with captions.

Done 2026-12-01 (`packages/std-ui/src/inputs.tsx`, tests in `test/geo.test.tsx`):
- totals are tabs that filter when the query has a filter of their enumeration (plan 0026);
- `Table(tone: field)` colors a row's left edge by an enumeration's value, as `StateBadge` tones it;
- `DateTime(zone: "Europe/Berlin")` shows a timestamp in a zone with the zone's name;
- `AudioPlayer` loads an audio file on the first play;
- `MoneyInput(currency: "EUR")` gives a decimal with the currency's decimals and sign;
- `WeekScheduleInput` edits rows with the fields day, from and to;
- `PermissionTree` edits a `set<Permission>` as a tree by context and type, with the model's groups first; the manifest carries the permissions;
- on a phone the menu is a tab bar at the bottom (`TabBar`), a dialog is a bottom sheet (`BottomSheet`), and messages are toasts at the top right on any screen (`Toast`). They are the shell's and the catalog's behavior, not primitives of their own |
| W3 | Partly done 2026-11-30. `Map(lat, lon, label)` in the compiler's `std/ui.rr`, on MapLibre GL (`packages/std-ui/src/map.tsx`): a marker per row with a position, a caption in a popup, the bounds fitted to the rows, `live` and `open`. The tiles come from the manifest's `map` (`ingress[].ui.map: {tiles, attribution}` in `engine.yaml`), OpenStreetMap's by default. MapLibre loads lazily, only on a screen with a map, so the main bundle stays as it was. Unit tests replace MapLibre, since jsdom has no WebGL. Done 2026-12-01 (`packages/std-ui/src/geo.tsx`, lazy like `Map`): `Map(cluster: true)` groups nearby markers by screen cells and zooms in on a click; `RouteMap(lats, lons)` draws a row's route as a line, `ZoneMap(lats, lons)` its polygon, and `CellMap(cell, amount)` H3 cells shaded by an amount, with `h3-js` for the cells' boundaries; `PolygonEditor` draws a polygon by clicks and dragged points into a value with the fields lats and lons. Not done: a map in the taxi example, whose drivers have no position |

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

## Decision

**The catalog stays on Ant Design.** The plan said plain React with CSS modules and no external library. The author decided on 2026-11-30 to keep the catalog on Ant Design, themed through its tokens.
