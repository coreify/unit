import { applyPrecision, convert } from "./convert";
import { InvalidMeasurementError } from "./errors";
import { formatMeasurement } from "./format";
import { shorten } from "./text";
import { getUnit } from "./units";
import type {
  BestUnitOptions,
  BestUnitResult,
  MeasurementCategory,
  UnitDefinition,
  UnitId
} from "../types";

interface Candidate {
  unit: UnitId;
  value: number;
  size: number;
}

const DEFAULT_CANDIDATES: Record<MeasurementCategory, readonly UnitId[]> = {
  length: ["nm", "um", "mm", "cm", "m", "km"],
  mass: ["ug", "mg", "g", "kg", "tonne"],
  area: ["sq_m", "hectare", "sq_km"],
  volume: ["ml", "l", "cu_m"],
  temperature: [],
  data: ["b", "kb", "mb", "gb", "tb", "pb"],
  time: ["ns", "us", "ms", "s", "min", "h", "day", "week"],
  speed: ["kph"],
  pressure: ["pa", "kpa", "mpa"],
  energy: ["j", "kj", "mj"],
  power: ["w", "kw", "mw"],
  angle: ["deg"],
  frequency: ["hz", "khz", "mhz", "ghz"]
};

export function bestUnit(
  value: number,
  unit: string,
  options: BestUnitOptions = {}
): BestUnitResult {
  const source = getUnit(unit);
  const candidates = getCandidates(source, options.candidates).map(
    (candidate): Candidate => {
      const converted = convert(value, source.id, candidate, {
        ...(options.sizes && { sizes: options.sizes })
      });
      const rounded = applyPrecision(converted, options);

      return {
        unit: candidate,
        value: rounded,
        size: Math.abs(rounded || converted)
      };
    }
  );
  const best = pickBest(candidates, options.min ?? 1, options.max ?? 1000);
  const chosen =
    value === 0
      ? (candidates.find((candidate) => candidate.unit === source.id) ??
        candidates[0])
      : best;
  const result = chosen ?? {
    unit: source.id,
    value: applyPrecision(convert(value, source.id, source.id), options)
  };

  return {
    value: result.value,
    unit: result.unit,
    formatted: formatMeasurement(result.value, result.unit, options)
  };
}

function pickBest(
  candidates: readonly Candidate[],
  min: number,
  max: number
): Candidate | undefined {
  const smallest = (items: readonly Candidate[]) =>
    items.reduce<Candidate | undefined>(
      (best, item) => (best && best.size <= item.size ? best : item),
      undefined
    );
  const largest = (items: readonly Candidate[]) =>
    items.reduce<Candidate | undefined>(
      (best, item) => (best && best.size >= item.size ? best : item),
      undefined
    );
  const readable = candidates.filter(({ size }) => size >= min);

  return (
    smallest(readable.filter(({ size }) => size < max)) ??
    smallest(readable) ??
    largest(candidates)
  );
}

function getCandidates(
  source: UnitDefinition,
  custom: readonly string[] | undefined
): readonly UnitId[] {
  if (!custom?.length) {
    const defaults = DEFAULT_CANDIDATES[source.category];
    return defaults.length > 0 ? defaults : [source.id];
  }

  return custom.map((candidate) => {
    const definition = getUnit(candidate);

    if (definition.category !== source.category) {
      throw new InvalidMeasurementError(
        `bestUnit candidates must stay in ${source.category}: ${shorten(candidate)}`
      );
    }

    return definition.id;
  });
}

export function formatBest(
  value: number,
  unit: string,
  options: BestUnitOptions = {}
): string {
  return bestUnit(value, unit, options).formatted;
}
