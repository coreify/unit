import type { UnitDigitStyle, UnitLocale, UnitId } from "../types";

export const BN_UNIT_NAMES = {
  mm: { label: "মিলিমিটার", symbol: "মিমি", aliases: ["মিলিমিটার", "মিমি"] },
  cm: {
    label: "সেন্টিমিটার",
    symbol: "সেমি",
    aliases: ["সেন্টিমিটার", "সেমি"]
  },
  m: { label: "মিটার", symbol: "মি", aliases: ["মিটার", "মি"] },
  km: { label: "কিলোমিটার", symbol: "কিমি", aliases: ["কিলোমিটার", "কিমি"] },
  in: { label: "ইঞ্চি", symbol: "ইঞ্চি", aliases: ["ইঞ্চি"] },
  ft: { label: "ফুট", symbol: "ফুট", aliases: ["ফুট"] },
  yd: { label: "গজ", symbol: "গজ", aliases: ["গজ"] },
  mi: { label: "মাইল", symbol: "মাইল", aliases: ["মাইল"] },
  mg: {
    label: "মিলিগ্রাম",
    symbol: "মিগ্রা",
    aliases: ["মিলিগ্রাম", "মিগ্রা"]
  },
  g: { label: "গ্রাম", symbol: "গ্রা", aliases: ["গ্রাম", "গ্রা"] },
  kg: { label: "কিলোগ্রাম", symbol: "কেজি", aliases: ["কিলোগ্রাম", "কেজি"] },
  tonne: { label: "টন", symbol: "টন", aliases: ["টন"] },
  oz: { label: "আউন্স", symbol: "আউন্স", aliases: ["আউন্স"] },
  lb: { label: "পাউন্ড", symbol: "পাউন্ড", aliases: ["পাউন্ড"] },
  seer: { label: "সের", symbol: "সের", aliases: ["সের"] },
  mon: { label: "মণ", symbol: "মণ", aliases: ["মণ", "মন"] },
  sq_m: {
    label: "বর্গ মিটার",
    symbol: "বর্গমি",
    aliases: ["বর্গ মিটার", "বর্গমি"]
  },
  sq_km: {
    label: "বর্গ কিলোমিটার",
    symbol: "বর্গকিমি",
    aliases: ["বর্গ কিলোমিটার", "বর্গকিমি"]
  },
  sq_ft: {
    label: "বর্গ ফুট",
    symbol: "বর্গফুট",
    aliases: ["বর্গ ফুট", "বর্গফুট"]
  },
  acre: { label: "একর", symbol: "একর", aliases: ["একর"] },
  hectare: { label: "হেক্টর", symbol: "হেক্টর", aliases: ["হেক্টর"] },
  katha: { label: "কাঠা", symbol: "কাঠা", aliases: ["কাঠা"] },
  bigha: { label: "বিঘা", symbol: "বিঘা", aliases: ["বিঘা"] },
  ml: { label: "মিলিলিটার", symbol: "মিলি", aliases: ["মিলিলিটার", "মিলি"] },
  l: { label: "লিটার", symbol: "লি", aliases: ["লিটার", "লি"] },
  cu_m: { label: "ঘন মিটার", symbol: "ঘনমি", aliases: ["ঘন মিটার", "ঘনমি"] },
  tsp: { label: "চা চামচ", symbol: "চা চামচ", aliases: ["চা চামচ"] },
  tbsp: { label: "টেবিল চামচ", symbol: "টেবিল চামচ", aliases: ["টেবিল চামচ"] },
  cup: { label: "কাপ", symbol: "কাপ", aliases: ["কাপ"] },
  pt: { label: "পাইন্ট", symbol: "পাইন্ট", aliases: ["পাইন্ট"] },
  qt: { label: "কোয়ার্ট", symbol: "কোয়ার্ট", aliases: ["কোয়ার্ট"] },
  gal: { label: "গ্যালন", symbol: "গ্যালন", aliases: ["গ্যালন"] },
  c: { label: "সেলসিয়াস", symbol: "°সে", aliases: ["সেলসিয়াস", "°সে"] },
  f: { label: "ফারেনহাইট", symbol: "°ফা", aliases: ["ফারেনহাইট", "°ফা", "ফা"] },
  k: { label: "কেলভিন", symbol: "কে", aliases: ["কেলভিন", "কে"] },
  b: { label: "বাইট", symbol: "B", aliases: ["বাইট"] },
  kb: { label: "কিলোবাইট", symbol: "KB", aliases: ["কিলোবাইট"] },
  mb: { label: "মেগাবাইট", symbol: "MB", aliases: ["মেগাবাইট"] },
  gb: { label: "গিগাবাইট", symbol: "GB", aliases: ["গিগাবাইট"] },
  tb: { label: "টেরাবাইট", symbol: "TB", aliases: ["টেরাবাইট"] },
  kib: { label: "কিবিবাইট", symbol: "KiB", aliases: ["কিবিবাইট"] },
  mib: { label: "মেবিবাইট", symbol: "MiB", aliases: ["মেবিবাইট"] },
  gib: { label: "গিবিবাইট", symbol: "GiB", aliases: ["গিবিবাইট"] },
  tib: { label: "টেবিবাইট", symbol: "TiB", aliases: ["টেবিবাইট"] },
  ms: {
    label: "মিলিসেকেন্ড",
    symbol: "মিসে",
    aliases: ["মিলিসেকেন্ড", "মিসে"]
  },
  s: { label: "সেকেন্ড", symbol: "সে", aliases: ["সেকেন্ড"] },
  min: { label: "মিনিট", symbol: "মিনিট", aliases: ["মিনিট"] },
  h: { label: "ঘণ্টা", symbol: "ঘণ্টা", aliases: ["ঘণ্টা", "ঘন্টা"] },
  day: { label: "দিন", symbol: "দিন", aliases: ["দিন"] },
  week: { label: "সপ্তাহ", symbol: "সপ্তাহ", aliases: ["সপ্তাহ"] },
  nm: { label: "ন্যানোমিটার", symbol: "ন্যামি", aliases: [] },
  um: { label: "মাইক্রোমিটার", symbol: "মামি", aliases: [] },
  dm: { label: "ডেসিমিটার", symbol: "ডেসিমি", aliases: [] },
  nmi: { label: "নটিক্যাল মাইল", symbol: "নটিক্যাল মাইল", aliases: [] },
  hath: { label: "হাত", symbol: "হাত", aliases: [] },
  ug: { label: "মাইক্রোগ্রাম", symbol: "মাইক্রোগ্রাম", aliases: [] },
  carat: { label: "ক্যারেট", symbol: "ক্যারেট", aliases: [] },
  tola: { label: "তোলা", symbol: "তোলা", aliases: ["ভরি"] },
  chatak: { label: "ছটাক", symbol: "ছটাক", aliases: [] },
  quintal: { label: "কুইন্টাল", symbol: "কুইন্টাল", aliases: [] },
  stone: { label: "স্টোন", symbol: "স্টোন", aliases: [] },
  short_ton: { label: "শর্ট টন", symbol: "শর্ট টন", aliases: [] },
  long_ton: { label: "লং টন", symbol: "লং টন", aliases: [] },
  sq_mm: { label: "বর্গ মিলিমিটার", symbol: "বর্গমিমি", aliases: [] },
  sq_cm: { label: "বর্গ সেন্টিমিটার", symbol: "বর্গসেমি", aliases: [] },
  sq_in: { label: "বর্গ ইঞ্চি", symbol: "বর্গইঞ্চি", aliases: [] },
  sq_yd: { label: "বর্গ গজ", symbol: "বর্গগজ", aliases: [] },
  sq_mi: { label: "বর্গ মাইল", symbol: "বর্গমাইল", aliases: [] },
  decimal: { label: "শতক", symbol: "শতক", aliases: ["শতাংশ", "ডেসিমেল"] },
  cl: { label: "সেন্টিলিটার", symbol: "সেলি", aliases: [] },
  dl: { label: "ডেসিলিটার", symbol: "ডেলি", aliases: [] },
  cu_cm: { label: "ঘন সেন্টিমিটার", symbol: "ঘনসেমি", aliases: ["সিসি"] },
  cu_in: { label: "ঘন ইঞ্চি", symbol: "ঘনইঞ্চি", aliases: [] },
  cu_ft: { label: "ঘন ফুট", symbol: "ঘনফুট", aliases: ["সিএফটি"] },
  fl_oz: { label: "তরল আউন্স", symbol: "তরল আউন্স", aliases: [] },
  barrel: { label: "ব্যারেল", symbol: "ব্যারেল", aliases: [] },
  bit: { label: "বিট", symbol: "বিট", aliases: [] },
  kbit: { label: "কিলোবিট", symbol: "কিলোবিট", aliases: [] },
  mbit: { label: "মেগাবিট", symbol: "মেগাবিট", aliases: [] },
  gbit: { label: "গিগাবিট", symbol: "গিগাবিট", aliases: [] },
  pb: { label: "পেটাবাইট", symbol: "PB", aliases: [] },
  pib: { label: "পেবিবাইট", symbol: "PiB", aliases: [] },
  ns: { label: "ন্যানোসেকেন্ড", symbol: "ন্যাসে", aliases: [] },
  us: { label: "মাইক্রোসেকেন্ড", symbol: "মাসে", aliases: [] },
  month: { label: "মাস", symbol: "মাস", aliases: [] },
  year: { label: "বছর", symbol: "বছর", aliases: ["বৎসর"] },
  mps: { label: "মিটার প্রতি সেকেন্ড", symbol: "মি/সে", aliases: [] },
  kph: {
    label: "কিলোমিটার প্রতি ঘণ্টা",
    symbol: "কিমি/ঘণ্টা",
    aliases: ["কিমি/ঘন্টা"]
  },
  mph: { label: "মাইল প্রতি ঘণ্টা", symbol: "মাইল/ঘণ্টা", aliases: [] },
  ft_s: { label: "ফুট প্রতি সেকেন্ড", symbol: "ফুট/সে", aliases: [] },
  knot: { label: "নট", symbol: "নট", aliases: [] },
  pa: { label: "প্যাসকেল", symbol: "Pa", aliases: [] },
  hpa: { label: "হেক্টোপ্যাসকেল", symbol: "hPa", aliases: [] },
  kpa: { label: "কিলোপ্যাসকেল", symbol: "kPa", aliases: [] },
  mpa: { label: "মেগাপ্যাসকেল", symbol: "MPa", aliases: [] },
  mbar: { label: "মিলিবার", symbol: "মিলিবার", aliases: [] },
  bar: { label: "বার", symbol: "বার", aliases: [] },
  atm: { label: "অ্যাটমস্ফিয়ার", symbol: "atm", aliases: [] },
  psi: { label: "পাউন্ড প্রতি বর্গ ইঞ্চি", symbol: "psi", aliases: ["পিএসআই"] },
  mmhg: { label: "মিলিমিটার পারদ", symbol: "mmHg", aliases: [] },
  j: { label: "জুল", symbol: "জুল", aliases: [] },
  kj: { label: "কিলোজুল", symbol: "কিলোজুল", aliases: [] },
  mj: { label: "মেগাজুল", symbol: "মেগাজুল", aliases: [] },
  cal: { label: "ক্যালরি", symbol: "ক্যালরি", aliases: [] },
  kcal: { label: "কিলোক্যালরি", symbol: "কিলোক্যালরি", aliases: [] },
  wh: { label: "ওয়াট ঘণ্টা", symbol: "Wh", aliases: [] },
  kwh: { label: "কিলোওয়াট ঘণ্টা", symbol: "kWh", aliases: [] },
  btu: { label: "ব্রিটিশ থার্মাল ইউনিট", symbol: "BTU", aliases: ["বিটিইউ"] },
  w: { label: "ওয়াট", symbol: "ওয়াট", aliases: [] },
  kw: { label: "কিলোওয়াট", symbol: "কিলোওয়াট", aliases: [] },
  mw: { label: "মেগাওয়াট", symbol: "মেগাওয়াট", aliases: [] },
  hp: { label: "অশ্বশক্তি", symbol: "অশ্বশক্তি", aliases: ["হর্সপাওয়ার"] },
  deg: { label: "ডিগ্রি", symbol: "ডিগ্রি", aliases: [] },
  rad: { label: "রেডিয়ান", symbol: "রেডিয়ান", aliases: [] },
  turn: { label: "ঘূর্ণন", symbol: "ঘূর্ণন", aliases: [] },
  arcmin: { label: "আর্কমিনিট", symbol: "আর্কমিনিট", aliases: [] },
  arcsec: { label: "আর্কসেকেন্ড", symbol: "আর্কসেকেন্ড", aliases: [] },
  hz: { label: "হার্টজ", symbol: "হার্টজ", aliases: [] },
  khz: { label: "কিলোহার্টজ", symbol: "কিলোহার্টজ", aliases: [] },
  mhz: { label: "মেগাহার্টজ", symbol: "মেগাহার্টজ", aliases: [] },
  ghz: { label: "গিগাহার্টজ", symbol: "গিগাহার্টজ", aliases: [] },
  rpm: { label: "আরপিএম", symbol: "আরপিএম", aliases: [] }
} as const satisfies Record<
  UnitId,
  { label: string; symbol: string; aliases: readonly string[] }
>;

const banglaDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
const englishDigits = new Map(
  banglaDigits.map((digit, index) => [digit, String(index)])
);

export function isBanglaLocale(
  locale: UnitLocale | string | undefined
): boolean {
  return typeof locale === "string" && locale.toLowerCase().startsWith("bn");
}

export function normalizeBanglaDigits(input: string): string {
  return input.replace(/[০-৯]/g, (digit) => englishDigits.get(digit) ?? digit);
}

export function toBanglaDigits(input: string): string {
  return input.replace(/\d/g, (digit) => banglaDigits[Number(digit)] ?? digit);
}

export function shouldUseNativeDigits(
  locale: UnitLocale | string | undefined,
  digitStyle: UnitDigitStyle | undefined
): boolean {
  if (digitStyle === "native") return true;
  if (digitStyle === "latin") return false;
  return isBanglaLocale(locale);
}
