import { convert } from "./convert";
import { InvalidMeasurementError } from "./errors";
import { parseMeasurement } from "./parse";
import { getUnit } from "./units";
import type {
  ConvertOptions,
  Measurement,
  MeasurementInput,
  UnitSizes
} from "../types";

export function toMeasurement(
  input: MeasurementInput,
  options: ConvertOptions & { to?: string } = {}
): Measurement {
  const { value, unit } = readInput(input, options.sizes);
  const target = getUnit(options.to ?? unit).id;

  return { value: convert(value, unit, target, options), unit: target };
}

function readInput(
  input: MeasurementInput,
  sizes: UnitSizes | undefined
): Measurement {
  if (typeof input === "string") {
    const { value, unit } = parseMeasurement(input, {
      allowMixed: true,
      ...(sizes && { sizes })
    });
    return { value, unit };
  }

  if (typeof input !== "object" || input === null) {
    throw new InvalidMeasurementError(
      'Measurement must be text like "5 kg" or an object like { value: 5, unit: "kg" }.',
      "not_text"
    );
  }

  const { id } = getUnit(input.unit);
  return { value: convert(input.value, id, id), unit: id };
}
