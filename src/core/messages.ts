import { getUnknownUnitMessage } from "./errors";
import { toBanglaDigits } from "./locale";
import { removeFloatNoise } from "./number";
import { shorten } from "./text";
import { getUnit } from "./units";
import type {
  MeasurementCategory,
  MeasurementIssue,
  MeasurementIssueCode,
  MeasurementIssueParams,
  ParseMeasurementOptions,
  UnitId
} from "../types";

type MessageMap = Record<
  MeasurementIssueCode,
  (params: MeasurementIssueParams) => string
>;

const quote = (value: unknown) => shorten(value);

const ENGLISH: MessageMap = {
  required: () =>
    'Measurement is required. Enter a value with a unit, like "12 kg".',
  not_text: () =>
    'Measurement must be text. Use a format like "12.5 kg" or "5 ft".',
  unreadable: ({ input }) =>
    `Could not read "${quote(input)}" as a measurement. Use a format like "12.5 kg" or "5 ft".`,
  missing_unit: ({ input }) =>
    `"${quote(input)}" has no unit. Add one, like "12.5 kg" or "5 ft".`,
  unknown_unit: ({ unit }) => getUnknownUnitMessage(String(unit)),
  wrong_category: ({ unit, category }) =>
    `Unit "${quote(unit)}" does not measure ${category}. Use a unit of ${category} instead.`,
  unit_not_allowed: ({ unit, allowed }) =>
    `Unit "${quote(unit)}" is not allowed here. Allowed units: ${allowed}.`,
  not_finite: ({ input }) =>
    `Value "${quote(input)}" is not a valid number. Use a value like "12", "12.5", or "1e3".`,
  too_many_decimals: ({ input, maximum }) =>
    `Too many decimal places in "${quote(input)}". Use at most ${maximum} decimal ${maximum === 1 ? "place" : "places"}.`,
  too_small: ({ limit, limitUnit, received, exclusive }) =>
    `Value must be ${exclusive ? "more than" : "at least"} ${withUnit(limit, limitUnit)}. Received ${received}.`,
  too_large: ({ limit, limitUnit, received, exclusive }) =>
    `Value must be ${exclusive ? "less than" : "at most"} ${withUnit(limit, limitUnit)}. Received ${received}.`,
  not_multiple: ({ step, limitUnit, received }) =>
    `Value must be a multiple of ${withUnit(step, limitUnit)}. Received ${received}.`,
  not_integer: ({ received }) =>
    `Value must be a whole number. Received ${received}.`,
  check_failed: ({ reason }) => String(reason)
};

const BANGLA_CATEGORIES: Record<MeasurementCategory, string> = {
  length: "দৈর্ঘ্য",
  mass: "ওজন",
  area: "ক্ষেত্রফল",
  volume: "আয়তন",
  temperature: "তাপমাত্রা",
  data: "ডেটা",
  time: "সময়",
  speed: "গতি",
  pressure: "চাপ",
  energy: "শক্তি",
  power: "ক্ষমতা",
  angle: "কোণ",
  frequency: "কম্পাঙ্ক"
};

const BANGLA: MessageMap = {
  required: () => 'একটি মাপ লিখুন, যেমন "১২ কেজি"।',
  not_text: () => 'মাপটি লেখা হিসেবে দিন, যেমন "১২.৫ কেজি"।',
  unreadable: ({ input }) =>
    `"${quote(input)}" মাপ হিসেবে পড়া যায়নি। "১২.৫ কেজি" বা "৫ ফুট" এভাবে লিখুন।`,
  missing_unit: ({ input }) =>
    `"${quote(input)}" এর সঙ্গে একক নেই। একক লিখুন, যেমন "১২ কেজি"।`,
  unknown_unit: ({ unit }) =>
    `"${quote(unit)}" এককটি চেনা যায়নি। "কেজি" বা "মিটার" এর মতো একক লিখুন।`,
  wrong_category: ({ unit, category }) => {
    const name = BANGLA_CATEGORIES[category as MeasurementCategory];
    return `"${quote(unit)}" দিয়ে ${name} মাপা যায় না। ${name} মাপার একক দিন।`;
  },
  unit_not_allowed: ({ unit, allowed }) =>
    `এখানে "${quote(unit)}" ব্যবহার করা যাবে না। যেগুলো যাবে: ${String(allowed)
      .split(", ")
      .map(toBanglaUnit)
      .join(", ")}।`,
  not_finite: ({ input }) => `"${quote(input)}" সঠিক সংখ্যা নয়।`,
  too_many_decimals: ({ maximum }) =>
    `দশমিকের পরে সর্বোচ্চ ${toBanglaDigits(String(maximum))} ঘর দেওয়া যাবে।`,
  too_small: ({ limit, limitUnit, exclusive }) => {
    const text = withBanglaUnit(limit, limitUnit);
    return exclusive
      ? `মান ${text} থেকে বেশি হতে হবে।`
      : `কমপক্ষে ${text} দিন।`;
  },
  too_large: ({ limit, limitUnit, exclusive }) => {
    const text = withBanglaUnit(limit, limitUnit);
    return exclusive
      ? `মান ${text} থেকে কম হতে হবে।`
      : `সর্বোচ্চ ${text} দেওয়া যাবে।`;
  },
  not_multiple: ({ step, limitUnit }) =>
    `মান এভাবে দিন: ${[1, 2, 3]
      .map((count) =>
        withBanglaUnit(removeFloatNoise(Number(step) * count), limitUnit)
      )
      .join(", ")}।`,
  not_integer: () => "পূর্ণ সংখ্যা দিন।",
  check_failed: ({ reason }) =>
    reason ? String(reason) : "এই মাপটি গ্রহণ করা যায়নি।"
};

const LANGUAGES = { en: ENGLISH, bn: BANGLA };

export function createIssue(
  code: MeasurementIssueCode,
  params: MeasurementIssueParams,
  { language = "en", messages }: ParseMeasurementOptions,
  suggestion?: UnitId
): MeasurementIssue {
  const custom = messages?.[code];
  const message =
    typeof custom === "function"
      ? custom(params)
      : custom === undefined
        ? LANGUAGES[language][code](params)
        : fillTemplate(custom, params);

  return { code, message, params, ...(suggestion && { suggestion }) };
}

function fillTemplate(
  template: string,
  params: MeasurementIssueParams
): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    Object.prototype.hasOwnProperty.call(params, name)
      ? shorten(params[name])
      : match
  );
}

function withUnit(value: unknown, unit: unknown): string {
  return unit ? `${value} ${unit}` : String(value);
}

function withBanglaUnit(value: unknown, unit: unknown): string {
  const number = toBanglaDigits(String(value));
  return unit ? `${number} ${toBanglaUnit(String(unit))}` : number;
}

function toBanglaUnit(unit: string): string {
  return getUnit(unit).symbolBn ?? unit;
}
