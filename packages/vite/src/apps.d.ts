/** The apps with a catalog of their own in the UI build ui: app → its catalog's absolute directory. */
export function appCatalogs(ui: string): Record<string, string>;
/** The catalog of the apps without their own: "default", primitives/ by default; absolute. */
export function defaultCatalog(ui: string): string;
/** The directory of the generated interfaces: "types", types/ by default; absolute. */
export function typesDir(ui: string): string;
