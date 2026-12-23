import { normalizeBanglaDigits } from "./locale";
import { getUnitNames, listUnits, normalizeUnitKey } from "./units";
import type { UnitId, UnitSuggestion } from "../types";

export interface IndexedUnit {
  unit: UnitId;
  labels: string[];
}

const MIN_SCORE = 0.5;
const MAX_INPUT_LENGTH = 64;
let suggestionIndex: IndexedUnit[] | undefined;

export function suggestUnit(input: string, limit = 5): UnitSuggestion[] {
  if (typeof input !== "string" || input.length > MAX_INPUT_LENGTH) return [];

  const normalized = normalizeUnitKey(normalizeBanglaDigits(input));
  const candidates: UnitSuggestion[] = [];

  for (const { unit, labels } of getUnitIndex()) {
    const score = getBestScore(normalized, labels);

    if (score >= MIN_SCORE) {
      candidates.push({ unit, input, reason: "alias-distance", score });
    }
  }

  return candidates
    .sort((a, b) => b.score - a.score || (a.unit < b.unit ? -1 : 1))
    .slice(0, Math.max(0, limit));
}

export function getUnitIndex(): readonly IndexedUnit[] {
  suggestionIndex ??= listUnits().map((unit) => ({
    unit: unit.id,
    labels: [...new Set(getUnitNames(unit).map(normalizeUnitKey))]
  }));

  return suggestionIndex;
}

function getBestScore(input: string, labels: readonly string[]): number {
  let best = 0;

  for (const label of labels) {
    const longest = Math.max(input.length, label.length);
    const ceiling = 1 - Math.abs(input.length - label.length) / longest;

    if (ceiling < MIN_SCORE || ceiling <= best) continue;
    best = Math.max(best, 1 - levenshtein(input, label) / longest);
  }

  return best;
}

function levenshtein(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, index) => index);

  for (let i = 1; i <= a.length; i += 1) {
    let diagonal = row[0]!;
    row[0] = i;

    for (let j = 1; j <= b.length; j += 1) {
      const above = row[j]!;
      row[j] = Math.min(
        row[j - 1]! + 1,
        above + 1,
        diagonal + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
      diagonal = above;
    }
  }

  return row[b.length]!;
}
