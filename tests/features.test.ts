import { describe, expect, it } from "vitest";
import {
  UnitError,
  addMeasurements,
  compareMeasurements,
  convert,
  convertAll,
  convertDetailed,
  divideMeasurements,
  findMeasurements,
  formatMeasurement,
  formatMixed,
  formatRange,
  isInRange,
  listCategories,
  listUnits,
  listUnitsByCategory,
  multiplyMeasurements,
  normalizeMixedMeasurement,
  parseMeasurement,
  parseRange,
  scaleMeasurement,
  searchUnits,
  splitMeasurement,
  subtractMeasurements,
  toMeasurement
} from "../src";

const ids = (units: { id: string }[]) => units.map((unit) => unit.id);

describe("units", () => {
  it("covers thirteen categories", () => {
    expect(listCategories()).toHaveLength(13);
    expect(listUnits()).toHaveLength(122);
  });

  it.each([
    [1, "nmi", "m", 1852],
    [1, "hath", "in", 18],
    [80, "tola", "seer", 1],
    [16, "chatak", "seer", 1],
    [100, "decimal", "acre", 1],
    [1, "decimal", "sq_ft", 435.6],
    [1, "sq_mi", "acre", 640],
    [1, "sq_yd", "sq_ft", 9],
    [1, "cu_ft", "cu_in", 1728],
    [128, "fl_oz", "gal", 1],
    [1, "barrel", "gal", 42],
    [14, "lb", "stone", 1],
    [2000, "lb", "short_ton", 1],
    [2240, "lb", "long_ton", 1],
    [8, "bit", "b", 1],
    [100, "mbit", "mb", 12.5],
    [36, "kph", "mps", 10],
    [1, "knot", "kph", 1.852],
    [60, "mph", "ft_s", 88],
    [1, "atm", "pa", 101325],
    [760, "mmhg", "atm", 1],
    [1, "kwh", "mj", 3.6],
    [1, "kcal", "kj", 4.184],
    [180, "deg", "rad", Math.PI],
    [1, "turn", "arcmin", 21600],
    [3000, "rpm", "hz", 50],
    [12, "month", "year", 1]
  ])("%d %s is %s", (value, from, to, expected) => {
    expect(convert(value, from, to)).toBeCloseTo(expected, 5);
  });

  it("warns when a month or year is an average", () => {
    expect(convertDetailed(1, "month", "day").warnings[0]?.code).toBe(
      "average-length"
    );
  });

  it("converts to every unit of the category", () => {
    const result = convertAll(1, "m");
    expect(Object.keys(result)).toEqual(ids(listUnitsByCategory("length")));
    expect(result.cm).toBe(100);
  });

  it("uses plural names", () => {
    const name = (value: number, unit: string) =>
      formatMeasurement(value, unit, { unitDisplay: "label" });

    expect(name(1, "ft")).toBe("1 foot");
    expect(name(2, "ft")).toBe("2 feet");
    expect(name(0, "inch")).toBe("0 inches");
    expect(name(60, "mph")).toBe("60 miles per hour");
    expect(formatMeasurement(45, "deg")).toBe("45°");
  });

  it("can leave out grouping", () => {
    expect(formatMeasurement(12345, "m", { useGrouping: false })).toBe(
      "12345 m"
    );
  });
});

describe("your own unit sizes", () => {
  const sizes = { bigha: { value: 27225, unit: "sq_ft" } };

  it("applies to one call only", () => {
    expect(convert(1, "bigha", "sq_ft", { sizes })).toBe(27225);
    expect(convert(1, "bigha", "sq_ft")).toBe(14400);
    expect(convertDetailed(1, "bigha", "sq_ft", { sizes }).warnings).toEqual(
      []
    );
  });

  it("reaches every function that converts", () => {
    expect(normalizeMixedMeasurement("2 bigha", "sq_ft", { sizes })).toBe(
      54450
    );
    expect(toMeasurement("2 bigha", { sizes, to: "sq_ft" }).value).toBe(54450);
    expect(addMeasurements(["1 bigha"], { sizes, to: "sq_ft" }).value).toBe(
      27225
    );
  });

  it("rejects sizes that make no sense", () => {
    for (const size of [
      { value: 1, unit: "kg" },
      { value: 0, unit: "sq_ft" },
      { value: Number.NaN, unit: "sq_ft" }
    ]) {
      expect(() =>
        convert(1, "bigha", "sq_ft", { sizes: { bigha: size } })
      ).toThrow(UnitError);
    }
  });
});

