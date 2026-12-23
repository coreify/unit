import type { UnitDefinition } from "../types";

export const UNITS = [
  {
    id: "mm",
    category: "length",
    label: "millimeter",
    symbol: "mm",
    aliases: ["millimeter", "millimeters"]
  },
  {
    id: "cm",
    category: "length",
    label: "centimeter",
    symbol: "cm",
    aliases: ["centimeter", "centimeters"]
  },
  {
    id: "m",
    category: "length",
    label: "meter",
    symbol: "m",
    aliases: ["meter", "meters", "metre", "metres"]
  },
  {
    id: "km",
    category: "length",
    label: "kilometer",
    symbol: "km",
    aliases: ["kilometer", "kilometers", "kilometre", "kilometres"]
  },
  {
    id: "in",
    category: "length",
    label: "inch",
    symbol: "in",
    aliases: ["inch", "inches", '"', "″", "”", "''"]
  },
  {
    id: "ft",
    category: "length",
    label: "foot",
    symbol: "ft",
    aliases: ["foot", "feet", "'", "′", "’"]
  },
  {
    id: "yd",
    category: "length",
    label: "yard",
    symbol: "yd",
    aliases: ["yard", "yards"]
  },
  {
    id: "mi",
    category: "length",
    label: "mile",
    symbol: "mi",
    aliases: ["mile", "miles"]
  },
  {
    id: "mg",
    category: "mass",
    label: "milligram",
    symbol: "mg",
    aliases: ["milligram", "milligrams"]
  },
  {
    id: "g",
    category: "mass",
    label: "gram",
    symbol: "g",
    aliases: ["gram", "grams"]
  },
  {
    id: "kg",
    category: "mass",
    label: "kilogram",
    symbol: "kg",
    aliases: ["kilogram", "kilograms", "kilo", "kilos"]
  },
  {
    id: "tonne",
    category: "mass",
    label: "tonne",
    symbol: "t",
    aliases: ["tonne", "tonnes", "metric-ton", "metric-tonne"]
  },
  {
    id: "oz",
    category: "mass",
    label: "ounce",
    symbol: "oz",
    aliases: ["ounce", "ounces"]
  },
  {
    id: "lb",
    category: "mass",
    label: "pound",
    symbol: "lb",
    aliases: ["pound", "pounds", "lbs"]
  },
  {
    id: "seer",
    category: "mass",
    label: "seer",
    symbol: "seer",
    aliases: ["ser"]
  },
  {
    id: "mon",
    category: "mass",
    label: "mon",
    symbol: "mon",
    aliases: ["maund", "mound"]
  },
  {
    id: "sq_m",
    category: "area",
    label: "square meter",
    symbol: "m2",
    aliases: ["sqm", "sq-m", "square-meter", "square-meters", "m2"]
  },
  {
    id: "sq_km",
    category: "area",
    label: "square kilometer",
    symbol: "km2",
    aliases: ["sqkm", "sq-km", "square-kilometer", "square-kilometers", "km2"]
  },
  {
    id: "sq_ft",
    category: "area",
    label: "square foot",
    symbol: "ft2",
    aliases: ["sqft", "sq-ft", "square-foot", "square-feet", "ft2"]
  },
  {
    id: "acre",
    category: "area",
    label: "acre",
    symbol: "acre",
    aliases: ["acres"]
  },
  {
    id: "hectare",
    category: "area",
    label: "hectare",
    symbol: "ha",
    aliases: ["ha", "hectares"]
  },
  {
    id: "katha",
    category: "area",
    label: "katha",
    symbol: "katha",
    aliases: ["kattha", "kathas"]
  },
  {
    id: "bigha",
    category: "area",
    label: "bigha",
    symbol: "bigha",
    aliases: ["bighas"]
  },
  {
    id: "ml",
    category: "volume",
    label: "milliliter",
    symbol: "ml",
    aliases: ["milliliter", "milliliters", "millilitre", "millilitres"]
  },
  {
    id: "l",
    category: "volume",
    label: "liter",
    symbol: "l",
    aliases: ["liter", "liters", "litre", "litres"]
  },
  {
    id: "cu_m",
    category: "volume",
    label: "cubic meter",
    symbol: "m3",
    aliases: ["cu-m", "cubic-meter", "cubic-meters", "m3"]
  },
  {
    id: "tsp",
    category: "volume",
    label: "teaspoon",
    symbol: "tsp",
    aliases: ["teaspoon", "teaspoons"]
  },
  {
    id: "tbsp",
    category: "volume",
    label: "tablespoon",
    symbol: "tbsp",
    aliases: ["tablespoon", "tablespoons"]
  },
  {
    id: "cup",
    category: "volume",
    label: "cup",
    symbol: "cup",
    aliases: ["cups"]
  },
  {
    id: "pt",
    category: "volume",
    label: "pint",
    symbol: "pt",
    aliases: ["pint", "pints"]
  },
  {
    id: "qt",
    category: "volume",
    label: "quart",
    symbol: "qt",
    aliases: ["quart", "quarts"]
  },
  {
    id: "gal",
    category: "volume",
    label: "gallon",
    symbol: "gal",
    aliases: ["gallon", "gallons"]
  },
  {
    id: "c",
    category: "temperature",
    label: "celsius",
    symbol: "C",
    aliases: ["celsius", "centigrade", "°c"]
  },
  {
    id: "f",
    category: "temperature",
    label: "fahrenheit",
    symbol: "F",
    aliases: ["fahrenheit", "°f"]
  },
  {
    id: "k",
    category: "temperature",
    label: "kelvin",
    symbol: "K",
    aliases: ["kelvin"]
  },
  {
    id: "b",
    category: "data",
    label: "byte",
    symbol: "B",
    aliases: ["byte", "bytes"]
  },
  {
    id: "kb",
    category: "data",
    label: "kilobyte",
    symbol: "KB",
    aliases: ["kilobyte", "kilobytes"]
  },
  {
    id: "mb",
    category: "data",
    label: "megabyte",
    symbol: "MB",
    aliases: ["megabyte", "megabytes"]
  },
  {
    id: "gb",
    category: "data",
    label: "gigabyte",
    symbol: "GB",
    aliases: ["gigabyte", "gigabytes"]
  },
  {
    id: "tb",
    category: "data",
    label: "terabyte",
    symbol: "TB",
    aliases: ["terabyte", "terabytes"]
  },
  {
    id: "kib",
    category: "data",
    label: "kibibyte",
    symbol: "KiB",
    aliases: ["kibibyte", "kibibytes"]
  },
  {
    id: "mib",
    category: "data",
    label: "mebibyte",
    symbol: "MiB",
    aliases: ["mebibyte", "mebibytes"]
  },
  {
    id: "gib",
    category: "data",
    label: "gibibyte",
    symbol: "GiB",
    aliases: ["gibibyte", "gibibytes"]
  },
  {
    id: "tib",
    category: "data",
    label: "tebibyte",
    symbol: "TiB",
    aliases: ["tebibyte", "tebibytes"]
  },
  {
    id: "ms",
    category: "time",
    label: "millisecond",
    symbol: "ms",
    aliases: ["millisecond", "milliseconds"]
  },
  {
    id: "s",
    category: "time",
    label: "second",
    symbol: "s",
    aliases: ["second", "seconds", "sec", "secs"]
  },
  {
    id: "min",
    category: "time",
    label: "minute",
    symbol: "min",
    aliases: ["minute", "minutes"]
  },
  {
    id: "h",
    category: "time",
    label: "hour",
    symbol: "h",
    aliases: ["hour", "hours", "hr", "hrs"]
  },
  {
    id: "day",
    category: "time",
    label: "day",
    symbol: "d",
    aliases: ["days", "d"]
  },
  {
    id: "week",
    category: "time",
    label: "week",
    symbol: "wk",
    aliases: ["weeks", "wk", "wks"]
  },
  {
    id: "nm",
    category: "length",
    label: "nanometer",
    symbol: "nm",
    aliases: []
  },
  {
    id: "um",
    category: "length",
    label: "micrometer",
    symbol: "µm",
    aliases: ["micron", "microns", "μm"]
  },
  {
    id: "dm",
    category: "length",
    label: "decimeter",
    symbol: "dm",
    aliases: ["decimetre", "decimetres"]
  },
  {
    id: "nmi",
    category: "length",
    label: "nautical mile",
    symbol: "nmi",
    aliases: []
  },
  {
    id: "hath",
    category: "length",
    label: "hath",
    symbol: "hath",
    aliases: ["haath", "hat"]
  },
  {
    id: "ug",
    category: "mass",
    label: "microgram",
    symbol: "µg",
    aliases: ["μg", "mcg"]
  },
  { id: "carat", category: "mass", label: "carat", symbol: "ct", aliases: [] },
  {
    id: "tola",
    category: "mass",
    label: "tola",
    symbol: "tola",
    aliases: ["bhori", "bhoris", "vori"]
  },
  {
    id: "chatak",
    category: "mass",
    label: "chatak",
    symbol: "chatak",
    aliases: ["chhatak", "chotak"]
  },
  {
    id: "quintal",
    category: "mass",
    label: "quintal",
    symbol: "quintal",
    aliases: []
  },
  {
    id: "stone",
    category: "mass",
    label: "stone",
    symbol: "st",
    aliases: ["stones"]
  },
  {
    id: "short_ton",
    category: "mass",
    label: "short ton",
    symbol: "short ton",
    aliases: ["us-ton", "us-tons"]
  },
  {
    id: "long_ton",
    category: "mass",
    label: "long ton",
    symbol: "long ton",
    aliases: ["imperial-ton", "imperial-tons"]
  },
  {
    id: "sq_mm",
    category: "area",
    label: "square millimeter",
    symbol: "mm2",
    aliases: ["sqmm", "sq-mm"]
  },
  {
    id: "sq_cm",
    category: "area",
    label: "square centimeter",
    symbol: "cm2",
    aliases: ["sqcm", "sq-cm"]
  },
  {
    id: "sq_in",
    category: "area",
    label: "square inch",
    symbol: "in2",
    aliases: ["sqin", "sq-in"]
  },
  {
    id: "sq_yd",
    category: "area",
    label: "square yard",
    symbol: "yd2",
    aliases: ["sqyd", "sq-yd"]
  },
  {
    id: "sq_mi",
    category: "area",
    label: "square mile",
    symbol: "mi2",
    aliases: ["sqmi", "sq-mi"]
  },
  {
    id: "decimal",
    category: "area",
    label: "decimal",
    symbol: "decimal",
    aliases: ["dismil", "shotok", "shotangsho", "satak"]
  },
  {
    id: "cl",
    category: "volume",
    label: "centiliter",
    symbol: "cl",
    aliases: ["centilitre", "centilitres"]
  },
  {
    id: "dl",
    category: "volume",
    label: "deciliter",
    symbol: "dl",
    aliases: ["decilitre", "decilitres"]
  },
  {
    id: "cu_cm",
    category: "volume",
    label: "cubic centimeter",
    symbol: "cm3",
    aliases: ["cc", "cu-cm"]
  },
  {
    id: "cu_in",
    category: "volume",
    label: "cubic inch",
    symbol: "in3",
    aliases: ["cu-in"]
  },
  {
    id: "cu_ft",
    category: "volume",
    label: "cubic foot",
    symbol: "ft3",
    aliases: ["cu-ft", "cft"]
  },
  {
    id: "fl_oz",
    category: "volume",
    label: "fluid ounce",
    symbol: "fl oz",
    aliases: ["floz"]
  },
  {
    id: "barrel",
    category: "volume",
    label: "barrel",
    symbol: "bbl",
    aliases: []
  },
  { id: "bit", category: "data", label: "bit", symbol: "bit", aliases: [] },
  {
    id: "kbit",
    category: "data",
    label: "kilobit",
    symbol: "kbit",
    aliases: []
  },
  {
    id: "mbit",
    category: "data",
    label: "megabit",
    symbol: "Mbit",
    aliases: []
  },
  {
    id: "gbit",
    category: "data",
    label: "gigabit",
    symbol: "Gbit",
    aliases: []
  },
  { id: "pb", category: "data", label: "petabyte", symbol: "PB", aliases: [] },
  {
    id: "pib",
    category: "data",
    label: "pebibyte",
    symbol: "PiB",
    aliases: []
  },
  {
    id: "ns",
    category: "time",
    label: "nanosecond",
    symbol: "ns",
    aliases: ["nanosec"]
  },
  {
    id: "us",
    category: "time",
    label: "microsecond",
    symbol: "µs",
    aliases: ["μs", "microsec"]
  },
  {
    id: "month",
    category: "time",
    label: "month",
    symbol: "mo",
    aliases: ["mth"]
  },
  {
    id: "year",
    category: "time",
    label: "year",
    symbol: "yr",
    aliases: ["y", "yrs"]
  },
  {
    id: "mps",
    category: "speed",
    label: "meter per second",
    symbol: "m/s",
    aliases: ["metre-per-second", "metres-per-second"]
  },
  {
    id: "kph",
    category: "speed",
    label: "kilometer per hour",
    symbol: "km/h",
    aliases: ["kmh", "kmph", "kilometre-per-hour", "kilometres-per-hour"]
  },
  {
    id: "mph",
    category: "speed",
    label: "mile per hour",
    symbol: "mph",
    aliases: ["mi/h"]
  },
  {
    id: "ft_s",
    category: "speed",
    label: "foot per second",
    symbol: "ft/s",
    aliases: []
  },
  {
    id: "knot",
    category: "speed",
    label: "knot",
    symbol: "kn",
    aliases: ["kt", "kts"]
  },
  {
    id: "pa",
    category: "pressure",
    label: "pascal",
    symbol: "Pa",
    aliases: []
  },
  {
    id: "hpa",
    category: "pressure",
    label: "hectopascal",
    symbol: "hPa",
    aliases: []
  },
  {
    id: "kpa",
    category: "pressure",
    label: "kilopascal",
    symbol: "kPa",
    aliases: []
  },
  {
    id: "mpa",
    category: "pressure",
    label: "megapascal",
    symbol: "MPa",
    aliases: []
  },
  {
    id: "mbar",
    category: "pressure",
    label: "millibar",
    symbol: "mbar",
    aliases: []
  },
  { id: "bar", category: "pressure", label: "bar", symbol: "bar", aliases: [] },
  {
    id: "atm",
    category: "pressure",
    label: "atmosphere",
    symbol: "atm",
    aliases: []
  },
  {
    id: "psi",
    category: "pressure",
    label: "pound per square inch",
    symbol: "psi",
    aliases: []
  },
  {
    id: "mmhg",
    category: "pressure",
    label: "millimeter of mercury",
    symbol: "mmHg",
    aliases: []
  },
  { id: "j", category: "energy", label: "joule", symbol: "J", aliases: [] },
  {
    id: "kj",
    category: "energy",
    label: "kilojoule",
    symbol: "kJ",
    aliases: []
  },
  {
    id: "mj",
    category: "energy",
    label: "megajoule",
    symbol: "MJ",
    aliases: []
  },
  {
    id: "cal",
    category: "energy",
    label: "calorie",
    symbol: "cal",
    aliases: []
  },
  {
    id: "kcal",
    category: "energy",
    label: "kilocalorie",
    symbol: "kcal",
    aliases: []
  },
  {
    id: "wh",
    category: "energy",
    label: "watt hour",
    symbol: "Wh",
    aliases: []
  },
  {
    id: "kwh",
    category: "energy",
    label: "kilowatt hour",
    symbol: "kWh",
    aliases: []
  },
  {
    id: "btu",
    category: "energy",
    label: "British thermal unit",
    symbol: "BTU",
    aliases: []
  },
  { id: "w", category: "power", label: "watt", symbol: "W", aliases: [] },
  { id: "kw", category: "power", label: "kilowatt", symbol: "kW", aliases: [] },
  { id: "mw", category: "power", label: "megawatt", symbol: "MW", aliases: [] },
  {
    id: "hp",
    category: "power",
    label: "horsepower",
    symbol: "hp",
    aliases: []
  },
  { id: "deg", category: "angle", label: "degree", symbol: "°", aliases: [] },
  { id: "rad", category: "angle", label: "radian", symbol: "rad", aliases: [] },
  {
    id: "turn",
    category: "angle",
    label: "turn",
    symbol: "turn",
    aliases: ["revolution", "revolutions"]
  },
  {
    id: "arcmin",
    category: "angle",
    label: "arcminute",
    symbol: "arcmin",
    aliases: []
  },
  {
    id: "arcsec",
    category: "angle",
    label: "arcsecond",
    symbol: "arcsec",
    aliases: []
  },
  {
    id: "hz",
    category: "frequency",
    label: "hertz",
    symbol: "Hz",
    aliases: []
  },
  {
    id: "khz",
    category: "frequency",
    label: "kilohertz",
    symbol: "kHz",
    aliases: []
  },
  {
    id: "mhz",
    category: "frequency",
    label: "megahertz",
    symbol: "MHz",
    aliases: []
  },
  {
    id: "ghz",
    category: "frequency",
    label: "gigahertz",
    symbol: "GHz",
    aliases: []
  },
  {
    id: "rpm",
    category: "frequency",
    label: "revolution per minute",
    symbol: "rpm",
    aliases: ["rev/min"]
  }
] as const satisfies readonly Omit<UnitDefinition, "toBaseFactor" | "plural">[];

