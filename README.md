<div align="center">

<img src="https://raw.githubusercontent.com/coreify/unit/main/.github/images/icon.png" alt="" width="96" height="96">

# Unit

Read measurements the way people write them.<br>
Turn text like `5 ft 7 in` or `২ মি ৩০ সেমি` into one checked number, in the unit you need. For JavaScript and TypeScript.

[![npm](https://img.shields.io/npm/v/@coreify/unit?color=17694b&labelColor=071411)](https://www.npmjs.com/package/@coreify/unit)
[![CI](https://img.shields.io/github/actions/workflow/status/coreify/unit/ci.yml?branch=main&label=tests&labelColor=071411)](https://github.com/coreify/unit/actions/workflows/ci.yml)
[![License](https://img.shields.io/npm/l/@coreify/unit?color=17694b&labelColor=071411)](https://github.com/coreify/unit/blob/main/LICENSE)

[Website](https://unit.js.org) · [Get started](https://unit.js.org/docs/getting-started) · [Reference](https://unit.js.org/docs/reference) · [Changelog](https://github.com/coreify/unit/blob/main/CHANGELOG.md)

</div>

## Several units, one number

Heights, weights and plots of land often come in two parts, in English or Bangla. Unit adds them up in the unit you choose. [Try it on the website](https://unit.js.org).

<img src="https://raw.githubusercontent.com/coreify/unit/main/.github/images/reader.png" alt="Typing 5 ft 7 in gives 170.18 cm, marked on a ruler with centimeters and feet, above the code that produced it" width="800">

## Tell people what to fix

Give a form field its rules once. Every refusal comes with a sentence you can show under the input, in English or Bangla. [Try the rules](https://unit.js.org/docs/validation). This field takes 1 to 100 kg with two decimals.

<img src="https://raw.githubusercontent.com/coreify/unit/main/.github/images/rules.png" alt="12.5 kg is accepted. 99 tonne, 2.125 kg and 5 ft are each refused with a sentence that says why" width="800">

## Quick start

```bash
npm install @coreify/unit
```

```ts
import {
  convert,
  createMeasurementSchema,
  formatBest,
  formatMeasurement,
  formatMixed,
  multiplyMeasurements,
  normalizeMixedMeasurement,
  parseMeasurement
} from "@coreify/unit";

normalizeMixedMeasurement("5 ft 7 in", "cm");
// 170.18

formatMixed(170.18, "cm", ["ft", "in"]);
// "5 ft 7 in"

parseMeasurement("১২.৫০ কেজি");
// { value: 12.5, unit: "kg", rawUnit: "কেজি", decimalPlaces: 2 }

convert(98.6, "f", "c");
// 37

formatBest(1532, "m");
// "1.532 km"

multiplyMeasurements("12 ft", "10 ft", { to: "sq_ft" });
// { value: 120, unit: "sq_ft" }

formatMeasurement(12.5, "kg", { locale: "bn-BD", localizeUnits: true });
// "১২.৫ কেজি"

const weight = createMeasurementSchema({
  category: "mass",
  min: 1,
  max: 100,
  rangeUnit: "kg",
  maxDecimalPlaces: 2
});

weight.validate("99 tonne").issues[0]?.message;
// "Value must be at most 100 kg. Received 99 tonne."
```

## And the rest

| Feature                    | Details                                                                                                                                              |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Fractions**              | [`5 1/2 in`, `1½ cups` and `5'7"`](https://unit.js.org/docs/reading) are read as they are                                                            |
| **Ranges**                 | [`parseRange()`](https://unit.js.org/docs/reading/ranges) reads `10-12 ft` and `5 kg ± 20 g`                                                         |
| **Text**                   | [`findMeasurements()`](https://unit.js.org/docs/reading/finding-in-text) finds every measurement in a sentence                                       |
| **Typos and pickers**      | [`suggestUnit("kilogrm")`](https://unit.js.org/docs/reading/typos-and-search) finds `kg`, and `searchUnits()` works while someone types              |
| **Whole forms**            | [`createMeasurementForm()`](https://unit.js.org/docs/validation/forms) checks fields together and names the wrong one                                |
| **Form libraries**         | Schemas follow Standard Schema, so [React Hook Form, TanStack Form and tRPC](https://unit.js.org/docs/validation/form-libraries) take them directly  |
| **Arithmetic**             | [Add, scale, multiply, divide and sort](https://unit.js.org/docs/conversion/arithmetic) measurements                                                 |
| **Readable units**         | [`formatBest()`](https://unit.js.org/docs/conversion/readable-units) turns 7,200,000 ms into 2 h                                                     |
| **Rounding you control**   | [Five rounding modes](https://unit.js.org/docs/conversion/rounding). Nothing is rounded until you ask                                                |
| **A record of the change** | [`convertDetailed()`](https://unit.js.org/docs/conversion/details-and-warnings) keeps the original value and warns about units that differ by region |
| **Bangla**                 | [Digits, unit names, or both](https://unit.js.org/docs/formatting/bangla). Input in Bangla always works                                              |

Unit works in browsers and in Node.js 18 or higher, with `import` or `require`. It installs no other packages and makes no network requests.

## Units

122 units in 13 categories. Each one works by id, symbol, English name or Bangla name.

| Category    | Ids                                                                                                                |
| ----------- | ------------------------------------------------------------------------------------------------------------------ |
| Length      | `nm` `um` `mm` `cm` `in` `dm` `ft` `hath` `yd` `m` `km` `mi` `nmi`                                                 |
| Mass        | `ug` `mg` `carat` `g` `tola` `oz` `chatak` `lb` `seer` `kg` `stone` `mon` `quintal` `short_ton` `tonne` `long_ton` |
| Area        | `sq_mm` `sq_cm` `sq_in` `sq_ft` `sq_yd` `sq_m` `decimal` `katha` `bigha` `acre` `hectare` `sq_km` `sq_mi`          |
| Volume      | `ml` `cu_cm` `tsp` `cl` `tbsp` `cu_in` `fl_oz` `dl` `cup` `pt` `qt` `l` `gal` `cu_ft` `barrel` `cu_m`              |
| Temperature | `c` `f` `k`                                                                                                        |
| Data        | `bit` `b` `kbit` `kb` `kib` `mbit` `mb` `mib` `gbit` `gb` `gib` `tb` `tib` `pb` `pib`                              |
| Time        | `ns` `us` `ms` `s` `min` `h` `day` `week` `month` `year`                                                           |
| Speed       | `kph` `ft_s` `mph` `knot` `mps`                                                                                    |
| Pressure    | `pa` `hpa` `mbar` `mmhg` `kpa` `psi` `bar` `atm` `mpa`                                                             |
| Energy      | `j` `cal` `kj` `btu` `wh` `kcal` `mj` `kwh`                                                                        |
| Power       | `w` `hp` `kw` `mw`                                                                                                 |
| Angle       | `arcsec` `arcmin` `deg` `rad` `turn`                                                                               |
| Frequency   | `rpm` `hz` `khz` `mhz` `ghz`                                                                                       |

## Before you rely on it

- **`min` and `max`** look at the number as typed. Set `rangeUnit` too, or a `max` of 100 also accepts `99 tonne`.
- **Land units** differ by region. A bigha is 14,400 square feet here, and a katha is 720. Pass [`sizes`](https://unit.js.org/docs/units/regional-units) to use your own.
- **Commas** group thousands. `1,234 kg` works, and `1,5 kg` is refused.
- **Data units** are bytes, never bits. `5 Mb` is read as 5 megabytes. Write `5 Mbit` for megabits.
- **Spoons, cups and gallons** are US sizes.
- **Months and years** are average lengths. Use a date library for real dates.
- **Error messages** repeat part of what the person typed. Escape them if you build HTML by hand.

## Links

[Website](https://unit.js.org) · [Report a bug](https://github.com/coreify/unit/issues) · [Contribute](https://github.com/coreify/unit/blob/main/CONTRIBUTING.md) · [MIT license](https://github.com/coreify/unit/blob/main/LICENSE)
