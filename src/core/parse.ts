import { applyPrecision, convert } from "./convert";
import {
  InvalidMeasurementError,
  UnitError,
  UnknownUnitError,
  assertText
} from "./errors";
import { createIssue } from "./messages";
import { parseMixedMeasurement } from "./mixed";
import {
  NUMBER_SOURCE,
  countDecimalPlaces,
  normalizeInput,
  removeFloatNoise,
  toNumber
} from "./number";
import { suggestUnit } from "./suggest";
import { getUnit, isKnownUnit, resolveUnit } from "./units";
import type {
  ConvertOptions,
  MeasurementIssue,
  MeasurementIssueCode,
  MeasurementIssueParams,
  ParseMeasurementOptions,
  ParsedMeasurement,
  UnitId
} from "../types";

interface Inspection {
  data?: ParsedMeasurement;
  issues: MeasurementIssue[];
}

const VALUE_PATTERN = new RegExp(`^(${NUMBER_SOURCE})\\s*`, "i");
const UNIT_START_PATTERN = /^[^\d.,/]/;
const MIN_SUGGESTION_SCORE = 0.6;
const NO_OPTIONS: ParseMeasurementOptions = Object.freeze({});

export function parseMeasurement(
  input: string,
  options: ParseMeasurementOptions = NO_OPTIONS
): ParsedMeasurement {
  assertText(input);
  assertParseOptions(options);

  const { data, issues } = inspectMeasurement(input, options, false);
  const [issue] = issues;

  if (!data || issue) throw toError(issue!);
  return data;
}

export function toError(issue: MeasurementIssue): UnitError {
  return issue.code === "unknown_unit"
    ? new UnknownUnitError(String(issue.params.unit), issue.message)
    : new InvalidMeasurementError(issue.message, issue.code);
}

export function inspectMeasurement(
  input: string,
  options: ParseMeasurementOptions,
  canSuggest: boolean
): Inspection {
  const read = readText(input, options, canSuggest);
  if (!read.data) return read;

  const { data } = read;
  const issues = getRuleIssues(input, data, options);
  if (issues.length > 0) return { issues };

  const converted = applyConversion(data, options);
  const failure = getCheckFailure(converted, options);

  return failure ? { issues: [failure] } : { data: converted, issues };
}

function readText(
  input: string,
  options: ParseMeasurementOptions,
  canSuggest: boolean
): Inspection {
  const fail = (
    code: MeasurementIssueCode,
    params: MeasurementIssueParams,
    suggestion?: UnitId
  ): Inspection => ({
    issues: [createIssue(code, params, options, suggestion)]
  });
  const text = normalizeInput(input, options.allowBanglaDigits !== false);
  const match = VALUE_PATTERN.exec(text);
  const valueText = match?.[1];

  if (!match || !valueText) return fail("unreadable", { input });

  const written = text.slice(match[0].length);
  const rawUnit = written || (options.defaultUnit ?? "");

  if (!rawUnit) return fail("missing_unit", { input });
  if (!UNIT_START_PATTERN.test(rawUnit)) return fail("unreadable", { input });

  if (!isKnownUnit(rawUnit)) {
    const mixed = options.allowMixed ? readMixed(text, options) : undefined;
    if (mixed) return { data: mixed, issues: [] };

    const [guess] = canSuggest ? suggestUnit(rawUnit, 1) : [];
    return fail(
      "unknown_unit",
      { input, unit: rawUnit },
      guess && guess.score >= MIN_SUGGESTION_SCORE ? guess.unit : undefined
    );
  }

  const value = toNumber(valueText);
  if (!Number.isFinite(value)) return fail("not_finite", { input: valueText });

  return {
    data: {
      value,
      unit: resolveUnit(rawUnit),
      rawUnit: written,
      decimalPlaces: countDecimalPlaces(valueText)
    },
    issues: []
  };
}

function readMixed(
  text: string,
  options: ConvertOptions
): ParsedMeasurement | undefined {
  try {
    const { terms } = parseMixedMeasurement(text);
    const { unit } = terms[0]!;
    const value = terms.reduce(
      (sum, term) =>
        sum + convert(term.value, term.unit, unit, getSizes(options)),
      0
    );

    return {
      value: removeFloatNoise(value),
      unit,
      rawUnit: terms.map((term) => term.rawUnit).join(" "),
      decimalPlaces: Math.max(...terms.map((term) => term.decimalPlaces))
    };
  } catch (error) {
    if (error instanceof UnitError) return undefined;
    throw error;
  }
}

