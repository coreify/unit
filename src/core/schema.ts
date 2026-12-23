import { InvalidMeasurementError, UnitError } from "./errors";
import { assertParseOptions, parseMeasurement } from "./parse";
import { shorten } from "./text";
import { getUnit, resolveUnit } from "./units";
import type {
  MeasurementSchema,
  MeasurementSchemaOptions,
  MeasurementValidationResult
} from "../types";

const REQUIRED_MESSAGE =
  'Measurement is required. Enter a value with a unit, like "12 kg".';

export function createMeasurementSchema(
  options: MeasurementSchemaOptions
): MeasurementSchema {
  const rules = prepareRules(options);

  return {
    parse(input) {
      if (rules.required && isBlank(input)) {
        throw new InvalidMeasurementError(REQUIRED_MESSAGE);
      }

      return parseMeasurement(input, rules);
    },
    validate(input): MeasurementValidationResult {
      if (isBlank(input) && rules.required !== undefined) {
        return rules.required
          ? fail("required", REQUIRED_MESSAGE)
          : { success: true, issues: [] };
      }

      try {
        return {
          success: true,
          data: parseMeasurement(input, rules),
          issues: []
        };
      } catch (error) {
        if (!(error instanceof UnitError)) throw error;
        return fail("invalid_measurement", error.message);
      }
    }
  };
}

function prepareRules(
  options: MeasurementSchemaOptions
): MeasurementSchemaOptions {
  assertParseOptions(options);

  const rules = { ...options };

  if (options.allowedUnits) {
    rules.allowedUnits = options.allowedUnits.map(resolveUnit);
  }

  if (options.rangeUnit) {
    const range = getUnit(options.rangeUnit);
    const categories = [
      options.category,
      ...(rules.allowedUnits ?? []).map((unit) => getUnit(unit).category)
    ];

    if (categories.some((item) => item && item !== range.category)) {
      throw new InvalidMeasurementError(
        `rangeUnit "${shorten(options.rangeUnit)}" must be in the same category as the units this schema accepts.`
      );
    }
  }

  return rules;
}

function isBlank(input: unknown): boolean {
  return (
    input === undefined ||
    input === null ||
    (typeof input === "string" && input.trim() === "")
  );
}

function fail(code: string, message: string): MeasurementValidationResult {
  return { success: false, issues: [{ code, message }] };
}
