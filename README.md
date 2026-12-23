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

Give a form field its rules once. Every refusal comes with a sentence you can show under the input. This field takes 1 to 100 kg with two decimals.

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
  normalizeMixedMeasurement,
  parseMeasurement
} from "@coreify/unit";

normalizeMixedMeasurement("5 ft 7 in", "cm");
// 170.18

parseMeasurement("১২.৫০ কেজি");
// { value: 12.5, unit: "kg", rawUnit: "কেজি", decimalPlaces: 2 }

convert(98.6, "f", "c");
// 37

formatBest(1532, "m");
// "1.532 km"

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

| Feature                    | Details                                                                                                                                           |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Readable units**         | [`formatBest()`](https://unit.js.org/docs/conversion#pick-a-readable-unit) turns 7,200,000 ms into 2 h                                            |
| **Rounding you control**   | [Five rounding modes](https://unit.js.org/docs/conversion#round-the-result). Nothing is rounded until you ask                                     |
| **A record of the change** | [`convertDetailed()`](https://unit.js.org/docs/conversion#see-what-happened) keeps the original value and warns about units that differ by region |
| **Typos**                  | [`suggestUnit("kilogrm")`](https://unit.js.org/docs/parsing#suggest-the-right-unit) finds `kg`                                                    |
| **Bangla**                 | [Digits, unit names, or both](https://unit.js.org/docs/localization). Input in Bangla always works                                                |
| **Many names**             | `kg`, `Kilograms` and `কেজি` are the same unit everywhere                                                                                         |

Unit works in browsers and in Node.js 18 or higher, with `import` or `require`. It installs no other packages and makes no network requests.

## Units

| Category    | Ids                                                     |
| ----------- | ------------------------------------------------------- |
| Length      | `mm` `cm` `m` `km` `in` `ft` `yd` `mi`                  |
| Mass        | `mg` `g` `kg` `tonne` `oz` `lb` `seer` `mon`            |
| Area        | `sq_m` `sq_km` `sq_ft` `acre` `hectare` `katha` `bigha` |
| Volume      | `ml` `l` `cu_m` `tsp` `tbsp` `cup` `pt` `qt` `gal`      |
| Temperature | `c` `f` `k`                                             |
| Data        | `b` `kb` `mb` `gb` `tb` `kib` `mib` `gib` `tib`         |
| Time        | `ms` `s` `min` `h` `day` `week`                         |

## Before you rely on it

- **`min` and `max`** look at the number as typed. Set `rangeUnit` too, or a `max` of 100 also accepts `99 tonne`.
- **Land units** differ by region. A bigha is 14,400 square feet here, and a katha is 720.
- **Commas** group thousands. `1,234 kg` works, and `1,5 kg` is refused.
- **Data units** are bytes, never bits. `5 Mb` is read as 5 megabytes.
- **Spoons, cups and gallons** are US sizes.
- **Error messages** repeat part of what the person typed. Escape them if you build HTML by hand.

## Links

[Website](https://unit.js.org) · [Report a bug](https://github.com/coreify/unit/issues) · [Contribute](https://github.com/coreify/unit/blob/main/CONTRIBUTING.md) · [MIT license](https://github.com/coreify/unit/blob/main/LICENSE)
