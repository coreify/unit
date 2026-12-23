import { convert } from "./convert";
import { InvalidMeasurementError } from "./errors";
import { toMeasurement } from "./measurement";
import { removeFloatNoise } from "./number";
import { getUnit } from "./units";
import type {
  ArithmeticOptions,
  ConvertOptions,
  Measurement,
  MeasurementCategory,
  MeasurementInput,
  UnitId
} from "../types";

type Product = readonly [
  MeasurementCategory,
  MeasurementCategory,
  MeasurementCategory
];

const PRODUCTS: readonly Product[] = [
  ["length", "length", "area"],
  ["area", "length", "volume"],
  ["speed", "time", "length"],
  ["power", "time", "energy"],
  ["pressure", "volume", "energy"]
];

const STANDARD_UNITS: Partial<Record<MeasurementCategory, UnitId>> = {
  length: "m",
  area: "sq_m",
  volume: "cu_m",
  time: "s",
  speed: "mps",
  power: "w",
  energy: "j",
  pressure: "pa"
};

export function addMeasurements(
  inputs: readonly MeasurementInput[],
  options: ArithmeticOptions = {}
): Measurement {
  const [first, ...rest] = inputs;

  if (first === undefined) {
    throw new InvalidMeasurementError("Give at least one measurement to add.");
  }

  const start = readLinear(first, options, options.to);
  const total = rest.reduce(
    (sum, input) => sum + readLinear(input, options, start.unit).value,
    start.value
  );

  return finish(total, start.unit, options);
}

export function subtractMeasurements(
  from: MeasurementInput,
  amount: MeasurementInput,
  options: ArithmeticOptions = {}
): Measurement {
  const start = readLinear(from, options, options.to);
  const { value } = readLinear(amount, options, start.unit);

  return finish(start.value - value, start.unit, options);
}

export function scaleMeasurement(
  input: MeasurementInput,
  factor: number,
  options: ArithmeticOptions = {}
): Measurement {
  if (!Number.isFinite(factor)) {
    throw new InvalidMeasurementError(
      `The factor must be a finite number. Received ${String(factor)}.`
    );
  }

  const { value, unit } = readLinear(input, options, options.to);
  return finish(value * factor, unit, options);
}

export function multiplyMeasurements(
  first: MeasurementInput,
  second: MeasurementInput,
  options: ArithmeticOptions = {}
): Measurement {
  const a = toStandard(first, options);
  const b = toStandard(second, options);
  const product = PRODUCTS.find(
    ([left, right]) =>
      (left === a.category && right === b.category) ||
      (left === b.category && right === a.category)
  );

  if (!product) {
    throw new InvalidMeasurementError(
      `Cannot multiply ${a.category} by ${b.category}.`
    );
  }

  return fromStandard(a.value * b.value, product[2], options);
}

export function divideMeasurements(
  total: MeasurementInput,
  divisor: MeasurementInput,
  options: ArithmeticOptions = {}
): Measurement {
  const a = toStandard(total, options);
  const b = toStandard(divisor, options);
  const product = PRODUCTS.find(
    ([left, right, result]) =>
      result === a.category && (left === b.category || right === b.category)
  );

  if (!product) {
    throw new InvalidMeasurementError(
      `Cannot divide ${a.category} by ${b.category}.`
    );
  }

  if (b.value === 0) {
    throw new InvalidMeasurementError("Cannot divide by zero.");
  }

  const category = product[0] === b.category ? product[1] : product[0];
  return fromStandard(a.value / b.value, category, options);
}

export function compareMeasurements(
  first: MeasurementInput,
  second: MeasurementInput,
  options: Pick<ConvertOptions, "sizes"> = {}
): -1 | 0 | 1 {
  const a = toMeasurement(first, options);
  const b = toMeasurement(second, { ...options, to: a.unit });
  const difference = removeFloatNoise(a.value) - removeFloatNoise(b.value);

  if (difference === 0) return 0;
  return difference < 0 ? -1 : 1;
}

function readLinear(
  input: MeasurementInput,
  { sizes }: ConvertOptions,
  to: string | undefined
): Measurement {
  const measurement = toMeasurement(input, {
    ...(sizes && { sizes }),
    ...(to !== undefined && { to })
  });

  if (getUnit(measurement.unit).category === "temperature") {
    throw new InvalidMeasurementError(
      "Temperatures cannot be added, subtracted or scaled, because their scales do not start at the same point."
    );
  }

  return measurement;
}

function toStandard(
  input: MeasurementInput,
  { sizes }: ConvertOptions
): { value: number; category: MeasurementCategory } {
  const { value, unit } = toMeasurement(input, sizes ? { sizes } : {});
  const { category } = getUnit(unit);
  const standard = STANDARD_UNITS[category] ?? unit;

  return {
    value: convert(value, unit, standard, sizes ? { sizes } : {}),
    category
  };
}

function fromStandard(
  value: number,
  category: MeasurementCategory,
  options: ArithmeticOptions
): Measurement {
  return finish(value, STANDARD_UNITS[category]!, options);
}

function finish(
  value: number,
  unit: UnitId,
  { to = unit, ...options }: ArithmeticOptions
): Measurement {
  if (!Number.isFinite(value)) {
    throw new InvalidMeasurementError(
      "The result is too large to represent. Use a smaller value or a larger unit."
    );
  }

  return toMeasurement(
    { value: removeFloatNoise(value), unit },
    { ...options, to }
  );
}
