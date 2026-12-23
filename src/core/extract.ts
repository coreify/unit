import { convert } from "./convert";
import { assertText } from "./errors";
import { FRACTION_SOURCE, expandFractions } from "./fractions";
import { normalizeBanglaDigits } from "./locale";
import { NUMBER_SOURCE, removeFloatNoise, toNumber } from "./number";
import { getUnit, isKnownUnit } from "./units";
import type { FoundMeasurement, MeasurementCategory } from "../types";

const LONGEST_UNIT = 60;
const VALUE_PATTERN = new RegExp(
  `(?:${FRACTION_SOURCE}|${NUMBER_SOURCE})`,
  "giu"
);
const ATTACHED_PATTERN = /[\p{L}\p{N}.,/-]/u;
const UNIT_PATTERN =
  /^\s?[^\s\d,;:()[\]{}!?|।]+(?:\s[^\s\d,;:()[\]{}!?|।]+){0,3}/u;
const JOINER_PATTERN = /^\s*,?\s*$/;

export function findMeasurements(
  text: string,
  { category }: { category?: MeasurementCategory } = {}
): FoundMeasurement[] {
  assertText(text);

  const source = normalizeBanglaDigits(text);
  const found: FoundMeasurement[] = [];
  let smallestUnit = "";

  for (const match of source.matchAll(VALUE_PATTERN)) {
    if (ATTACHED_PATTERN.test(source.charAt(match.index - 1))) continue;

    const end = match.index + match[0].length;
    const name = findUnitName(source.slice(end, end + LONGEST_UNIT));
    const value = toNumber(expandFractions(match[0]));

    if (!name || !Number.isFinite(value)) continue;

    const definition = getUnit(name.trim());
    if (category && definition.category !== category) continue;

    const previous = found[found.length - 1];
    const finish = end + name.length;

    if (
      previous?.category === definition.category &&
      definition.category !== "temperature" &&
      JOINER_PATTERN.test(source.slice(previous.end, match.index)) &&
      convert(1, definition.id, smallestUnit) < 1
    ) {
      previous.value = removeFloatNoise(
        previous.value + convert(value, definition.id, previous.unit)
      );
      previous.end = finish;
      previous.raw = text.slice(previous.start, finish);
    } else {
      found.push({
        value,
        unit: definition.id,
        category: definition.category,
        raw: text.slice(match.index, finish),
        start: match.index,
        end: finish
      });
    }

    smallestUnit = definition.id;
  }

  return found;
}

function findUnitName(text: string): string | undefined {
  let name = UNIT_PATTERN.exec(text)?.[0];

  while (name?.trim()) {
    const trimmed = name.replace(/[.'"”’]+$/, "");

    if (isKnownUnit(name)) return name;
    if (trimmed !== name && isKnownUnit(trimmed)) return trimmed;

    const shorter = name.replace(/\s?\S+$/, "");
    if (shorter === name) return undefined;
    name = shorter;
  }

  return undefined;
}
