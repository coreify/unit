import { normalizeBanglaDigits } from "./locale";
import { getUnitIndex } from "./suggest";
import { getUnit, listUnits, normalizeUnitKey } from "./units";
import type { SearchUnitsOptions, UnitDefinition } from "../types";

const MAX_QUERY_LENGTH = 64;
const NO_MATCH = 4;

export function searchUnits(
  query: string,
  { category, limit = 10 }: SearchUnitsOptions = {}
): UnitDefinition[] {
  if (typeof query !== "string" || query.length > MAX_QUERY_LENGTH) return [];

  const key = normalizeUnitKey(normalizeBanglaDigits(query));
  const isInCategory = (unit: UnitDefinition) =>
    category === undefined || unit.category === category;
  const count = Math.max(0, limit);

  if (key === "") return listUnits().filter(isInCategory).slice(0, count);

  return getUnitIndex()
    .map(({ unit, labels }) => ({
      unit: getUnit(unit),
      rank: Math.min(...labels.map((label) => getRank(label, key)))
    }))
    .filter(({ unit, rank }) => rank < NO_MATCH && isInCategory(unit))
    .sort((a, b) => a.rank - b.rank)
    .slice(0, count)
    .map(({ unit }) => unit);
}

function getRank(label: string, key: string): number {
  if (label === key) return 0;
  if (label.startsWith(key)) return 1;
  if (label.includes(`-${key}`) || label.includes(`_${key}`)) return 2;
  return label.includes(key) ? 3 : NO_MATCH;
}
