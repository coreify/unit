import { afterEach, describe, expect, it, vi } from "vitest";
import {
  InvalidMeasurementError,
  UnitError,
  UnknownUnitError,
  bestUnit,
  convert,
  convertDetailed,
  countDecimalPlaces,
  createMeasurementSchema,
  formatMeasurement,
  getUnit,
  isKnownUnit,
  listUnits,
  normalizeMixedMeasurement,
  parseMeasurement,
  parseMixedMeasurement,
  resolveUnit,
  suggestUnit
} from "../src";

describe("mixed measurements", () => {
  it("keeps no state between calls after a failure", () => {
    for (const bad of ["5 ft nope 7 in", "5 ft 7 kg", "5 ft 32 F"]) {
      expect(() => parseMixedMeasurement(bad)).toThrow(InvalidMeasurementError);
      expect(parseMixedMeasurement("5 ft 7 in").terms).toHaveLength(2);
    }
  });

  it("applies a leading minus to the whole measurement", () => {
    expect(normalizeMixedMeasurement("-5 ft 7 in", "in")).toBe(-67);
    expect(normalizeMixedMeasurement("5 ft -7 in", "in")).toBe(53);
  });

  it("accepts compact, comma separated and grouped input", () => {
    expect(normalizeMixedMeasurement("2m30cm", "cm")).toBe(230);
    expect(normalizeMixedMeasurement("1 kg, 250 g", "g")).toBe(1250);
    expect(normalizeMixedMeasurement("1,200 m 50 cm", "m")).toBe(1200.5);
  });

  it("rejects leftovers", () => {
    for (const bad of ["", "5", "ft", "5 ft,", "5 ft 7", "5 ft + ", "x 5 ft"]) {
      expect(() => parseMixedMeasurement(bad)).toThrow(InvalidMeasurementError);
    }
  });
});

describe("decimal places", () => {
  it("counts the places an exponent adds or removes", () => {
    expect(countDecimalPlaces("1.5e-3")).toBe(4);
    expect(countDecimalPlaces("1e-10")).toBe(10);
    expect(countDecimalPlaces("1.50e1")).toBe(1);
    expect(countDecimalPlaces("1e3")).toBe(0);
    expect(countDecimalPlaces("১২.৫০")).toBe(2);
  });

  it("cannot be bypassed with scientific notation", () => {
    expect(() => parseMeasurement("1e-10 kg", { maxDecimalPlaces: 2 })).toThrow(
      "Too many decimal places"
    );
  });
});

describe("rounding", () => {
  it("rounds decimals the way they are written", () => {
    expect(convert(1.005, "m", "m", { precision: 2 })).toBe(1.01);
    expect(convert(8.345, "kg", "kg", { precision: 2 })).toBe(8.35);
    expect(convert(1.5e-7, "m", "m", { precision: 7 })).toBe(2e-7);
  });

  it("treats positive and negative halves alike", () => {
    expect(convert(2.5, "m", "m", { precision: 0 })).toBe(3);
    expect(convert(-2.5, "m", "m", { precision: 0 })).toBe(-3);
  });

  it("does not let float noise change floor and ceil", () => {
    const floor = { precision: 0, roundingMode: "floor" } as const;
    const ceil = { precision: 2, roundingMode: "ceil" } as const;

    for (let millimeters = 1; millimeters <= 5000; millimeters += 1) {
      const meters = millimeters / 1000;
      expect(convert(meters, "m", "mm", floor)).toBe(millimeters);
      expect(convert(meters, "m", "mm", ceil)).toBe(millimeters);
    }
  });

  it("never returns negative zero", () => {
    for (const roundingMode of ["half-up", "ceil", "trunc"] as const) {
      const value = convert(-0.001, "m", "m", { precision: 0, roundingMode });
      expect(Object.is(value, 0)).toBe(true);
    }
  });

  it("keeps large values at any precision", () => {
    expect(convert(1e300, "m", "m", { precision: 100 })).toBe(1e300);
    expect(convert(9007199254740991, "m", "m", { precision: 2 })).toBe(
      9007199254740991
    );
  });

  it("rejects unknown rounding modes", () => {
    for (const roundingMode of ["up", "constructor", "toString"]) {
      expect(() =>
        convert(1.5, "m", "m", { precision: 0, roundingMode } as never)
      ).toThrow("Rounding mode must be one of");
    }
  });
});

