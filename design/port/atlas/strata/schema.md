---
type: ArchitectureInventory
title: "Schema language and interpretation"
description: "A Schema describes both encoded and decoded shapes with potentially distinct service requirements. An AST stores that declaration; parsing interprets it in a direction and reports structured issues. Representations and derived formats must declare information they cannot preserve."
resource: /design/port/atlas/strata/schema.md
status: draft
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e08bcc178ffedVnH9dAJj9hwEj", title: Pinned source audit and Beads decomposition }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md", title: Upstream guide at the audited revision }
---

# Schema language and interpretation

`effna-schema` · [Atlas](../README.md)

A Schema describes both encoded and decoded shapes with potentially distinct service requirements. An AST stores that declaration; parsing interprets it in a direction and reports structured issues. Representations and derived formats must declare information they cannot preserve.

**Open Zena question:** How should Zena distinguish missing keys, null, decoded vs encoded types and directional requirements?

## effna-schema-shape

**Build structural and recursive descriptions with annotations.**

4.1.4 operation boundary: [Schema](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Schema.ts), [SchemaAST](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SchemaAST.ts).

Upstream witness: [schema/SchemaAST.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/schema/SchemaAST.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Describe a recursive tagged union with an optional field. Validate a leaf with the field absent and reject a branch with the wrong discriminator without recursing forever.

## effna-schema-parse

**Interpret validation in sync or effectful mode with path-aware issues.**

4.1.4 operation boundary: [Schema](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Schema.ts), [SchemaParser](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SchemaParser.ts), [SchemaIssue](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SchemaIssue.ts).

Upstream witness: [schema/SchemaParser.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/schema/SchemaParser.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Decode an array with two bad nested fields using all-errors mode; preserve both indexed paths. First-error mode must not report an unrelated successful sibling.

## effna-schema-transform

**Compose bidirectional transformations, defaults and optional key mappings.**

4.1.4 operation boundary: [Schema](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Schema.ts), [SchemaGetter](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SchemaGetter.ts), [SchemaTransformation](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SchemaTransformation.ts).

Upstream witness: [schema/SchemaTransformation.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/schema/SchemaTransformation.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Decode a string to a number then encode it again; input-side defaults apply to missing keys, not arbitrary invalid values. A failing reverse transformation must surface on encode.

## effna-schema-refine

**Apply checks, brands and effectful filters without discarding schema identity.**

4.1.4 operation boundary: [Schema](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Schema.ts).

Upstream witness: [Effectful Filters](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/SCHEMA.md#L2912).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Attach two failing checks with distinct issue messages; compare all-errors and abort behavior. A service-dependent filter must use the supplied service at parse time.

## effna-schema-model

**Construct schema-backed classes, tagged errors and boundary-specific model projections.**

4.1.4 operation boundary: [Schema](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Schema.ts), [schema/Model](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/schema/Model.ts), [schema/VariantSchema](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/schema/VariantSchema.ts).

Upstream witness: [schema/VariantSchema.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/schema/VariantSchema.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Derive insert, select and JSON shapes from one model with a generated field. Reject a missing required select field but do not require the generated field to create an insert.

## effna-schema-derive

**Derive generators, equivalences, formatters and standard validation adapters.**

4.1.4 operation boundary: [Schema](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Schema.ts), [Arbitrary](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Arbitrary.ts), [StandardSchema](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/StandardSchema.ts).

Upstream witness: [schema/toStandardSchemaV1.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/schema/toStandardSchemaV1.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Generate values from a constrained schema and validate them; a standard adapter must return issues with the failing property path for invalid input.

## effna-schema-represent

**Serialize portable schema structure and project it to JSON Schema.**

4.1.4 operation boundary: [SchemaRepresentation](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SchemaRepresentation.ts), [JsonSchema](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/JsonSchema.ts), [Schema](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Schema.ts).

Upstream witness: [schema/jsonSchemaRoundTrip.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/schema/jsonSchemaRoundTrip.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Serialize a recursive product via a named reference and rebuild its validation; exported JSON Schema must reference the same definition rather than expand forever.

## effna-schema-compile

**Select compiled decoders while retaining interpreter semantics and fallback.**

4.1.4 operation boundary: [schema/SchemaCompiler](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/schema/SchemaCompiler.ts), [schema/SchemaJITCompiler](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/schema/SchemaJITCompiler.ts), [schema/SchemaAOTCompiler](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/schema/SchemaAOTCompiler.ts), [Codegen](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Codegen.ts).

Upstream witness: [schema/SchemaJITCompilerFallback.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/schema/SchemaJITCompilerFallback.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Compare interpreter and compiled results for excess properties under the same parse options; an unsupported schema must fall back, not accept more inputs.

## effna-schema-canonical

**Derive canonical codecs for non-JSON domain values.**

4.1.4 operation boundary: [Schema](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Schema.ts), [SchemaParser](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SchemaParser.ts).

Upstream witness: [schema/toCodec.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/schema/toCodec.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Encode and decode a value containing a bigint through the canonical JSON codec; reconstructed value has its original domain type and the encoded form is valid JSON.

## effna-schema-issues

**Format structured issue trees without losing paths or direction.**

4.1.4 operation boundary: [SchemaIssue](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SchemaIssue.ts), [SchemaParser](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SchemaParser.ts), [internal/schema/parser](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/schema/parser.ts).

Upstream witness: [schema/SchemaIssue.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/schema/SchemaIssue.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Force a failure inside an array nested in a struct, then format it as a tree and flattened issues. Both outputs must locate the same member; validation must not flatten before formatting.
