import { applyPrecision, settle, convert } from "./convert";
import { InvalidMeasurementError, assertText } from "./errors";
import {
  NUMBER_SOURCE,
  countDecimalPlaces,
  normalizeInput,
  toNumber
} from "./number";
import { shorten } from "./text";
import { getUnit, isKnownUnit } from "./units";
import type {
  ConvertOptions,
  MixedMeasurement,
  ParsedMeasurement
} from "../types";

const TERM_PATTERN = new RegExp(
  `(${NUMBER_SOURCE})\\s*([^\\d\\s+,-]+(?:\\s+[^\\d\\s+,-]+)*)\\s*(?:,\\s*(?=[+-]?[\\d.]))?`,
  "giy"
);

function invalidMixedMeasurement(input: string): InvalidMeasurementError {
  return new InvalidMeasurementError(
    `Could not read "${shorten(input)}" as a mixed measurement. Use a format like "5 ft 7 in" or "1 kg 250 g".`,
    "unreadable"
  );
}

export function parseMixedMeasurement(input: string): MixedMeasurement {
  assertText(input);

  const text = normalizeInput(input);
  const terms: ParsedMeasurement[] = [];
  const isNegative = text.startsWith("-");
  let category: MixedMeasurement["category"] | undefined;
  let cursor = 0;

  for (const match of text.matchAll(TERM_PATTERN)) {
    const [term, valueText = "", rawUnit = ""] = match;
    const value = toNumber(valueText);
    cursor = match.index + term.length;

    if (!Number.isFinite(value)) {
      throw new InvalidMeasurementError(
        `Value "${shorten(valueText)}" is not a valid number in "${shorten(input)}".`
      );
    }

    if (!isKnownUnit(rawUnit)) throw invalidMixedMeasurement(input);

    const definition = getUnit(rawUnit);

    if (definition.category === "temperature") {
      throw new InvalidMeasurementError(
        'Mixed measurements do not support temperature units. Use a single temperature like "32 F".'
      );
    }

    category ??= definition.category;

    if (definition.category !== category) {
      throw new InvalidMeasurementError(
        `Mixed measurement "${shorten(input)}" uses different unit categories. Keep all parts in the same category.`
      );
    }

    terms.push({
      value: isNegative && !/^[+-]/.test(valueText) ? -value : value,
      unit: definition.id,
      rawUnit,
      decimalPlaces: countDecimalPlaces(valueText)
    });
  }

  if (!category || cursor !== text.length) {
    throw invalidMixedMeasurement(input);
  }

  return { terms, category, raw: input };
}

export function normalizeMixedMeasurement(
  input: string,
  to: string,
  options: ConvertOptions = {}
): number {
  const mixed = parseMixedMeasurement(input);
  const target = getUnit(to);

  if (target.category !== mixed.category) {
    throw new InvalidMeasurementError(
      `Target unit "${shorten(to)}" must measure ${mixed.category} to match "${shorten(input)}".`
    );
  }

  const total = mixed.terms.reduce(
    (sum, term) =>
      sum +
      convert(term.value, term.unit, target.id, {
        ...(options.sizes && { sizes: options.sizes })
      }),
    0
  );

  return applyPrecision(settle(total), options);
}