describe("conversion", () => {
  it("throws instead of returning Infinity", () => {
    expect(() => convert(1e308, "km", "mm")).toThrow("too large");
    expect(() => normalizeMixedMeasurement("1e308 m 1e308 m", "m")).toThrow(
      "too large"
    );
  });

  it("returns clean numbers without a precision", () => {
    expect(convert(12, "in", "ft")).toBe(1);
    expect(convert(2.3, "m", "cm")).toBe(230);
    expect(convert(9007199254740991, "b", "b")).toBe(9007199254740991);

    for (let tenths = 1; tenths <= 2000; tenths += 1) {
      const value = tenths / 10;
      expect(convert(value, "m", "cm")).toBe(tenths * 10);
      expect(convert(convert(value, "ft", "in"), "in", "ft")).toBe(value);
    }
  });

  it("converts everyday temperatures exactly", () => {
    expect(convert(98.6, "f", "c")).toBe(37);
    expect(convert(37, "c", "f")).toBe(98.6);
  });

  it("returns every unit unchanged after a round trip", () => {
    for (const from of listUnits()) {
      for (const to of listUnits()) {
        if (from.category !== to.category) continue;
        const there = convert(12.5, from.id, to.id);
        expect(convert(there, to.id, from.id)).toBeCloseTo(12.5, 8);
      }
    }
  });

  it("uses the exact size of regional units", () => {
    expect(convert(1, "katha", "sq_ft")).toBe(720);
    expect(convert(1, "bigha", "sq_ft")).toBe(14400);
    expect(convert(1, "bigha", "katha")).toBe(20);
    expect(convert(1, "mon", "seer")).toBe(40);
  });

  it("warns about both regional units", () => {
    const messages = convertDetailed(1, "bigha", "katha").warnings.map(
      (warning) => warning.message.split(" ")[0]
    );
    expect(messages).toEqual(["bigha", "katha"]);
    expect(convertDetailed(1, "mon", "mon").warnings).toHaveLength(1);
  });

  it("warns below absolute zero", () => {
    expect(convertDetailed(-300, "c", "k").warnings[0]?.code).toBe(
      "below-absolute-zero"
    );
    expect(convertDetailed(0, "k", "c").warnings).toEqual([]);
  });
});

describe("unit names", () => {
  it("never shares a name between two units", () => {
    for (const unit of listUnits()) {
      const names = [
        unit.id,
        unit.symbol,
        unit.label,
        unit.labelBn,
        unit.symbolBn,
        ...unit.aliases,
        ...(unit.aliasesBn ?? [])
      ];
      for (const name of names) expect(resolveUnit(name!)).toBe(unit.id);
    }
  });

  it("reads back every measurement it formats", () => {
    for (const { id } of listUnits()) {
      for (const options of [
        {},
        { unitDisplay: "label" },
        { unitDisplay: "id" },
        { locale: "bn-BD" },
        { locale: "bn-BD", localizeUnits: true },
        { locale: "bn-BD", localizeUnits: true, unitDisplay: "label" }
      ] as const) {
        const text = formatMeasurement(1234567.5, id, options);
        expect(parseMeasurement(text)).toMatchObject({
          value: 1234567.5,
          unit: id
        });
      }
    }
  });

  it("accepts common spellings", () => {
    expect(resolveUnit("sq ft")).toBe("sq_ft");
    expect(resolveUnit("m³")).toBe("cu_m");
    expect(resolveUnit("°C")).toBe("c");
    expect(resolveUnit("KG ")).toBe("kg");
  });

  it("accepts both Unicode forms of Bangla names", () => {
    for (const form of ["NFC", "NFD"] as const) {
      expect(resolveUnit("কোয়ার্ট".normalize(form))).toBe("qt");
    }
    expect(resolveUnit("কো\u09dfার্ট")).toBe("qt");
  });

  it("handles values that are not text", () => {
    for (const value of [undefined, null, 5, {}] as never[]) {
      expect(isKnownUnit(value)).toBe(false);
      expect(() => resolveUnit(value)).toThrow(UnknownUnitError);
      expect(() => parseMeasurement(value)).toThrow(InvalidMeasurementError);
      expect(() => parseMixedMeasurement(value)).toThrow(
        InvalidMeasurementError
      );
      expect(suggestUnit(value)).toEqual([]);
    }
  });

  it("cannot be changed through returned metadata", () => {
    expect(() => (getUnit("kg").aliases as string[]).push("m")).toThrow(
      TypeError
    );
    expect(() => (getUnit("kg").aliasesBn as string[]).pop()).toThrow(
      TypeError
    );
  });
});

describe("formatting", () => {
  afterEach(() => vi.restoreAllMocks());

  it("changes only the number to Bangla digits", () => {
    expect(formatMeasurement(12, "sq_m", { locale: "bn-BD" })).toBe("১২ m2");
  });

  it("follows the rounding mode", () => {
    expect(
      formatMeasurement(3.281, "ft", { precision: 2, roundingMode: "ceil" })
    ).toBe("3.29 ft");
  });

  it("does not show a small value as zero", () => {
    expect(formatMeasurement(0.0001, "kg")).toBe("0.0001 kg");
    expect(formatMeasurement(0, "kg")).toBe("0 kg");
    expect(formatMeasurement(0.0001, "kg", { precision: 2 })).toBe("0 kg");
  });

  it("reports bad options as a unit error", () => {
    expect(() =>
      formatMeasurement(1, "kg", { locale: "not_a_locale" })
    ).toThrow(UnitError);
    expect(() =>
      formatMeasurement(1, "kg", {
        minimumFractionDigits: 4,
        maximumFractionDigits: 1
      })
    ).toThrow(UnitError);
  });

  it("keeps the formatter cache bounded", () => {
    const Original = Intl.NumberFormat;
    const create = vi.spyOn(Intl, "NumberFormat").mockImplementation(function (
      ...args: ConstructorParameters<typeof Original>
    ) {
      return new Original(...args);
    } as never);
    const fill = () => {
      for (let index = 0; index < 60; index += 1) {
        formatMeasurement(1, "kg", { locale: `en-x-cache${index}` });
      }
    };

    fill();
    fill();
    expect(create).toHaveBeenCalledTimes(120);
  });
});

