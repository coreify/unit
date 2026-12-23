import { describe, expect, expectTypeOf, it } from "vitest";
import {
  UnitError,
  UnknownUnitError,
  createMeasurementForm,
  createMeasurementSchema,
  parseMeasurement,
  type MeasurementSchemaOptions,
  type ParsedMeasurement
} from "../src";

const codes = (options: MeasurementSchemaOptions, input: unknown) =>
  createMeasurementSchema(options)
    .validate(input)
    .issues.map((issue) => issue.code);

describe("rules", () => {
  it.each<[MeasurementSchemaOptions, unknown, string[]]>([
    [{}, 5, ["not_text"]],
    [{}, "banana", ["unreadable"]],
    [{}, "12", ["missing_unit"]],
    [{}, "5 banana", ["unknown_unit"]],
    [{}, "1e999 kg", ["not_finite"]],
    [{ category: "mass" }, "5 m", ["wrong_category"]],
    [{ allowedUnits: ["kg"] }, "5 g", ["unit_not_allowed"]],
    [{ exclusiveMin: 0 }, "0 kg", ["too_small"]],
    [{ exclusiveMin: 0 }, "0.1 kg", []],
    [{ exclusiveMax: 5 }, "5 kg", ["too_large"]],
    [{ min: 1, max: 5 }, "5 kg", []],
    [{ integer: true }, "1.5 kg", ["not_integer"]],
    [{ integer: true, rangeUnit: "g" }, "1.5 kg", []],
    [{ step: 0.1 }, "0.3 kg", []],
    [{ step: 0.25 }, "0.3 kg", ["not_multiple"]],
    [{ required: true }, "  ", ["required"]],
    [{ required: false }, undefined, []]
  ])("%j with %j", (options, input, expected) => {
    expect(codes(options, input)).toEqual(expected);
  });

  it("reports every broken rule at once", () => {
    expect(
      codes({ max: 100, step: 0.5, maxDecimalPlaces: 1 }, "101.25 kg")
    ).toEqual(["too_many_decimals", "too_large", "not_multiple"]);
  });

  it("offers the likely unit", () => {
    const { issues } = createMeasurementSchema().validate("5 kilogrm");
    expect(issues[0]?.suggestion).toBe("kg");
    expect(
      createMeasurementSchema().validate("5 zzzzzz").issues[0]?.suggestion
    ).toBeUndefined();
  });

  it("fills in a unit, joins parts and converts", () => {
    const schema = createMeasurementSchema({
      category: "mass",
      defaultUnit: "kg",
      allowMixed: true,
      convertTo: "g"
    });

    expect(schema.parse("2")).toMatchObject({ value: 2000, unit: "g" });
    expect(schema.parse("1 kg 250 g")).toMatchObject({ value: 1250 });
  });

  it("runs your own check last", () => {
    const schema = createMeasurementSchema({
      max: 10,
      check: ({ value }) => value !== 7 || "Seven is taken."
    });

    expect(schema.validate("7 kg").issues[0]).toMatchObject({
      code: "check_failed",
      message: "Seven is taken."
    });
    expect(schema.validate("8 kg").success).toBe(true);
    expect(
      createMeasurementSchema({ check: () => false }).validate("1 kg").issues[0]
        ?.message
    ).toBe("This measurement is not accepted.");
  });

  it("gives parseMeasurement the same rules and codes", () => {
    expect(() => parseMeasurement("0 kg", { exclusiveMin: 0 })).toThrow(
      expect.objectContaining({ code: "too_small" })
    );
    expect(() => parseMeasurement("5 banana")).toThrow(UnknownUnitError);
  });

  it("refuses rules that contradict each other", () => {
    for (const options of [
      { step: 0 },
      { step: Number.NaN },
      { exclusiveMin: 5, max: 1 },
      { category: "mass", convertTo: "m" },
      { category: "mass", defaultUnit: "banana" }
    ] as const) {
      expect(() => createMeasurementSchema(options)).toThrow(UnitError);
    }
  });
});