describe("fractions and symbols", () => {
  it.each([
    ["5 1/2 in", 5.5],
    ["1/4 in", 0.25],
    ["-1/2 in", -0.5],
    ["5½ in", 5.5],
    ["5 ½ in", 5.5],
    ["⅛ in", 0.125],
    ["৫ ১/২ ইঞ্চি", 5.5],
    ["−5 in", -5]
  ])("reads %s", (text, value) => {
    expect(parseMeasurement(text).value).toBe(value);
  });

  it("reads feet and inches marks", () => {
    for (const text of [`5'7"`, "5′ 7″", "5’7”", "5 ft 7 in"]) {
      expect(normalizeMixedMeasurement(text, "in")).toBe(67);
    }
    expect(normalizeMixedMeasurement("5 ft 7 1/2 in", "in")).toBe(67.5);
  });

  it("refuses broken fractions", () => {
    for (const text of ["1/0 kg", "1/2/3 kg", "1.5/2 kg", "1.5½ kg", "1/ kg"]) {
      expect(() => parseMeasurement(text)).toThrow(UnitError);
    }
  });

  it("keeps units that contain a slash", () => {
    expect(parseMeasurement("60 km/h")).toMatchObject({ unit: "kph" });
    expect(parseMeasurement("10 m/s")).toMatchObject({ unit: "mps" });
  });
});

describe("splitting", () => {
  it("splits into whole parts and a rest", () => {
    expect(splitMeasurement(170.18, "cm", ["ft", "in"])).toEqual([
      { value: 5, unit: "ft" },
      { value: 7, unit: "in" }
    ]);
    expect(formatMixed(5400, "s", ["min", "h", "s"])).toBe("1 h 30 min");
    expect(formatMixed(0, "s", ["h", "min"])).toBe("0 min");
  });

  it("carries rounding into the larger unit", () => {
    expect(formatMixed(182.87, "cm", ["ft", "in"], { precision: 0 })).toBe(
      "6 ft"
    );
    expect(formatMixed(3599.9, "s", ["h", "min", "s"], { precision: 0 })).toBe(
      "1 h"
    );
  });

  it("can be read back", () => {
    for (let inches = -200; inches <= 200; inches += 1) {
      const text = formatMixed(inches, "in", ["yd", "ft", "in"]);
      expect(normalizeMixedMeasurement(text, "in")).toBeCloseTo(inches, 9);
    }
  });

  it("refuses temperatures and empty lists", () => {
    expect(() => splitMeasurement(1, "c", ["f"])).toThrow(UnitError);
    expect(() => splitMeasurement(1, "m", [])).toThrow(UnitError);
    expect(() => splitMeasurement(1, "m", ["kg"])).toThrow(UnitError);
  });
});

describe("ranges", () => {
  it.each([
    ["10-12 ft", 10, 12, "ft"],
    ["10 to 12 ft", 10, 12, "ft"],
    ["10 ft – 12 ft", 10, 12, "ft"],
    ["৫ থেকে ১০ কেজি", 5, 10, "kg"],
    ["900 g to 1.2 kg", 0.9, 1.2, "kg"],
    ["-5 - -2 C", -5, -2, "c"],
    ["1/2-3/4 in", 0.5, 0.75, "in"],
    ["1e-3-5 m", 0.001, 5, "m"],
    ["5 kg ± 20 g", 4.98, 5.02, "kg"],
    ["5 kg +/- 2%", 4.9, 5.1, "kg"],
    ["5 ± 0.2 kg", 4.8, 5.2, "kg"]
  ])("reads %s", (text, min, max, unit) => {
    expect(parseRange(text)).toMatchObject({ min, max, unit, raw: text });
  });

  it("converts temperature tolerances by size, not by position", () => {
    const { min, max } = parseRange("20 C ± 9 F");
    expect([min, max]).toEqual([15, 25]);
  });

  it("refuses text that is not a range", () => {
    for (const text of ["", "10 ft", "12-10 ft", "1 kg - 2 m", "-", "a-b"]) {
      expect(() => parseRange(text)).toThrow(UnitError);
    }
  });

  it("formats and checks ranges", () => {
    const range = parseRange("10-12 ft");
    expect(formatRange(range)).toBe("10–12 ft");
    expect(formatRange({ min: 2, max: 2, unit: "kg" })).toBe("2 kg");
    expect(isInRange("130 in", range)).toBe(true);
    expect(isInRange("4 m", range)).toBe(false);
  });
});

