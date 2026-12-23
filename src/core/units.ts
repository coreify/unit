import { UNIT_FACTORS, UNITS } from "./constants";
import { UnknownUnitError } from "./errors";
import { BN_UNIT_NAMES } from "./locale";
import type { MeasurementCategory, UnitDefinition, UnitId } from "../types";

const PLURALS: Partial<Record<UnitId, string>> = {
  in: "inches",
  ft: "feet",
  sq_in: "square inches",
  sq_ft: "square feet",
  cu_in: "cubic inches",
  cu_ft: "cubic feet",
  stone: "stone",
  c: "celsius",
  f: "fahrenheit",
  mps: "meters per second",
  kph: "kilometers per hour",
  mph: "miles per hour",
  ft_s: "feet per second",
  psi: "pounds per square inch",
  mmhg: "millimeters of mercury",
  hp: "horsepower",
  hz: "hertz",
  khz: "kilohertz",
  mhz: "megahertz",
  ghz: "gigahertz",
  rpm: "revolutions per minute"
};

const unitsById = new Map<UnitId, UnitDefinition>(
  UNITS.map((unit) => [
    unit.id,
    Object.freeze({
      ...unit,
      plural: PLURALS[unit.id] ?? `${unit.label}s`,
      aliases: Object.freeze([...unit.aliases]),
      labelBn: BN_UNIT_NAMES[unit.id].label,
      symbolBn: BN_UNIT_NAMES[unit.id].symbol,
      aliasesBn: Object.freeze([...BN_UNIT_NAMES[unit.id].aliases]),
      toBaseFactor: UNIT_FACTORS[unit.id as keyof typeof UNIT_FACTORS]
    })
  ])
);
const allUnits = Object.freeze([...unitsById.values()]);
const unitsByCategory = new Map<MeasurementCategory, UnitDefinition[]>();
const aliases = new Map<string, UnitId>();

for (const unit of allUnits) {
  const bucket = unitsByCategory.get(unit.category) ?? [];
  unitsByCategory.set(unit.category, [...bucket, unit]);

  for (const name of getUnitNames(unit)) {
    aliases.set(normalizeUnitKey(name), unit.id);
  }
}

export function getUnitNames(unit: UnitDefinition): string[] {
  return [
    unit.id,
    unit.symbol,
    unit.label,
    unit.plural,
    ...unit.aliases,
    unit.labelBn,
    unit.symbolBn,
    ...(unit.aliasesBn ?? [])
  ].filter((name): name is string => typeof name === "string");
}

export function normalizeUnitKey(unit: string): string {
  return unit
    .trim()
    .toLowerCase()
    .normalize("NFC")
    .replace(/\s+/g, "-")
    .replace(/²/g, "2")
    .replace(/³/g, "3");
}

function findUnitId(unit: string): UnitId | undefined {
  if (typeof unit !== "string") return undefined;

  return aliases.get(unit) ?? aliases.get(normalizeUnitKey(unit));
}

export function resolveUnit(unit: string): UnitId {
  const resolved = findUnitId(unit);

  if (!resolved) {
    throw new UnknownUnitError(unit);
  }

  return resolved;
}

export function isKnownUnit(unit: string): boolean {
  return findUnitId(unit) !== undefined;
}

export function getUnit(unit: string): UnitDefinition {
  const resolved = resolveUnit(unit);
  const definition = unitsById.get(resolved);

  if (!definition) {
    throw new UnknownUnitError(unit);
  }

  return definition;
}

export function listCategories(): MeasurementCategory[] {
  return [...unitsByCategory.keys()];
}

export function listUnits(): UnitDefinition[] {
  return [...allUnits];
}

export function listUnitsByCategory(
  category: MeasurementCategory
): UnitDefinition[] {
  return [...(unitsByCategory.get(category) ?? [])];
}