describe("best unit", () => {
  it("never jumps to a larger unit for small values", () => {
    expect(bestUnit(0.5, "mg").formatted).toBe("0.5 mg");
    expect(bestUnit(0.0001, "mm")).toMatchObject({ unit: "mm" });
  });

  it("stays readable in gaps between units", () => {
    expect(bestUnit(5000, "sq_m").formatted).toBe("5,000 m2");
    expect(bestUnit(0.15, "m").formatted).toBe("15 cm");
    expect(bestUnit(7_200_000, "ms").formatted).toBe("2 h");
    expect(bestUnit(5_000_000, "km").unit).toBe("km");
  });

  it("ignores the order of candidates", () => {
    for (const candidates of [
      ["ft", "mi"],
      ["mi", "ft"]
    ]) {
      expect(bestUnit(5280, "ft", { candidates }).unit).toBe("mi");
    }
  });

  it("handles zero, negatives and temperature", () => {
    expect(bestUnit(0, "kg").formatted).toBe("0 kg");
    expect(bestUnit(0, "kg", { candidates: ["g", "lb"] }).unit).toBe("g");
    expect(bestUnit(-1532, "m").formatted).toBe("-1.532 km");
    expect(bestUnit(21.456, "c", { precision: 1 }).value).toBe(21.5);
  });
});

describe("schema", () => {
  it("compares the range in one unit when asked", () => {
    const schema = createMeasurementSchema({
      category: "mass",
      min: 1,
      max: 100,
      rangeUnit: "kg"
    });

    expect(schema.validate("99 tonne").issues[0]?.message).toBe(
      "Value must be at most 100 kg. Received 99 tonne."
    );
    expect(schema.validate("500 g").success).toBe(false);
    expect(schema.validate("5000 g").success).toBe(true);
  });

  it("lets optional fields stay empty", () => {
    const optional = createMeasurementSchema({ required: false });
    expect(optional.validate("  ")).toEqual({ success: true, issues: [] });
    expect(createMeasurementSchema({}).validate("").success).toBe(false);
  });

  it("does not leak internal errors for missing input", () => {
    const { issues } = createMeasurementSchema({}).validate(undefined as never);
    expect(issues[0]?.message).toContain("Measurement must be text");
  });

  it("reports wrong rules when the schema is created", () => {
    for (const options of [
      { allowedUnits: ["kgg"] },
      { min: 5, max: 1 },
      { min: Number.NaN },
      { maxDecimalPlaces: -1 },
      { rangeUnit: "m", category: "mass" },
      { rangeUnit: "m", allowedUnits: ["kg"] }
    ] as const) {
      expect(() => createMeasurementSchema(options)).toThrow(UnitError);
    }
  });

  it("is not changed by later edits to its options", () => {
    const allowedUnits = ["kg"];
    const schema = createMeasurementSchema({ allowedUnits });
    allowedUnits.push("lb");
    expect(schema.validate("5 lb").success).toBe(false);
  });

  it("follows edits to a list passed to parseMeasurement", () => {
    const allowedUnits = ["kg"];
    parseMeasurement("5 kg", { allowedUnits });
    allowedUnits.push("lb");
    expect(parseMeasurement("5 lb", { allowedUnits }).unit).toBe("lb");
  });
});

describe("hostile input", () => {
  it("answers long input quickly", () => {
    const size = 200_000;
    const inputs = [
      `1 a${" ".repeat(size)}\n1`,
      `1 ${"a ".repeat(size)}+`,
      "1".repeat(size),
      `1${",11".repeat(size)}`,
      `1 ft ${"1 ft ".repeat(size / 10)}x`
    ];
    const start = performance.now();

    for (const input of inputs) {
      expect(() => parseMeasurement(input)).toThrow(UnitError);
      expect(() => parseMixedMeasurement(input)).toThrow(UnitError);
      expect(suggestUnit(input)).toEqual([]);
    }

    expect(performance.now() - start).toBeLessThan(1500);
  });

  it("keeps error messages short", () => {
    const long = "x".repeat(10_000);

    for (const run of [
      () => parseMeasurement(long),
      () => parseMeasurement(`5 ${long}`),
      () => parseMixedMeasurement(long),
      () => convert(1, long, "kg")
    ]) {
      expect(run).toThrow(UnitError);
      try {
        run();
      } catch (error) {
        expect((error as Error).message.length).toBeLessThan(250);
      }
    }
  });

  it("limits suggestions safely", () => {
    expect(suggestUnit("kilogrm", 1)).toHaveLength(1);
    expect(suggestUnit("kilogrm", -1)).toEqual([]);
  });
});
