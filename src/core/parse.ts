import { convert } from "./convert";
import { InvalidMeasurementError } from "./errors";
import { normalizeBanglaDigits } from "./locale";
import { NUMBER_SOURCE, toNumber } from "./number";
import { shorten } from "./text";
import { getUnit, resolveUnit } from "./units";
import type { ParseMeasurementOptions, ParsedMeasurement } from "../types";

const VALUE_PATTERN = new RegExp(`^(${NUMBER_SOURCE})\\s*`, "i");
const UNIT_START_PATTERN = /^[^\d.,]/;

export function parseMeasurement(
  input: string,
  options: ParseMeasurementOptions = {}
): ParsedMeasurement {
  assertText(input);
  assertParseOptions(options);

  const text = (
    options.allowBanglaDigits === false ? input : normalizeBanglaDigits(input)
  ).trim();
  const match = VALUE_PATTERN.exec(text);
  const valueText = match?.[1];
  const rawUnit = match ? text.slice(match[0].length) : "";

  if (!valueText || !UNIT_START_PATTERN.test(rawUnit)) {
    throw new InvalidMeasurementError(
      `Could not read "${shorten(input)}" as a measurement. Use a format like "12.5 kg" or "5 ft".`
    );
  }

  const value = toNumber(valueText);
  const decimalPlaces = countDecimalPlaces(valueText);

  if (!Number.isFinite(value)) {
    throw new InvalidMeasurementError(
      `Value "${shorten(valueText)}" is not a valid number. Use a value like "12", "12.5", or "1e3".`
    );
  }

  if (
    options.maxDecimalPlaces !== undefined &&
    decimalPlaces > options.maxDecimalPlaces
  ) {
    throw new InvalidMeasurementError(
      `Too many decimal places in "${shorten(input)}". Use at most ${options.maxDecimalPlaces} decimal places.`
    );
  }

  const definition = getUnit(rawUnit);
  const unit = definition.id;

  if (options.category && definition.category !== options.category) {
    throw new InvalidMeasurementError(
      `Unit "${shorten(rawUnit)}" does not measure ${options.category}. Use a unit of ${options.category} instead.`
    );
  }

  if (options.allowedUnits) {
    const allowed = new Set(options.allowedUnits.map(resolveUnit));

    if (!allowed.has(unit)) {
      throw new InvalidMeasurementError(
        `Unit "${shorten(rawUnit)}" is not allowed here. Allowed units: ${[...allowed].join(", ")}.`
      );
    }
  }

  assertRange(value, unit, options);

  return { value, unit, rawUnit, decimalPlaces };
}

function assertRange(
  value: number,
  unit: string,
  { min, max, rangeUnit }: ParseMeasurementOptions
): void {
  if (min === undefined && max === undefined) return;

  const compared = rangeUnit ? convert(value, unit, rangeUnit) : value;
  const suffix = rangeUnit ? ` ${rangeUnit}` : "";
  const received = rangeUnit ? `${value} ${unit}` : String(value);

  if (min !== undefined && compared < min) {
    throw new InvalidMeasurementError(
      `Value must be at least ${min}${suffix}. Received ${received}.`
    );
  }

  if (max !== undefined && compared > max) {
    throw new InvalidMeasurementError(
      `Value must be at most ${max}${suffix}. Received ${received}.`
    );
  }
}

export function assertText(input: unknown): asserts input is string {
  if (typeof input !== "string") {
    throw new InvalidMeasurementError(
      'Measurement must be text. Use a format like "12.5 kg" or "5 ft".'
    );
  }
}

export function assertParseOptions(options: ParseMeasurementOptions): void {
  const { min, max, maxDecimalPlaces } = options;

  if (Number.isNaN(min) || Number.isNaN(max)) {
    throw new InvalidMeasurementError("min and max must be numbers.");
  }

  if (min !== undefined && max !== undefined && min > max) {
    throw new InvalidMeasurementError(
      `min must not be greater than max. Received ${min} and ${max}.`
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

export function countDecimalPlaces(value: string): number {
  const [base = "", exponent = "0"] = normalizeBanglaDigits(value)
    .toLowerCase()
    .split("e");
  const decimals = base.split(".")[1]?.length ?? 0;

  return Math.max(0, decimals - Number(exponent));
}
