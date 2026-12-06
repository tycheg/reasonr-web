// The apps of a UI build with a catalog of their own (RFC §22): the
// reasonr-ui command, its Vite configuration and its checks read them.
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";

/**
 * The apps with a catalog of their own in the UI build ui: "reasonr": {
 * "apps": { "<App>": "<directory>" } } of its package.json, the directories
 * absolute.
 */
export function appCatalogs(ui) {
  let pkg;
  try {
    pkg = JSON.parse(readFileSync(join(ui, "package.json"), "utf8"));
  } catch {
    return {};
  }
  return Object.fromEntries(Object.entries(pkg.reasonr?.apps ?? {}).map(([app, dir]) => [app, resolve(ui, String(dir))]));
}
