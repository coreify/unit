const FRACTION_CHARACTERS: Record<string, number> = {
  "½": 1 / 2,
  "⅓": 1 / 3,
  "⅔": 2 / 3,
  "¼": 1 / 4,
  "¾": 3 / 4,
  "⅕": 1 / 5,
  "⅖": 2 / 5,
  "⅗": 3 / 5,
  "⅘": 4 / 5,
  "⅙": 1 / 6,
  "⅚": 5 / 6,
  "⅛": 1 / 8,
  "⅜": 3 / 8,
  "⅝": 5 / 8,
  "⅞": 7 / 8
};
const CHARACTERS = Object.keys(FRACTION_CHARACTERS).join("");
const HAS_FRACTION = new RegExp(`[/⁄${CHARACTERS}]`);
const CHARACTER_PATTERN = new RegExp(
  `(?:([\\d.,]*\\d)\\s*)?([${CHARACTERS}])`,
  "g"
);
const SLASH_PATTERN =
  /(?:([\d.,/]*\d)\s+)?([\d.,/]*\d)\s*[/⁄]\s*(\d+)(?![\d/.])/g;
const WHOLE_NUMBER = /^\d+$/;
const MAX_FRACTION_LENGTH = 1000;

export const FRACTION_SOURCE = `(?:\\d+\\s+)?\\d+\\s*[/⁄]\\s*\\d+(?![\\d/.])|(?:\\d+\\s*)?[${CHARACTERS}]`;

export function expandFractions(text: string): string {
  if (text.length > MAX_FRACTION_LENGTH || !HAS_FRACTION.test(text)) {
    return text;
  }

  return text
    .replace(CHARACTER_PATTERN, (match, whole = "0", character: string) =>
      WHOLE_NUMBER.test(whole)
        ? String(Number(whole) + FRACTION_CHARACTERS[character]!)
        : match
    )
    .replace(
      SLASH_PATTERN,
      (match, whole = "0", top: string, bottom: string) =>
        [whole, top].every((part) => WHOLE_NUMBER.test(part)) &&
        Number(bottom) !== 0
          ? String(Number(whole) + Number(top) / Number(bottom))
          : match
    );
}
