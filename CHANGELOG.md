# Changelog

All notable changes to this package are documented in this file.

## 0.2.0

### Changed output

- Validation issues have a specific `code`, such as `too_large`, instead of `invalid_measurement`.
- `unitDisplay: "label"` uses the plural, so 12 meters instead of 12 meter.
- A katha is exactly 720 square feet and a bigha exactly 14,400. The old values were about 0.0002% too large.
- `precision` rounds decimals the way they are written: `1.005` at two places is `1.01`, not `1`. Halves round away from zero for negative numbers too, so `-2.5` becomes `-3`.
- `bestUnit()` picks the largest unit that keeps the number at 1 or more. `0.15 m` is `15 cm` instead of `150 mm`, `5000 sq_m` stays in square meters, and two hours in milliseconds is `2 h`.
- A leading minus covers a whole mixed measurement: `-5 ft 7 in` is `-67 in`, not `-53 in`.
- Bangla Celsius and Fahrenheit symbols are now `°সে` and `°ফা`. `সে` was also the symbol for seconds, so Celsius read back as seconds.
- `formatMeasurement()` shows very small values, such as `0.0001 kg`, instead of `0 kg`.
- `convertDetailed()` warns about both units when both are regional, and about temperatures below absolute zero.

### Added

- 72 more units, 122 in all, in 13 categories. Speed, pressure, energy, power, angle and frequency are new, along with tola (bhori), chatak, hath, decimal, quintal, bits and more.
- Fractions such as `5 1/2 in` and `1½ cups`, and the marks in `5'7"`.
- `splitMeasurement()` and `formatMixed()` turn one number into `5 ft 7 in`.
- `addMeasurements()`, `subtractMeasurements()`, `scaleMeasurement()`, `multiplyMeasurements()`, `divideMeasurements()` and `compareMeasurements()`.
- `parseRange()`, `formatRange()` and `isInRange()` for `10-12 ft` and `5 kg ± 20 g`.
- `findMeasurements()` finds measurements in a text, and `searchUnits()` finds units for a picker.
- `toMeasurement()` reads one or several parts. `convertAll()` answers in every unit of a category. `listCategories()` lists the categories.
- `sizes` sets your own size for a unit, such as a regional bigha, for one call.
- Validation rules `exclusiveMin`, `exclusiveMax`, `step`, `integer`, `defaultUnit`, `allowMixed`, `convertTo` and `check`.
- Schemas report every broken rule, each with its own `code`, `params` and, for a typo, a `suggestion`.
- Messages in Bangla with `language: "bn"`, or in your own words with `messages`.
- `createMeasurementForm()` checks several fields together.
- Schemas and forms follow Standard Schema, for use with React Hook Form, TanStack Form and tRPC.
- Errors have a `code`.
- `useGrouping: false` leaves out the thousands separators.
- `rangeUnit` compares `min` and `max` in one unit, so `max: 100` with `rangeUnit: "kg"` rejects `99 tonne`.
- `required: false` lets a schema accept an empty field.
- Grouped numbers such as `1,234.5 kg` and `১২,৩৪,৫৬৭ কেজি`, commas between mixed parts, and the spellings `sq ft`, `sq m`, `m³` and `°C`.

### Fixed

- A mixed measurement that failed to parse no longer makes the next call fail.
- `maxDecimalPlaces` counts scientific notation, so `1e-10 kg` no longer passes a limit of 2.
- Conversions no longer return floating point noise: `12 in` is `1 ft`, not `0.9999999999999998 ft`. `floor` and `ceil` ignore it too.
- Conversions throw when the result is too large, instead of returning `Infinity`.
- Bangla digits no longer replace the digit in symbols such as `m2`.
- `formatMeasurement()` follows `roundingMode`.
- Bangla names parse in both Unicode forms.
- Schemas check their own rules when you create them, keep a copy of them, and no longer pass JavaScript errors to the user.
- Unknown locales and fraction digits throw an `InvalidMeasurementError` instead of a `RangeError`.
- Error messages shorten long input and read as full sentences. Check the error class rather than its text.

### Performance and packaging

- Very long input is read in linear time, and `suggestUnit()` ignores input over 64 characters.
- The number formatter cache holds 50 entries at most.
- TypeScript finds the right types with `require`.
- `npm publish` builds the package first.