describe("arithmetic", () => {
  it("adds, subtracts and scales", () => {
    expect(addMeasurements(["2 ft", "10 in"], { to: "in" })).toEqual({
      value: 34,
      unit: "in"
    });
    expect(subtractMeasurements("1 kg", "250 g").value).toBe(0.75);
    expect(scaleMeasurement("1 kg 250 g", 3)).toEqual({
      value: 3.75,
      unit: "kg"
    });
    expect(addMeasurements([{ value: 1, unit: "m" }, "50 cm"]).value).toBe(1.5);
  });

  it("multiplies and divides across categories", () => {
    expect(multiplyMeasurements("12 ft", "10 ft", { to: "sq_ft" }).value).toBe(
      120
    );
    expect(multiplyMeasurements("2 m", "3 sq m", { to: "l" }).value).toBe(6000);
    expect(multiplyMeasurements("2 kw", "3 h", { to: "kwh" }).value).toBe(6);
    expect(divideMeasurements("100 km", "2 h", { to: "kph" }).value).toBe(50);
    expect(divideMeasurements("120 sq ft", "10 ft", { to: "ft" }).value).toBe(
      12
    );
    expect(divideMeasurements("100 km", "50 km/h", { to: "h" }).value).toBe(2);
  });

  it("refuses what makes no sense", () => {
    for (const run of [
      () => addMeasurements([]),
      () => addMeasurements(["20 C", "5 C"]),
      () => addMeasurements(["1 kg", "1 m"]),
      () => scaleMeasurement("1 kg", Number.NaN),
      () => scaleMeasurement("1e308 kg", 10),
      () => multiplyMeasurements("1 kg", "1 m"),
      () => divideMeasurements("1 sq m", "0 m"),
      () => divideMeasurements("1 m", "1 m"),
      () => toMeasurement(null as never)
    ]) {
      expect(run).toThrow(UnitError);
    }
  });

  it("sorts mixed units", () => {
    expect(compareMeasurements("1 kg", "1000 g")).toBe(0);
    expect(
      ["1 m", "10 in", "2 ft"].sort((a, b) => compareMeasurements(a, b))
    ).toEqual(["10 in", "2 ft", "1 m"]);
  });
});

describe("finding measurements in text", () => {
  it("finds each one with its position", () => {
    const text =
      "Cut 5 ft 7 in of pipe, 2.5 kg. Then 1½ cups on A4 paper for 3 people.";
    const found = findMeasurements(text);

    expect(found.map(({ raw }) => raw)).toEqual([
      "5 ft 7 in",
      "2.5 kg",
      "1½ cups"
    ]);
    for (const { raw, start, end } of found) {
      expect(text.slice(start, end)).toBe(raw);
    }
  });

  it("reads Bangla and filters by category", () => {
    expect(findMeasurements("৫ কেজি চাল আর ২ লিটার তেল।")).toMatchObject([
      { value: 5, unit: "kg" },
      { value: 2, unit: "l" }
    ]);
    expect(findMeasurements("5 kg in 2 h", { category: "time" })).toHaveLength(
      1
    );
  });

  it("keeps a list of equal units apart", () => {
    expect(findMeasurements("2 kg, 3 kg")).toHaveLength(2);
    expect(findMeasurements("20 C 5 F")).toHaveLength(2);
  });

  it("stays fast on long text", () => {
    const start = performance.now();
    findMeasurements("1".repeat(100_000));
    findMeasurements("5 ft 7 in, ".repeat(5_000));
    findMeasurements(`1${" ".repeat(100_000)}kg`);
    findMeasurements("1/".repeat(50_000));
    expect(performance.now() - start).toBeLessThan(1500);
  });
});

describe("unit search", () => {
  it("ranks exact names before partial ones", () => {
    expect(ids(searchUnits("kilo", { limit: 3 }))[0]).toBe("kg");
    expect(ids(searchUnits("foot"))).toEqual(["ft", "ft_s", "sq_ft", "cu_ft"]);
    expect(ids(searchUnits("মিটার"))[0]).toBe("m");
  });

  it("filters, limits and handles odd input", () => {
    expect(ids(searchUnits("", { category: "angle" }))).toHaveLength(5);
    expect(searchUnits("m", { limit: 2 })).toHaveLength(2);
    expect(searchUnits("zzz")).toEqual([]);
    expect(searchUnits("x".repeat(1000))).toEqual([]);
  });
});
