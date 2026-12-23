import { UNIT_FACTORS } from "./constants";
import { IncompatibleUnitError, InvalidMeasurementError } from "./errors";
import { removeFloatNoise, shiftDecimal } from "./number";
import { getUnit, listUnitsByCategory } from "./units";
import type {
  ConversionWarning,
  ConvertOptions,
  DetailedConversion,
  DetailedConvertOptions,
  MeasurementLike,
  RoundingMode,
  UnitDefinition,
  UnitId,
  UnitSizes
} from "../types";

const REGIONAL_UNITS = new Set<UnitId>([
  "seer",
  "mon",
  "tola",
  "chatak",
  "hath",
  "katha",
  "bigha"
]);
const AVERAGE_UNITS = new Set<UnitId>(["month", "year"]);
const ABSOLUTE_ZERO_CELSIUS = -273.15;

const ROUNDERS: Record<RoundingMode, (value: number) => number> = {
  "half-up": (value) => Math.sign(value) * Math.round(Math.abs(value)),
  floor: Math.floor,
  ceil: Math.ceil,
  trunc: Math.trunc,
  expand: (value) => Math.sign(value) * Math.ceil(Math.abs(value))
};

export function convert(
  value: number,
  from: string,
  to: string,
  options: ConvertOptions = {}
): number {
  assertFiniteNumber(value);

  const fromUnit = getUnit(from);
  const toUnit = getUnit(to);

  return applyPrecision(
    convertValue(value, fromUnit, toUnit, from, to, options.sizes),
    options
  );
}

export function convertMany(
  value: number,
  from: string,
  units: readonly string[],
  options: ConvertOptions = {}
): Record<string, number> {
  assertFiniteNumber(value);

  const fromUnit = getUnit(from);
  const converted: Record<string, number> = {};

  for (const unit of units) {
    const toUnit = getUnit(unit);
    converted[unit] = applyPrecision(
      convertValue(value, fromUnit, toUnit, from, unit, options.sizes),
      options
    );
  }

  return converted;
}

export function convertAll(
  value: number,
  from: string,
  options: ConvertOptions = {}
): Partial<Record<UnitId, number>> {
  const units = listUnitsByCategory(getUnit(from).category);

  return convertMany(
    value,
    from,
    units.map((unit) => unit.id),
    options
  );
}

export function convertDetailed(
  value: number,
  from: string,
  to: string,
  options: DetailedConvertOptions = {}
): DetailedConversion {
  assertFiniteNumber(value);

  const fromUnit = getUnit(from);
  const toUnit = getUnit(to);
  const rawValue = convertValue(
    value,
    fromUnit,
    toUnit,
    from,
    to,
    options.sizes
  );
  const converted = applyPrecision(rawValue, options);
  const isTemperature = fromUnit.category === "temperature";
  const fromFactor = getOptionalFactor(fromUnit, options.sizes);
  const toFactor = getOptionalFactor(toUnit, options.sizes);
  const baseValue = isTemperature
    ? toCelsius(value, fromUnit.id)
    : value * getFactor(fromUnit, options.sizes);

  const detailed: DetailedConversion = {
    value: converted,
    rawValue,
    from: fromUnit.id,
    to: toUnit.id,
    category: fromUnit.category,
    baseValue,
    status: converted === rawValue ? "exact" : "rounded",
    warnings: getWarnings(fromUnit.id, toUnit.id, options)
  };

  if (isTemperature && baseValue < ABSOLUTE_ZERO_CELSIUS) {
    detailed.warnings.push({
      code: "below-absolute-zero",
      message: "This temperature is below absolute zero. Check the input value."
    });
  }

  if (fromFactor !== undefined) detailed.fromFactor = fromFactor;
  if (toFactor !== undefined) detailed.toFactor = toFactor;
  if (options.precision !== undefined) detailed.precision = options.precision;
  if (options.roundingMode !== undefined) {
    detailed.roundingMode = options.roundingMode;
  }

  return detailed;
}

