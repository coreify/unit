import { convert } from "./convert";
import { InvalidMeasurementError, assertText } from "./errors";
import { formatNumber, getUnitDisplay } from "./format";
import { toMeasurement } from "./measurement";
import { NUMBER_SOURCE, normalizeInput, removeFloatNoise } from "./number";
import { shorten } from "./text";
import { getUnit } from "./units";
import type {
  ArithmeticOptions,
  FormatMeasurementOptions,
  Measurement,
  MeasurementInput,
  MeasurementRange
} from "../types";

const MAX_RANGE_LENGTH = 200;
const TOLERANCE_PATTERN = /^(.+?)\s*(?:±|\+\/-)\s*(.+)$/;
const SEPARATOR_PATTERN = /\s*(?:–|—|-|\bto\b|থেকে)\s*(?=[+-]?\.?\d)/gi;
const BARE_NUMBER = new RegExp(`^${NUMBER_SOURCE}$`, "i");
const PERCENT = new RegExp(`^(${NUMBER_SOURCE})\\s*%$`, "i");

export function parseRange(
  input: string,
  options: ArithmeticOptions = {}
): MeasurementRange {
  assertText(input);
  if (input.length > MAX_RANGE_LENGTH) throw unreadableRange(input);

  const text = normalizeInput(input.replace(/\+\/-/g, "±"));
  const [low, high] = readTolerance(text, options) ??
    readEnds(text, options) ?? [undefined, undefined];

  if (!low || !high) throw unreadableRange(input);

  const unit = getUnit(options.to ?? high.unit);
  const toUnit = (end: Measurement) =>
    convert(end.value, end.unit, unit.id, options);
  const min = toUnit(low);
  const max = toUnit(high);

  if (min > max) {
    throw new InvalidMeasurementError(
      `The range "${shorten(input)}" must start with the smaller value.`
    );
  }

  return { min, max, unit: unit.id, category: unit.category, raw: input };
}

export function isInRange(
  input: MeasurementInput,
  range: Pick<MeasurementRange, "min" | "max" | "unit">
): boolean {
  const { value } = toMeasurement(input, { to: range.unit });
  return value >= range.min && value <= range.max;
}

export function formatRange(
  range: Pick<MeasurementRange, "min" | "max" | "unit">,
  options: FormatMeasurementOptions = {}
): string {
  const min = formatNumber(range.min, options);
  const max = formatNumber(range.max, options);
  const unit = getUnitDisplay(getUnit(range.unit), options, range.max);
  const numbers = min === max ? min : `${min}–${max}`;

  return unit === "°" ? `${numbers}°` : `${numbers} ${unit}`;
}

function readEnds(
  text: string,
  options: ArithmeticOptions
): [Measurement, Measurement] | undefined {
  const separator = [...text.matchAll(SEPARATOR_PATTERN)].find(
    ({ index }) => index > 0 && !/\de$/i.test(text.slice(0, index))
  );
  if (!separator) return undefined;

  const first = text.slice(0, separator.index);
  const last = text.slice(separator.index + separator[0].length);
  const high = toMeasurement(last, sizesOf(options));
  const low = BARE_NUMBER.test(first)
    ? toMeasurement(`${first} ${high.unit}`)
    : toMeasurement(first, sizesOf(options));

  return [low, high];
}

function readTolerance(
  text: string,
  options: ArithmeticOptions
): [Measurement, Measurement] | undefined {
  const match = TOLERANCE_PATTERN.exec(text);
  if (!match?.[1] || !match[2]) return undefined;

  const [, center, tolerance] = match;
  const middle = BARE_NUMBER.test(center)
    ? {
        value: toMeasurement(`${center} m`).value,
        unit: toMeasurement(tolerance, sizesOf(options)).unit
      }
    : toMeasurement(center, sizesOf(options));
  const amount = Math.abs(readAmount(tolerance, middle, options));

  return [
    { value: removeFloatNoise(middle.value - amount), unit: middle.unit },
    { value: removeFloatNoise(middle.value + amount), unit: middle.unit }
  ];
}

function readAmount(
  tolerance: string,
  middle: Measurement,
  options: ArithmeticOptions
): number {
  const percent = PERCENT.exec(tolerance)?.[1];

  if (percent !== undefined) return (middle.value * Number(percent)) / 100;
  if (BARE_NUMBER.test(tolerance)) return Number(tolerance);

  const { value, unit } = toMeasurement(tolerance, sizesOf(options));

  return (
    convert(value, unit, middle.unit, sizesOf(options)) -
    convert(0, unit, middle.unit)
  );
}

function sizesOf({ sizes }: ArithmeticOptions): ArithmeticOptions {
  return sizes ? { sizes } : {};
}

function unreadableRange(input: string): InvalidMeasurementError {
  return new InvalidMeasurementError(
    `Could not read "${shorten(input)}" as a range. Use a format like "10-12 ft" or "5 kg ± 20 g".`,
    "unreadable"
  );
}
