// What reasonr-ui asks of the implementations: a test next to each, and the
// generated props of its primitive (the check modules tsc reads).
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { defaultCatalog, typesDir } from "../src/apps";
import { untested, writeCheckConfig, writeTypeChecks } from "../src/checks";
import { implementations } from "../src/index";

// A UI build with two catalogs: antd by default, theya for Rider, which
// holds Booking's own RideMap in its folder.
function build(types = true) {
  const ui = mkdtempSync(join(tmpdir(), "reasonr-checks-"));
  writeFileSync(join(ui, "package.json"), JSON.stringify({ reasonr: { default: "catalogs/antd", apps: { Rider: "catalogs/theya" } } }));
  writeFileSync(join(ui, "tsconfig.json"), "{}");
  mkdirSync(join(ui, "catalogs", "antd"), { recursive: true });
  mkdirSync(join(ui, "catalogs", "theya", "Booking"), { recursive: true });
  for (const f of ["Tag.tsx", "Tag.test.tsx", "helpers.tsx"]) writeFileSync(join(ui, "catalogs", "antd", f), "");
  for (const f of ["Money.tsx", "Money.test.tsx", "shell.tsx", "Booking/RideMap.tsx", "Booking/mapview.tsx"]) writeFileSync(join(ui, "catalogs", "theya", f), "");
  if (types) {
    mkdirSync(join(ui, "types"));
    writeFileSync(join(ui, "types", "index.ts"), "");
  }
  return ui;
}

describe("reasonr-ui checks", () => {
  it("the settings: the default catalog and the generated interfaces", () => {
    const ui = build();
    expect(defaultCatalog(ui)).toBe(join(ui, "catalogs", "antd"));
    expect(typesDir(ui)).toBe(join(ui, "types"));
  });

  it("a bounded context's own implementations are in its folder, by full name", () => {
    const ui = build();
    expect(implementations(join(ui, "catalogs", "theya"))).toEqual(["Booking.RideMap", "Money"]);
  });

  it("names the implementations without tests, of every catalog", () => {
    const ui = build();
    expect(untested(ui, defaultCatalog(ui))).toEqual([join("catalogs", "theya", "Booking", "RideMap.tsx")]);
  });

  it("a check module per catalog: each implementation against its primitive's props", () => {
    const ui = build();
    const out = join(ui, "node_modules", ".reasonr-ui", "typecheck");
    const files = writeTypeChecks(ui, defaultCatalog(ui), out, typesDir(ui));
    expect(files).toHaveLength(2);
    const theya = readFileSync(files[1], "utf8");
    expect(theya).toContain(`import type { PrimitiveProps } from "../../../types/index";`);
    expect(theya).toContain(`import p0 from "../../../catalogs/theya/Booking/RideMap";`);
    expect(theya).toContain(`Typed<typeof p0, "Booking.RideMap", "catalogs/theya/Booking/RideMap.tsx takes untyped props: give it Booking.RideMapProps of types"> = p0;`);
    expect(theya).not.toContain("shell");
    expect(theya).not.toContain("mapview");
    const cfg = JSON.parse(readFileSync(writeCheckConfig(ui, out, files, join(ui, "virtual.d.ts")), "utf8"));
    expect(cfg).toEqual({ extends: "../../../tsconfig.json", files: ["../../../virtual.d.ts", "check0.ts", "check1.ts"], include: [] });
  });

  it("without the generated interfaces there is nothing to check against", () => {
    const ui = build(false);
    expect(writeTypeChecks(ui, defaultCatalog(ui), join(ui, "out"), typesDir(ui))).toEqual([]);
  });
});