function getWarnings(
  from: UnitId,
  to: UnitId,
  { profile, sizes }: DetailedConvertOptions
): ConversionWarning[] {
  const warnings: ConversionWarning[] = [];

  if (profile) {
    warnings.push({
      code: "profile-unused",
      message: `Profile "${profile}" is not supported yet. The conversion used the default values.`
    });
  }

  for (const unit of new Set([from, to])) {
    if (AVERAGE_UNITS.has(unit)) {
      warnings.push({
        code: "average-length",
        message: `${unit} uses its average length. Use a date library to count real calendar dates.`
      });
    }
    if (!REGIONAL_UNITS.has(unit) || sizes?.[unit]) continue;
    warnings.push({
      code: "regional-unit",
      message: `${unit} can vary by region. Check the local definition before you store or compare values.`
    });
  }

  return warnings;
}

function getOptionalFactor(
  unit: UnitDefinition,
  sizes?: UnitSizes
): number | undefined {
  const size = sizes?.[unit.id];
  if (size) return getCustomFactor(unit, size);

  return (
    unit.toBaseFactor ?? UNIT_FACTORS[unit.id as keyof typeof UNIT_FACTORS]
  );
}

function getCustomFactor(unit: UnitDefinition, size: MeasurementLike): number {
  const sizeUnit = getUnit(size.unit);

  if (sizeUnit.category !== unit.category) {
    throw new IncompatibleUnitError(size.unit, unit.id);
  }

  if (!Number.isFinite(size.value) || size.value <= 0) {
    throw new InvalidMeasurementError(
      `The size of "${unit.id}" must be a number above 0. Received ${String(size.value)}.`
    );
  }

  return size.value * getFactor(sizeUnit);
}

function getFactor(unit: UnitDefinition, sizes?: UnitSizes): number {
  const factor = getOptionalFactor(unit, sizes);

  if (typeof factor !== "number") {
    throw new InvalidMeasurementError(
      `Unit "${unit.id}" has no conversion factor.`
    );
  }

  return factor;
}

function convertValue(
  value: number,
  fromUnit: UnitDefinition,
  toUnit: UnitDefinition,
  from: string,
  to: string,
  sizes?: UnitSizes
): number {
  if (fromUnit.category !== toUnit.category) {
    throw new IncompatibleUnitError(from, to);
  }

  if (fromUnit.id === toUnit.id) return value;

  const converted =
    fromUnit.category === "temperature"
      ? fromCelsius(toCelsius(value, fromUnit.id), toUnit.id)
      : (value * getFactor(fromUnit, sizes)) / getFactor(toUnit, sizes);

  return settle(converted);
}

function toCelsius(value: number, unit: string): number {
  if (unit === "c") return value;
  if (unit === "f") return ((value - 32) * 5) / 9;
  if (unit === "k") return value - 273.15;
  throw new InvalidMeasurementError(
    `Temperature unit "${unit}" is not supported. Use c, f, or k.`
  );
}

function fromCelsius(value: number, unit: string): number {
  if (unit === "c") return value;
  if (unit === "f") return (value * 9) / 5 + 32;
  if (unit === "k") return value + 273.15;
  throw new InvalidMeasurementError(
    `Temperature unit "${unit}" is not supported. Use c, f, or k.`
  );
}

export function applyPrecision(value: number, options: ConvertOptions): number {
  const { precision, roundingMode } = options;

  if (
    roundingMode !== undefined &&
    !Object.keys(ROUNDERS).includes(roundingMode)
  ) {
    throw new InvalidMeasurementError(
      `Rounding mode must be one of ${Object.keys(ROUNDERS).join(", ")}. Received ${String(roundingMode)}.`
    );
  }

  if (precision === undefined) return value;

  if (!Number.isInteger(precision) || precision < 0 || precision > 100) {
    throw new InvalidMeasurementError(
      `Precision must be a whole number from 0 to 100. Received ${String(precision)}.`
    );
  }

  if (Number.isInteger(value)) return value;

  const rounded = ROUNDERS[roundingMode ?? "half-up"](
    shiftDecimal(removeFloatNoise(value), precision)
  );

  return shiftDecimal(rounded, -precision);
}

export function settle(value: number): number {
  if (!Number.isFinite(value)) {
    throw new InvalidMeasurementError(
      "The result is too large to represent. Use a smaller value or a larger unit."
    );
  }

  return removeFloatNoise(value);
}

function assertFiniteNumber(value: number): void {
  if (!Number.isFinite(value)) {
    throw new InvalidMeasurementError(
      "value must be a finite number. Do not pass NaN, Infinity, or -Infinity."
    );
  }
}
