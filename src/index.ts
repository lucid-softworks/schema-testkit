import {
  type InferOutput,
  type Schema,
  type SchemaIssue,
} from "@lucid-softworks/schema-core";

export class SchemaAssertionError extends Error {
  override readonly name = "SchemaAssertionError";
}

/** Asserts validity and returns the parsed output for further checks. */
export function assertSchemaValid<TSchema extends Schema<unknown, unknown>>(
  schema: TSchema,
  input: unknown,
): InferOutput<TSchema> {
  const result = schema.safeParse(input);
  if (result.ok) return result.value as InferOutput<TSchema>;
  throw new SchemaAssertionError(
    `Expected schema to accept input, but it produced ${result.error.issues.length} issue(s): ${result.error.message}`,
  );
}

/** Asserts invalidity and returns every structured issue. */
export function assertSchemaInvalid(
  schema: Schema<unknown, unknown>,
  input: unknown,
): readonly SchemaIssue[] {
  const result = schema.safeParse(input);
  if (!result.ok) return result.error.issues;
  throw new SchemaAssertionError(
    "Expected schema to reject input, but it passed",
  );
}

export type ValidSchemaCase = Readonly<{
  input: unknown;
  check?: (output: unknown) => void;
}>;

export type InvalidSchemaCase = Readonly<{
  input: unknown;
  check?: (issues: readonly SchemaIssue[]) => void;
}>;

/** Runs table-driven cases without coupling a package to a test framework. */
export function runSchemaCases(
  schema: Schema<unknown, unknown>,
  cases: Readonly<{
    valid?: readonly ValidSchemaCase[];
    invalid?: readonly InvalidSchemaCase[];
  }>,
): void {
  for (const testCase of cases.valid ?? []) {
    const output = assertSchemaValid(schema, testCase.input);
    testCase.check?.(output);
  }
  for (const testCase of cases.invalid ?? []) {
    const issues = assertSchemaInvalid(schema, testCase.input);
    testCase.check?.(issues);
  }
}
