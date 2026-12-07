/** The implementation directories of the UI build ui: the default catalog and the apps' catalogs. */
export function implementationDirs(ui: string, primitives: string): string[];
/** The implementations without their tests (<Primitive>.test.tsx next to <Primitive>.tsx), relative to ui. */
export function untested(ui: string, primitives: string): string[];
/**
 * Writes the check modules of the UI build ui into out: one per
 * implementation directory; types is the directory of the generated
 * interfaces. The result is their paths; none without the interfaces
 * (types/index.ts).
 */
export function writeTypeChecks(ui: string, primitives: string, out: string, types: string): string[];
/** The tsconfig.json in out that checks the modules files in the UI build's configuration. */
export function writeCheckConfig(ui: string, out: string, files: string[], virtualTypes: string): string;
