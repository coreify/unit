const RELIABLE_DIGITS = 15;
const MAX_CLEANED_VALUE = 1e12;

export const NUMBER_SOURCE =
  "[+-]?(?:(?:\\d{1,3}(?:,\\d{2,3})*,\\d{3}(?!\\d)|\\d+)(?:\\.\\d+)?|\\.\\d+)(?:e[+-]?\\d+)?";

export function toNumber(text: string): number {
  return Number(text.replace(/,/g, ""));
}

export function shiftDecimal(value: number, places: number): number {
  const [digits, exponent = "0"] = String(value).split("e");
  return Number(`${digits}e${Number(exponent) + places}`);
}

export function removeFloatNoise(value: number): number {
  return Number.isInteger(value) || Math.abs(value) >= MAX_CLEANED_VALUE
    ? value
    : Number(value.toPrecision(RELIABLE_DIGITS));
}
