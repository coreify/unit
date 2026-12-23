import { shorten } from "./text";
import type { MeasurementIssue } from "../types";

export class UnitError extends Error {
  readonly code: string = "unit_error";

  constructor(message: string) {
    super(message);
    this.name = "UnitError";
  }
}

export class UnknownUnitError extends UnitError {
  override readonly code = "unknown_unit";

  constructor(unit: string, message = getUnknownUnitMessage(unit)) {
    super(message);
    this.name = "UnknownUnitError";
  }
}

export class IncompatibleUnitError extends UnitError {
  override readonly code = "wrong_category";

  constructor(from: string, to: string) {
    super(
      `Cannot convert "${shorten(from)}" to "${shorten(to)}" because they measure different things. Convert between units of the same category.`
    );
    this.name = "IncompatibleUnitError";
  }
}

export class InvalidMeasurementError extends UnitError {
  override readonly code: string;

  constructor(
    message: string,
    code:
      | MeasurementIssue["code"]
      | "invalid_measurement" = "invalid_measurement"
  ) {
    super(message);
    this.name = "InvalidMeasurementError";
    this.code = code;
  }
}

export function getUnknownUnitMessage(unit: string): string {
  return `Unit "${shorten(unit)}" is not recognized. Use a known unit id, symbol or name, like "kg", "meter", or "sq_ft".`;
}

export function assertText(input: unknown): asserts input is string {
  if (typeof input !== "string") {
    throw new InvalidMeasurementError(
      'Measurement must be text. Use a format like "12.5 kg" or "5 ft".',
      "not_text"
    );
  }
}
