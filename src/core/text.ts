const MAX_QUOTED_LENGTH = 60;

export function shorten(text: unknown): string {
  const value = String(text);

  return value.length > MAX_QUOTED_LENGTH
    ? `${value.slice(0, MAX_QUOTED_LENGTH)}…`
    : value;
}
