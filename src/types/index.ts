export type MeasurementCategory =
  | "length"
  | "mass"
  | "area"
  | "volume"
  | "temperature"
  | "data"
  | "time"
  | "speed"
  | "pressure"
  | "energy"
  | "power"
  | "angle"
  | "frequency";

export type UnitLocale = "en" | "bn" | "en-US" | "bn-BD";

export type UnitDigitStyle = "auto" | "latin" | "native";

export type RoundingMode = "half-up" | "floor" | "ceil" | "trunc" | "expand";

export type UnitId =
  | "mm"
  | "cm"
  | "m"
  | "km"
  | "in"
  | "ft"
  | "yd"
  | "mi"
  | "mg"
  | "g"
  | "kg"
  | "tonne"
  | "oz"
  | "lb"
  | "seer"
  | "mon"
  | "sq_m"
  | "sq_km"
  | "sq_ft"
  | "acre"
  | "hectare"
  | "katha"
  | "bigha"
  | "ml"
  | "l"
  | "cu_m"
  | "tsp"
  | "tbsp"
  | "cup"
  | "pt"
  | "qt"
  | "gal"
  | "c"
  | "f"
  | "k"
  | "b"
  | "kb"
  | "mb"
  | "gb"
  | "tb"
  | "kib"
  | "mib"
  | "gib"
  | "tib"
  | "ms"
  | "s"
  | "min"
  | "h"
  | "day"
  | "week"
  | "nm"
  | "um"
  | "dm"
  | "nmi"
  | "hath"
  | "ug"
  | "carat"
  | "tola"
  | "chatak"
  | "quintal"
  | "stone"
  | "short_ton"
  | "long_ton"
  | "sq_mm"
  | "sq_cm"
  | "sq_in"
  | "sq_yd"
  | "sq_mi"
  | "decimal"
  | "cl"
  | "dl"
  | "cu_cm"
  | "cu_in"
  | "cu_ft"
  | "fl_oz"
  | "barrel"
  | "bit"
  | "kbit"
  | "mbit"
  | "gbit"
  | "pb"
  | "pib"
  | "ns"
  | "us"
  | "month"
  | "year"
  | "mps"
  | "kph"
  | "mph"
  | "ft_s"
  | "knot"
  | "pa"
  | "hpa"
  | "kpa"
  | "mpa"
  | "mbar"
  | "bar"
  | "atm"
  | "psi"
  | "mmhg"
  | "j"
  | "kj"
  | "mj"
  | "cal"
  | "kcal"
  | "wh"
  | "kwh"
  | "btu"
  | "w"
  | "kw"
  | "mw"
  | "hp"
  | "deg"
  | "rad"
  | "turn"
  | "arcmin"
  | "arcsec"
  | "hz"
  | "khz"
  | "mhz"
  | "ghz"
  | "rpm";

export interface UnitDefinition {
  id: UnitId;
  category: MeasurementCategory;
  label: string;
  plural: string;
  symbol: string;
  aliases: readonly string[];
  labelBn?: string;
  symbolBn?: string;
  aliasesBn?: readonly string[];
  toBaseFactor?: number;
  fromBase?: (value: number) => number;
  toBase?: (value: number) => number;
}

export interface Measurement {
  value: number;
  unit: UnitId;
}

export interface MeasurementLike {
  value: number;
  unit: string;
}

export type MeasurementInput = string | MeasurementLike;

export type UnitSizes = Partial<Record<UnitId, MeasurementLike>>;

export interface ConvertOptions {
  sizes?: UnitSizes;
  precision?: number;
  roundingMode?: RoundingMode;
}

export type ConversionStatus = "exact" | "rounded" | "approx";

export interface DetailedConvertOptions extends ConvertOptions {
  profile?: string;
}

export interface ConversionWarning {
  code: string;
  message: string;
}

export interface DetailedConversion {
  value: number;
  rawValue: number;
  from: UnitId;
  to: UnitId;
  category: MeasurementCategory;
  baseValue: number;
  fromFactor?: number;
  toFactor?: number;
  precision?: number;
  roundingMode?: RoundingMode;
  status: ConversionStatus;
  warnings: ConversionWarning[];
}

export interface FormatMeasurementOptions extends ConvertOptions {
  locale?: UnitLocale | string;
  digitStyle?: UnitDigitStyle;
  unitDisplay?: "symbol" | "label" | "id";
  localizeUnits?: boolean;
  maximumFractionDigits?: number;
  minimumFractionDigits?: number;
  useGrouping?: boolean;
}

export type MessageLanguage = "en" | "bn";

