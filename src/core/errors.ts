import { shorten } from "./text";

export class UnitError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UnitError";
  }
}

export class UnknownUnitError extends UnitError {
  constructor(unit: string) {
    super(
      `Unit "${shorten(unit)}" is not recognized. Use a known unit id, symbol or name, like "kg", "meter", or "sq_ft".`
    );
    this.name = "UnknownUnitError";
  }
}

export class IncompatibleUnitError extends UnitError {
  constructor(from: string, to: string) {
    super(
      `Cannot convert "${shorten(from)}" to "${shorten(to)}" because they measure different things. Convert between units of the same category.`
    );
    this.name = "IncompatibleUnitError";
  }
}

export class InvalidMeasurementError extends UnitError {
  constructor(message: string) {
    super(message);
    this.name = "InvalidMeasurementError";
  }
}