describe("messages", () => {
  it("speaks Bangla", () => {
    const { issues } = createMeasurementSchema({
      max: 100,
      rangeUnit: "kg",
      language: "bn"
    }).validate("১০১ কেজি");

    expect(issues[0]?.message).toBe("সর্বোচ্চ ১০০ কেজি দেওয়া যাবে।");
  });

  it("has a Bangla sentence for every code", () => {
    const cases: [MeasurementSchemaOptions, unknown][] = [
      [{ required: true }, ""],
      [{}, 1],
      [{}, "?"],
      [{}, "1"],
      [{}, "1 zzz"],
      [{ category: "mass" }, "1 m"],
      [{ allowedUnits: ["kg"] }, "1 g"],
      [{}, "1e999 kg"],
      [{ maxDecimalPlaces: 0 }, "1.5 kg"],
      [{ min: 2 }, "1 kg"],
      [{ exclusiveMin: 1 }, "1 kg"],
      [{ max: 0 }, "1 kg"],
      [{ exclusiveMax: 1 }, "1 kg"],
      [{ step: 2 }, "1 kg"],
      [{ integer: true }, "1.5 kg"],
      [{ check: () => false }, "1 kg"]
    ];

    for (const [options, input] of cases) {
      const [issue] = createMeasurementSchema({
        ...options,
        language: "bn"
      }).validate(input).issues;
      expect(issue?.message).toMatch(/[\u0980-\u09ff].*।$/);
      expect(issue?.message).not.toContain("undefined");
    }
  });

  it("uses your words", () => {
    const { validate } = createMeasurementSchema({
      min: 1,
      max: 5,
      messages: {
        too_small: "At least {limit}, please. {unknown}",
        too_large: ({ limit }) => `Over ${limit}`
      }
    });

    expect(validate("0 kg").issues[0]?.message).toBe(
      "At least 1, please. {unknown}"
    );
    expect(validate("9 kg").issues[0]?.message).toBe("Over 5");
  });
});

describe("forms", () => {
  const form = createMeasurementForm(
    {
      width: { category: "length", convertTo: "cm", required: true },
      height: { category: "length", convertTo: "cm", required: true },
      weight: createMeasurementSchema({ category: "mass", required: false })
    },
    {
      check: ({ width, height }) =>
        width.value > height.value
          ? { path: "width", message: "Width must not be more than height." }
          : undefined
    }
  );

  it("returns every field, named and converted", () => {
    const result = form.validate({ width: "1 m", height: "2 m" });

    expect(result.success).toBe(true);
    if (result.success) {
      expectTypeOf(result.data.width).toEqualTypeOf<ParsedMeasurement>();
      expectTypeOf(result.data.weight).toEqualTypeOf<
        ParsedMeasurement | undefined
      >();
      expect(result.data.width.value).toBe(100);
      expect(result.data.weight).toBeUndefined();
    }
  });

  it("names the field of each problem", () => {
    const { issues } = form.validate({ width: "", weight: "5 m" });
    expect(issues.map(({ path, code }) => [path, code])).toEqual([
      ["width", "required"],
      ["height", "required"],
      ["weight", "wrong_category"]
    ]);
  });

  it("compares fields once each one is valid", () => {
    expect(form.validate({ width: "3 m", height: "2 m" }).issues).toMatchObject(
      [{ path: "width", code: "check_failed" }]
    );
  });

  it("survives input that is not a form", () => {
    for (const input of [undefined, null, 5, "x", [], Object.create(null)]) {
      expect(form.validate(input).success).toBe(false);
    }
    const odd = createMeasurementForm({ constructor: { required: true } });
    expect(odd.validate({}).issues[0]?.code).toBe("required");
  });
});

describe("Standard Schema", () => {
  it("follows the version 1 contract", () => {
    const schema = createMeasurementSchema({ category: "mass" });
    const standard = schema["~standard"];

    expect(standard.version).toBe(1);
    expect(standard.vendor).toBe("@coreify/unit");
    expect(standard.validate("5 kg")).toEqual({
      value: { value: 5, unit: "kg", rawUnit: "kg", decimalPlaces: 0 }
    });
    expect(standard.validate("5 m")).toEqual({
      issues: [
        {
          message: 'Unit "m" does not measure mass. Use a unit of mass instead.'
        }
      ]
    });
  });

  it("gives form issues a path", () => {
    const form = createMeasurementForm({ weight: { required: true } });
    expect(form["~standard"].validate({})).toMatchObject({
      issues: [{ path: ["weight"] }]
    });
  });
});
