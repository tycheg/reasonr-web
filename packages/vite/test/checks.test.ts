// What reasonr-ui asks of the implementations: a test next to each, and the
// generated props of its primitive (the check modules tsc reads).
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { untested, writeCheckConfig, writeTypeChecks } from "../src/checks";

function build(types = true) {
  const ui = mkdtempSync(join(tmpdir(), "reasonr-checks-"));
  writeFileSync(join(ui, "package.json"), JSON.stringify({ reasonr: { apps: { Rider: "catalogs/rider" } } }));
  writeFileSync(join(ui, "tsconfig.json"), "{}");
  mkdirSync(join(ui, "primitives"));
  mkdirSync(join(ui, "catalogs", "rider"), { recursive: true });
  for (const f of ["Tag.tsx", "Tag.test.tsx", "helpers.tsx"]) writeFileSync(join(ui, "primitives", f), "");
  for (const f of ["RideMap.tsx", "Money.tsx", "Money.test.tsx", "shell.tsx"]) writeFileSync(join(ui, "catalogs", "rider", f), "");
  if (types) writeFileSync(join(ui, "primitives", "reasonr-ui.ts"), "");
  return ui;
}

describe("reasonr-ui checks", () => {
  it("names the implementations without tests, of the primitives and the catalogs", () => {
    const ui = build();
    expect(untested(ui, join(ui, "primitives"))).toEqual([join("catalogs", "rider", "RideMap.tsx")]);
  });

  it("a check module per directory: each implementation against its primitive's props", () => {
    const ui = build();
    const out = join(ui, "node_modules", ".reasonr-ui", "typecheck");
    const files = writeTypeChecks(ui, join(ui, "primitives"), out);
    expect(files).toHaveLength(2);
    const rider = readFileSync(files[1], "utf8");
    expect(rider).toContain(`import type { PrimitiveProps } from "../../../primitives/reasonr-ui";`);
    expect(rider).toContain(`import p1 from "../../../catalogs/rider/RideMap";`);
    expect(rider).toContain(`export const RideMap: Typed<typeof p1, "RideMap"> = p1;`);
    expect(rider).not.toContain("shell");
    const cfg = JSON.parse(readFileSync(writeCheckConfig(ui, out, files, join(ui, "virtual.d.ts")), "utf8"));
    expect(cfg).toEqual({ extends: "../../../tsconfig.json", files: ["../../../virtual.d.ts", "check0.ts", "check1.ts"], include: [] });
  });

  it("without the generated interfaces there is nothing to check against", () => {
    const ui = build(false);
    expect(writeTypeChecks(ui, join(ui, "primitives"), join(ui, "out"))).toEqual([]);
  });
});
