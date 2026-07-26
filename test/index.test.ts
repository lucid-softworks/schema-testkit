import { numberSchema } from "@lucid-softworks/schema-primitives";
import { describe, expect, it, vi } from "vitest";

import {
  assertSchemaInvalid,
  assertSchemaValid,
  runSchemaCases,
  SchemaAssertionError,
} from "../src/index.js";

describe("schema assertions", () => {
  it("returns valid outputs and invalid issues", () => {
    const schema = numberSchema({ integer: true });
    expect(assertSchemaValid(schema, 2)).toBe(2);
    expect(assertSchemaInvalid(schema, 2.5)[0]?.code).toBe("not_integer");
  });

  it("throws focused assertion errors for the wrong expectation", () => {
    expect(() => assertSchemaValid(numberSchema(), "x")).toThrow(
      "Expected schema to accept input, but it produced 1 issue(s)",
    );
    expect(() => assertSchemaInvalid(numberSchema(), 1)).toThrow(
      "Expected schema to reject input, but it passed",
    );
    expect(() => assertSchemaInvalid(numberSchema(), 1)).toThrow(
      SchemaAssertionError,
    );
    expect(new SchemaAssertionError().name).toBe("SchemaAssertionError");
  });
});

describe("runSchemaCases", () => {
  it("runs valid and invalid cases with optional checks", () => {
    const validCheck = vi.fn<(output: unknown) => void>();
    const invalidCheck =
      vi.fn<(issues: readonly { readonly code: string }[]) => void>();
    runSchemaCases(numberSchema(), {
      invalid: [{ check: invalidCheck, input: "x" }, { input: false }],
      valid: [{ check: validCheck, input: 1 }, { input: 2 }],
    });
    expect(validCheck).toHaveBeenCalledWith(1);
    expect(invalidCheck).toHaveBeenCalledWith([
      expect.objectContaining({ code: "invalid_type" }),
    ]);
  });

  it("supports an empty case table", () => {
    expect(() => runSchemaCases(numberSchema(), {})).not.toThrow();
  });
});
