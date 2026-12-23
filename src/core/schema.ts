import { InvalidMeasurementError } from "./errors";
import { createIssue } from "./messages";
import { assertParseOptions, inspectMeasurement, toError } from "./parse";
import { shorten } from "./text";
import { getUnit, resolveUnit } from "./units";
import type {
  MeasurementCategory,
  MeasurementForm,
  MeasurementFormData,
  MeasurementFormFields,
  MeasurementFormInput,
  MeasurementFormOptions,
  MeasurementFormResult,
  MeasurementIssue,
  MeasurementSchema,
  MeasurementSchemaOptions,
  MeasurementValidationResult,
  ParsedMeasurement,
  StandardSchema
} from "../types";

const VENDOR = "@coreify/unit";

export function createMeasurementSchema(
  options: MeasurementSchemaOptions = {}
): MeasurementSchema {
  const rules = prepareRules(options);

  const validate = (input: unknown): MeasurementValidationResult => {
    if (isBlank(input) && rules.required !== undefined) {
      return rules.required
        ? fail([createIssue("required", {}, rules)])
        : { success: true, issues: [] };
    }

    if (typeof input !== "string") {
      return fail([createIssue("not_text", {}, rules)]);
    }

    const { data, issues } = inspectMeasurement(input, rules, true);
    return data ? { success: true, data, issues: [] } : fail(issues);
  };

  return {
    parse(input) {
      const { data, issues } = validate(input);
      const [issue] = issues;

      if (issue) throw toError(issue);
      if (!data) throw toError(createIssue("required", {}, rules));
      return data;
    },
    validate,
    "~standard": createStandard<string, ParsedMeasurement | undefined>(
      (value) => {
        const { data, issues } = validate(value);
        return { data, issues };
      }
    )
  };
}

export function createMeasurementForm<
  const Fields extends MeasurementFormFields
>(
  fields: Fields,
  options: MeasurementFormOptions<Fields> = {}
): MeasurementForm<Fields> {
  const schemas = Object.entries(fields).map(
    ([name, field]) =>
      [name, isSchema(field) ? field : createMeasurementSchema(field)] as const
  );

  const validate = (values: unknown): MeasurementFormResult<Fields> => {
    const results = schemas.map(
      ([name, schema]) =>
        [name, schema.validate(getField(values, name))] as const
    );
    const issues = results.flatMap(([path, result]) =>
      result.issues.map((issue) => ({ ...issue, path }))
    );

    if (issues.length > 0) return { success: false, issues };

    const data = Object.fromEntries(
      results.map(([name, result]) => [name, result.data])
    ) as unknown as MeasurementFormData<Fields>;
    const found = options.check?.(data) ?? [];
    const failures = Array.isArray(found) ? found : [found];

    return failures.length > 0
      ? { success: false, issues: failures.map(toFormIssue) }
      : { success: true, data, issues: [] };
  };

  return {
    validate,
    "~standard": createStandard<
      MeasurementFormInput<Fields>,
      MeasurementFormData<Fields>
    >(validate)
  };
}

function toFormIssue({
  path,
  message
}: {
  path: string;
  message: string;
}): MeasurementIssue {
  return { code: "check_failed", message, params: { reason: message }, path };
}

function createStandard<Input, Output>(
  validate: (value: unknown) => {
    data?: Output | undefined;
    issues: readonly MeasurementIssue[];
  }
): StandardSchema<Input, Output>["~standard"] {
  return {
    version: 1,
    vendor: VENDOR,
    validate(value) {
      const { data, issues } = validate(value);

      return issues.length > 0
        ? {
            issues: issues.map(({ message, path }) => ({
              message,
              ...(path !== undefined && { path: [path] })
            }))
          }
        : { value: data as Output };
    }
  };
}

function prepareRules(
  options: MeasurementSchemaOptions
): MeasurementSchemaOptions {
  assertParseOptions(options);

  const rules = { ...options };

  if (options.allowedUnits) {
    rules.allowedUnits = options.allowedUnits.map(resolveUnit);
  }

  for (const name of ["rangeUnit", "convertTo", "defaultUnit"] as const) {
    const unit = options[name];
    if (unit === undefined) continue;

    if (!accepts(getUnit(unit).category, rules)) {
      throw new InvalidMeasurementError(
        `${name} "${shorten(unit)}" must be in the same category as the units this schema accepts.`
      );
    }
  }

  return rules;
}

function accepts(
  category: MeasurementCategory,
  rules: MeasurementSchemaOptions
): boolean {
  if (rules.category && rules.category !== category) return false;

  return (rules.allowedUnits ?? []).every(
    (unit) => getUnit(unit).category === category
  );
}

function isSchema(
  field: MeasurementSchema | MeasurementSchemaOptions
): field is MeasurementSchema {
  return "validate" in field;
}

function getField(values: unknown, name: string): unknown {
  return typeof values === "object" &&
    values !== null &&
    Object.prototype.hasOwnProperty.call(values, name)
    ? (values as Record<string, unknown>)[name]
    : undefined;
}

function isBlank(input: unknown): boolean {
  return (
    input === undefined ||
    input === null ||
    (typeof input === "string" && input.trim() === "")
  );
}

function fail(issues: MeasurementIssue[]): MeasurementValidationResult {
  return { success: false, issues };
}
