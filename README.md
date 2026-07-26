# `@lucid-softworks/schema-testkit`

Framework-neutral assertions and a table-driven case runner for schema authors.
It works inside Vitest, Node's test runner, or any other harness.

```ts
import {
  assertSchemaInvalid,
  assertSchemaValid,
  runSchemaCases,
} from "@lucid-softworks/schema-testkit";

assertSchemaValid(portSchema, 3000);
assertSchemaInvalid(portSchema, -1);

runSchemaCases(portSchema, {
  valid: [{ input: 1 }, { input: 65_535 }],
  invalid: [{ input: 0 }, { input: 65_536 }],
});
```

Assertion helpers return parsed outputs or structured issues so tests can make
additional domain-specific checks.
