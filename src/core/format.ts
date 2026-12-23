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
  if (!Number.isFinite(value)) {
    throw new InvalidMeasurementError("value must be a finite number");
  }

  const definition = getUnit(unit);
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
    })
  });
  const rounded =
    options.roundingMode === undefined || maximumFractionDigits === undefined
      ? value
      : applyPrecision(value, {
          precision: maximumFractionDigits,
          roundingMode: options.roundingMode
        });
  const valueText = formatter.format(rounded);

  return `${useNativeDigits ? toBanglaDigits(valueText) : valueText} ${getUnitDisplay(definition, options)}`;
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
    options.maximumSignificantDigits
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

function getUnitDisplay(
  unit: UnitDefinition,
  options: FormatMeasurementOptions
): string {
  const useBangla =
    options.localizeUnits === true && isBanglaLocale(options.locale);

  if (options.unitDisplay === "label") {
    return useBangla ? (unit.labelBn ?? unit.label) : unit.label;
  }
  if (options.unitDisplay === "id") return unit.id;
  return useBangla ? (unit.symbolBn ?? unit.symbol) : unit.symbol;
}