function getRuleIssues(
  input: string,
  { value, unit, rawUnit, decimalPlaces }: ParsedMeasurement,
  options: ParseMeasurementOptions
): MeasurementIssue[] {
  const issues: MeasurementIssue[] = [];
  const add = (code: MeasurementIssueCode, params: MeasurementIssueParams) =>
    issues.push(createIssue(code, params, options));
  const { category, maxDecimalPlaces, allowedUnits, rangeUnit } = options;
  const written = rawUnit || unit;

  if (maxDecimalPlaces !== undefined && decimalPlaces > maxDecimalPlaces) {
    add("too_many_decimals", { input, maximum: maxDecimalPlaces });
  }

  if (category && getUnit(unit).category !== category) {
    add("wrong_category", { unit: written, category });
    return issues;
  }

  if (allowedUnits) {
    const allowed = [...new Set(allowedUnits.map(resolveUnit))];

    if (!allowed.includes(unit)) {
      add("unit_not_allowed", { unit: written, allowed: allowed.join(", ") });
      return issues;
    }
  }

  if (!hasNumberRules(options)) return issues;

  const compared = rangeUnit
    ? convert(value, unit, rangeUnit, getSizes(options))
    : value;
  const received = rangeUnit ? `${value} ${unit}` : String(value);
  const limitUnit = rangeUnit ?? "";
  const { min, max, exclusiveMin, exclusiveMax, step, integer } = options;

  if (exclusiveMin !== undefined && compared <= exclusiveMin) {
    add("too_small", {
      limit: exclusiveMin,
      limitUnit,
      received,
      exclusive: true
    });
  } else if (min !== undefined && compared < min) {
    add("too_small", { limit: min, limitUnit, received, exclusive: false });
  }

  if (exclusiveMax !== undefined && compared >= exclusiveMax) {
    add("too_large", {
      limit: exclusiveMax,
      limitUnit,
      received,
      exclusive: true
    });
  } else if (max !== undefined && compared > max) {
    add("too_large", { limit: max, limitUnit, received, exclusive: false });
  }

  if (integer && !Number.isInteger(compared)) {
    add("not_integer", { received });
  }

  if (
    step !== undefined &&
    !Number.isInteger(removeFloatNoise(compared / step))
  ) {
    add("not_multiple", { step, limitUnit, received });
  }

  return issues;
}

function hasNumberRules(options: ParseMeasurementOptions): boolean {
  return (
    options.min !== undefined ||
    options.max !== undefined ||
    options.exclusiveMin !== undefined ||
    options.exclusiveMax !== undefined ||
    options.step !== undefined ||
    options.integer === true
  );
}

function applyConversion(
  data: ParsedMeasurement,
  options: ParseMeasurementOptions
): ParsedMeasurement {
  const { convertTo } = options;

  if (convertTo) {
    return {
      ...data,
      value: convert(data.value, data.unit, convertTo, options),
      unit: resolveUnit(convertTo)
    };
  }

  return options.precision === undefined
    ? data
    : { ...data, value: applyPrecision(data.value, options) };
}

function getCheckFailure(
  data: ParsedMeasurement,
  options: ParseMeasurementOptions
): MeasurementIssue | undefined {
  const result = options.check?.(data) ?? true;
  if (result === true) return undefined;

  const fallback =
    options.language === "bn" ? "" : "This measurement is not accepted.";

  return createIssue(
    "check_failed",
    { reason: typeof result === "string" ? result : fallback },
    options
  );
}

function getSizes({ sizes }: ConvertOptions): ConvertOptions {
  return sizes ? { sizes } : {};
}

export function assertParseOptions(options: ParseMeasurementOptions): void {
  if (options === NO_OPTIONS) return;

  const { min, max, exclusiveMin, exclusiveMax, step, maxDecimalPlaces } =
    options;

  if ([min, max, exclusiveMin, exclusiveMax].some(Number.isNaN)) {
    throw new InvalidMeasurementError("min and max must be numbers.");
  }

  const lowest = Math.max(min ?? -Infinity, exclusiveMin ?? -Infinity);
  const highest = Math.min(max ?? Infinity, exclusiveMax ?? Infinity);

  if (lowest > highest) {
    throw new InvalidMeasurementError(
      `min must not be greater than max. Received ${lowest} and ${highest}.`
    );
  }

  if (step !== undefined && !(step > 0 && Number.isFinite(step))) {
    throw new InvalidMeasurementError(
      `step must be a number above 0. Received ${String(step)}.`
    );
  }

  if (
    maxDecimalPlaces !== undefined &&
    (!Number.isInteger(maxDecimalPlaces) || maxDecimalPlaces < 0)
  ) {
    throw new InvalidMeasurementError(
      `maxDecimalPlaces must be a whole number from 0. Received ${String(maxDecimalPlaces)}.`
    );
  }
}
