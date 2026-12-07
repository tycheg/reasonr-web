// The settings of a UI build in "reasonr" of its package.json (RFC §22): the
// reasonr-ui command, its Vite configuration and its checks read them.
//
//   "reasonr": {
//     "default": "catalogs/antd",            the catalog of the apps without their own
//     "apps": { "Rider": "catalogs/theya" }, the apps with a catalog of their own
//     "types": "types"                       the generated interfaces (reasonr-ui types)
//   }
//
// A catalog is a design system's implementations: <Primitive>.tsx for the
// shared primitives and <Context>/<Primitive>.tsx for a bounded context's
// own.
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";

function settings(ui) {
  try {
    return JSON.parse(readFileSync(join(ui, "package.json"), "utf8")).reasonr ?? {};
  } catch {
    return {};
  }
}

/**
 * The apps with a catalog of their own in the UI build ui: "reasonr": {
 * "apps": { "<App>": "<directory>" } } of its package.json, the directories
 * absolute.
 */
export function appCatalogs(ui) {
  return Object.fromEntries(Object.entries(settings(ui).apps ?? {}).map(([app, dir]) => [app, resolve(ui, String(dir))]));
}

/** The catalog of the apps without their own: "default", primitives/ by default; absolute. */
export function defaultCatalog(ui) {
  return resolve(ui, String(settings(ui).default ?? "primitives"));
}

/** The directory of the generated interfaces: "types", types/ by default; absolute. */
export function typesDir(ui) {
  return resolve(ui, String(settings(ui).types ?? "types"));
}
