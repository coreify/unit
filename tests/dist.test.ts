import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import * as source from "../src";

const PACKAGE_NAME: string = "@coreify/unit";
const require = createRequire(import.meta.url);

describe("built package", () => {
  it("exports the same names from import and require", async () => {
    const names = Object.keys(source).sort();
    const esm = (await import(PACKAGE_NAME)) as Record<string, unknown>;
    const cjs = require(PACKAGE_NAME) as Record<string, unknown>;

    expect(Object.keys(esm).sort()).toEqual(names);
    expect(Object.keys(cjs).sort()).toEqual(names);
  });

  it("loads in Safari 14, which has no regex lookbehind or Array.at", () => {
    for (const file of ["index.js", "index.cjs"]) {
      const code = readFileSync(
        new URL(`../dist/${file}`, import.meta.url),
        "utf8"
      );
      expect(code).not.toMatch(/\(\?<[!=]/);
      expect(code).not.toMatch(/\.at\(|hasOwn\(|structuredClone/);
    }
  });

  it("keeps error classes usable after minification", () => {
    const unit = require(PACKAGE_NAME) as typeof source;

    expect(() => unit.convert(1, "kg", "banana")).toThrow(
      unit.UnknownUnitError
    );
    expect(new unit.InvalidMeasurementError("x").name).toBe(
      "InvalidMeasurementError"
    );
  });
});