export type MeasurementIssueCode =
  | "required"
  | "not_text"
  | "unreadable"
  | "missing_unit"
  | "unknown_unit"
  | "wrong_category"
  | "unit_not_allowed"
  | "not_finite"
  | "too_many_decimals"
  | "too_small"
  | "too_large"
  | "not_multiple"
  | "not_integer"
  | "check_failed";

export type MeasurementIssueParams = Readonly<
  Record<string, string | number | boolean>
>;

export type MeasurementMessage =
  | string
  | ((params: MeasurementIssueParams) => string);

export type MeasurementMessages = Partial<
  Record<MeasurementIssueCode, MeasurementMessage>
>;

export interface ParseMeasurementOptions extends ConvertOptions {
  maxDecimalPlaces?: number;
  allowBanglaDigits?: boolean;
  category?: MeasurementCategory;
  min?: number;
  max?: number;
  exclusiveMin?: number;
  exclusiveMax?: number;
  step?: number;
  integer?: boolean;
  rangeUnit?: string;
  allowedUnits?: readonly string[];
  defaultUnit?: string;
  allowMixed?: boolean;
  convertTo?: string;
  check?: (measurement: ParsedMeasurement) => boolean | string;
  language?: MessageLanguage;
  messages?: MeasurementMessages;
}

export interface ParsedMeasurement {
  value: number;
  unit: UnitId;
  rawUnit: string;
  decimalPlaces: number;
}

export interface MixedMeasurement {
  terms: ParsedMeasurement[];
  category: MeasurementCategory;
  raw: string;
}

export interface BestUnitOptions extends ConvertOptions {
  candidates?: readonly string[];
  min?: number;
  max?: number;
}

export interface BestUnitResult {
  value: number;
  unit: UnitId;
  formatted: string;
}

export interface MeasurementIssue {
  code: MeasurementIssueCode;
  message: string;
  params: MeasurementIssueParams;
  path?: string;
  suggestion?: UnitId;
}

export interface MeasurementValidationResult {
  success: boolean;
  data?: ParsedMeasurement;
  issues: MeasurementIssue[];
}

export interface MeasurementSchemaOptions extends ParseMeasurementOptions {
  required?: boolean;
}

export interface StandardSchema<Input, Output> {
  readonly "~standard": {
    readonly version: 1;
    readonly vendor: string;
    readonly validate: (value: unknown) =>
      | { readonly value: Output; readonly issues?: undefined }
      | {
          readonly issues: readonly {
            readonly message: string;
            readonly path?: readonly PropertyKey[];
          }[];
        };
    readonly types?: { readonly input: Input; readonly output: Output };
  };
}

export interface MeasurementSchema extends StandardSchema<
  string,
  ParsedMeasurement | undefined
> {
  parse(input: string): ParsedMeasurement;
  validate(input: unknown): MeasurementValidationResult;
}

export type MeasurementFormFields = Record<
  string,
  MeasurementSchema | MeasurementSchemaOptions
>;

export type MeasurementFormData<Fields extends MeasurementFormFields> = {
  [Name in keyof Fields]: Fields[Name] extends
    | { required: false }
    | MeasurementSchema
    ? ParsedMeasurement | undefined
    : ParsedMeasurement;
};

export type MeasurementFormInput<Fields extends MeasurementFormFields> = {
  [Name in keyof Fields]: string;
};

export interface MeasurementFormIssue {
  path: string;
  message: string;
}

export interface MeasurementFormOptions<Fields extends MeasurementFormFields> {
  check?: (
    data: MeasurementFormData<Fields>
  ) => MeasurementFormIssue | readonly MeasurementFormIssue[] | undefined;
}

export type MeasurementFormResult<Fields extends MeasurementFormFields> =
  | { success: true; data: MeasurementFormData<Fields>; issues: [] }
  | { success: false; data?: undefined; issues: MeasurementIssue[] };

export interface MeasurementForm<
  Fields extends MeasurementFormFields
> extends StandardSchema<
  MeasurementFormInput<Fields>,
  MeasurementFormData<Fields>
> {
  validate(values: unknown): MeasurementFormResult<Fields>;
}

export interface ArithmeticOptions extends ConvertOptions {
  to?: string;
}

export interface MeasurementRange {
  min: number;
  max: number;
  unit: UnitId;
  category: MeasurementCategory;
  raw: string;
}

export interface FoundMeasurement extends Measurement {
  category: MeasurementCategory;
  raw: string;
  start: number;
  end: number;
}

export interface SearchUnitsOptions {
  category?: MeasurementCategory;
  limit?: number;
}

export interface UnitSuggestion {
  unit: UnitId;
  input: string;
  reason: "alias-distance";
  score: number;
}
