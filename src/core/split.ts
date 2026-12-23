import { applyPrecision, convert } from "./convert";
import { InvalidMeasurementError } from "./errors";
import { formatMeasurement } from "./format";
import { removeFloatNoise } from "./number";
import { getUnit } from "./units";
import type {
  ConvertOptions,
  FormatMeasurementOptions,
  Measurement,
  UnitDefinition
} from "../types";

export function splitMeasurement(
  value: number,
  unit: string,
  units: readonly string[],
  options: ConvertOptions = {}
): Measurement[] {
  const sizes = options.sizes ? { sizes: options.sizes } : {};
  const source = getUnit(unit);

  if (source.category === "temperature") {
    throw new InvalidMeasurementError("Temperatures cannot be split.");
  }

  const parts = sortBySize(units, sizes);
  const smallest = parts[parts.length - 1];

  if (!smallest) {
    throw new InvalidMeasurementError("Give at least one unit to split into.");
  }

  const total = convert(value, source.id, smallest.id, options);
  const sign = total < 0 ? -1 : 1;
  let remaining = Math.abs(total);

  return parts.map((part) => {
    if (part === smallest) {
      const rest = applyPrecision(removeFloatNoise(remaining), options);
      return { value: rest === 0 ? 0 : sign * rest, unit: part.id };
    }

    const size = convert(1, part.id, smallest.id, sizes);
    const count = Math.floor(removeFloatNoise(remaining / size));
    remaining = Math.max(0, removeFloatNoise(remaining - count * size));

    return { value: count === 0 ? 0 : sign * count, unit: part.id };
  });
}

export function formatMixed(
  value: number,
  unit: string,
  units: readonly string[],
  options: FormatMeasurementOptions = {}
): string {
  const parts = splitMeasurement(value, unit, units, options);
  const visible = parts.filter((part) => part.value !== 0);
  const shown = visible.length > 0 ? visible : parts.slice(-1);

  return shown
    .map((part, index) =>
      formatMeasurement(
        index === 0 ? part.value : Math.abs(part.value),
        part.unit,
        options
      )
    )
    .join(" ");
}

function sortBySize(
  units: readonly string[],
  sizes: ConvertOptions
): UnitDefinition[] {
  const definitions = [...new Set(units.map(getUnit))];
  const [first] = definitions;
  if (!first) return [];

  return definitions
    .map((definition) => ({
      definition,
      size: convert(1, definition.id, first.id, sizes)
    }))
    .sort((a, b) => b.size - a.size)
    .map(({ definition }) => definition);
}