export const UNIT_FACTORS = {
  mm: 0.001,
  cm: 0.01,
  m: 1,
  km: 1000,
  in: 0.0254,
  ft: 0.3048,
  yd: 0.9144,
  mi: 1609.344,
  mg: 0.000001,
  g: 0.001,
  kg: 1,
  tonne: 1000,
  oz: 0.028349523125,
  lb: 0.45359237,
  seer: 0.933105,
  mon: 37.3242,
  sq_m: 1,
  sq_km: 1_000_000,
  sq_ft: 0.09290304,
  acre: 4046.8564224,
  hectare: 10000,
  katha: 66.8901888,
  bigha: 1337.803776,
  ml: 0.001,
  l: 1,
  cu_m: 1000,
  tsp: 0.00492892159375,
  tbsp: 0.01478676478125,
  cup: 0.2365882365,
  pt: 0.473176473,
  qt: 0.946352946,
  gal: 3.785411784,
  b: 1,
  kb: 1000,
  mb: 1_000_000,
  gb: 1_000_000_000,
  tb: 1_000_000_000_000,
  kib: 1024,
  mib: 1_048_576,
  gib: 1_073_741_824,
  tib: 1_099_511_627_776,
  ms: 1,
  s: 1000,
  min: 60_000,
  h: 3_600_000,
  day: 86_400_000,
  week: 604_800_000,
  nm: 1e-9,
  um: 1e-6,
  dm: 0.1,
  nmi: 1852,
  hath: 0.4572,
  ug: 1e-9,
  carat: 0.0002,
  tola: 0.0116638125,
  chatak: 0.0583190625,
  quintal: 100,
  stone: 6.35029318,
  short_ton: 907.18474,
  long_ton: 1016.0469088,
  sq_mm: 1e-6,
  sq_cm: 0.0001,
  sq_in: 0.00064516,
  sq_yd: 0.83612736,
  sq_mi: 2589988.110336,
  decimal: 40.468564224,
  cl: 0.01,
  dl: 0.1,
  cu_cm: 0.001,
  cu_in: 0.016387064,
  cu_ft: 28.316846592,
  fl_oz: 0.0295735295625,
  barrel: 158.987294928,
  bit: 0.125,
  kbit: 125,
  mbit: 125000,
  gbit: 125000000,
  pb: 1000000000000000,
  pib: 1125899906842624,
  ns: 1e-6,
  us: 0.001,
  month: 2629746000,
  year: 31556952000,
  mps: 1,
  kph: 1 / 3.6,
  mph: 0.44704,
  ft_s: 0.3048,
  knot: 1852 / 3600,
  pa: 1,
  hpa: 100,
  kpa: 1000,
  mpa: 1000000,
  mbar: 100,
  bar: 100000,
  atm: 101325,
  psi: 6894.757293168361,
  mmhg: 133.322387415,
  j: 1,
  kj: 1000,
  mj: 1000000,
  cal: 4.184,
  kcal: 4184,
  wh: 3600,
  kwh: 3600000,
  btu: 1055.05585262,
  w: 1,
  kw: 1000,
  mw: 1000000,
  hp: 745.6998715822702,
  deg: 1,
  rad: 57.29577951308232,
  turn: 360,
  arcmin: 1 / 60,
  arcsec: 1 / 3600,
  hz: 1,
  khz: 1000,
  mhz: 1000000,
  ghz: 1000000000,
  rpm: 1 / 60
} as const;
