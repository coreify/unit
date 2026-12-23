import { applyPrecision } from "./convert";
import { InvalidMeasurementError } from "./errors";
import {
  isBanglaLocale,
  shouldUseNativeDigits,
  toBanglaDigits
} from "./locale";
import { shorten } from "./text";
import { getUnit } from "./units";
import type { FormatMeasurementOptions, UnitDefinition } from "../types";

const MAX_CACHED_FORMATTERS = 50;
const SMALLEST_DEFAULT_VALUE = 0.0005;
const SMALL_VALUE_DIGITS = 3;
const formatterCache = new Map<string, Intl.NumberFormat>();

export function formatMeasurement(
  value: number,
  unit: string,
  options: FormatMeasurementOptions = {}
): string {
  const definition = getUnit(unit);
  const number = formatNumber(value, options);

  return definition.symbol === "°" && !isUnitNamed(options)
    ? `${number}°`
    : `${number} ${getUnitDisplay(definition, options, value)}`;
}

function isUnitNamed(options: FormatMeasurementOptions): boolean {
  return (
    options.unitDisplay === "label" ||
    options.unitDisplay === "id" ||
    (options.localizeUnits === true && isBanglaLocale(options.locale))
  );
}

export function formatNumber(
  value: number,
  options: FormatMeasurementOptions
): string {
  if (!Number.isFinite(value)) {
    throw new InvalidMeasurementError("value must be a finite number");
  }

  const maximumFractionDigits =
    options.maximumFractionDigits ?? options.precision;
  const useNativeDigits = shouldUseNativeDigits(
    options.locale,
    options.digitStyle
  );
  const formatter = getFormatter(getNumberLocale(options, useNativeDigits), {
    ...(maximumFractionDigits !== undefined && { maximumFractionDigits }),
    ...(options.minimumFractionDigits !== undefined && {
      minimumFractionDigits: options.minimumFractionDigits
    }),
    ...(needsSignificantDigits(value, maximumFractionDigits, options) && {
      maximumSignificantDigits: SMALL_VALUE_DIGITS
    }),
    ...(options.useGrouping === false && { useGrouping: false })
  });
  const rounded =
    options.roundingMode === undefined || maximumFractionDigits === undefined
      ? value
      : applyPrecision(value, {
          precision: maximumFractionDigits,
          roundingMode: options.roundingMode
        });
  const valueText = formatter.format(rounded);

  return useNativeDigits ? toBanglaDigits(valueText) : valueText;
}

function getNumberLocale(
  { locale, digitStyle }: FormatMeasurementOptions,
  useNativeDigits: boolean
): string | undefined {
  if (useNativeDigits) return "bn-BD";
  return digitStyle === "latin" && isBanglaLocale(locale) ? "en-US" : locale;
}

function needsSignificantDigits(
  value: number,
  maximumFractionDigits: number | undefined,
  options: FormatMeasurementOptions
): boolean {
  return (
    value !== 0 &&
    Math.abs(value) < SMALLEST_DEFAULT_VALUE &&
    maximumFractionDigits === undefined &&
    options.minimumFractionDigits === undefined
  );
}

function getFormatter(
  locale: string | undefined,
  options: Intl.NumberFormatOptions
): Intl.NumberFormat {
  const key = [
    locale,
    options.maximumFractionDigits,
    options.minimumFractionDigits,
    options.maximumSignificantDigits,
    options.useGrouping
  ].join("|");
  const cached = formatterCache.get(key);

  if (cached) return cached;

  const formatter = createFormatter(locale, options);

  if (formatterCache.size >= MAX_CACHED_FORMATTERS) {
    for (const oldest of formatterCache.keys()) {
      formatterCache.delete(oldest);
      break;
    }
  }

  formatterCache.set(key, formatter);
  return formatter;
}

function createFormatter(
  locale: string | undefined,
  options: Intl.NumberFormatOptions
): Intl.NumberFormat {
  try {
    return new Intl.NumberFormat(locale, options);
  } catch {
    throw new InvalidMeasurementError(
      `Could not format with locale "${shorten(locale)}" and these fraction digits. Use a locale like "en-US" or "bn-BD", and keep minimumFractionDigits at or below maximumFractionDigits.`
    );
  }
}

export function getUnitDisplay(
  unit: UnitDefinition,
  options: FormatMeasurementOptions,
  value: number
): string {
  const useBangla =
    options.localizeUnits === true && isBanglaLocale(options.locale);

  if (options.unitDisplay === "label") {
    if (useBangla) return unit.labelBn ?? unit.label;
    return Math.abs(value) === 1 ? unit.label : unit.plural;
  }
  if (options.unitDisplay === "id") return unit.id;
  return useBangla ? (unit.symbolBn ?? unit.symbol) : unit.symbol;
}
