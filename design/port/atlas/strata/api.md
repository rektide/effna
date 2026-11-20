---
type: ArchitectureInventory
title: "Schema-first HTTP contracts"
description: "Endpoint and group descriptions are shared by validation, handler dispatch, generated clients and OpenAPI. The contract owns status and payload correspondence; HTTP owns byte transport."
resource: /design/port/atlas/strata/api.md
status: draft
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e08bcc178ffedVnH9dAJj9hwEj", title: Pinned source audit and Beads decomposition }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md", title: Upstream guide at the audited revision }
---

# Schema-first HTTP contracts

`effna-api` · [Atlas](../README.md)

Endpoint and group descriptions are shared by validation, handler dispatch, generated clients and OpenAPI. The contract owns status and payload correspondence; HTTP owns byte transport.

**Open Zena question:** Which endpoint and middleware requirements can be checked before execution?

## effna-api-declare

**Define endpoints with separate path, query, body, success and error schemas.**

4.1.4 operation boundary: [http-api/HttpApi](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApi.ts), [http-api/HttpApiGroup](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApiGroup.ts), [http-api/HttpApiEndpoint](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApiEndpoint.ts), [http-api/HttpApiSchema](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApiSchema.ts), [http-api/HttpApiError](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApiError.ts).

Upstream witness: [httpapi/HttpApiEndpoint.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/httpapi/HttpApiEndpoint.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Declare two distinct error schemas with different statuses; malformed input must be rejected before business handling and each declared error retains its status.

## effna-api-execute

**Derive mutually compatible handlers and clients including in-memory execution.**

4.1.4 operation boundary: [http-api/HttpApiBuilder](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApiBuilder.ts), [http-api/HttpApiClient](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApiClient.ts), [http-api/HttpApiTest](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApiTest.ts).

Upstream witness: [Testing HttpApi implementations](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md#L369) · [worked example](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/ai-docs/src/51_http-server/20_testing.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Use a generated client against an in-memory handler, first for a valid request then a declared not-found error; verify the typed error crosses the HTTP boundary.

## effna-api-security

**Supply authenticated context from endpoint middleware.**

4.1.4 operation boundary: [http-api/HttpApiMiddleware](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApiMiddleware.ts), [http-api/HttpApiSecurity](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApiSecurity.ts).

Upstream witness: [httpapi/HttpApiSecurity.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/httpapi/HttpApiSecurity.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Run the same endpoint with and without its required credential; unauthorized input bypasses the handler, and authenticated input receives the service installed by middleware.

## effna-api-openapi

**Derive machine-readable paths, schemas and documentation routes.**

4.1.4 operation boundary: [http-api/OpenApi](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/OpenApi.ts), [http-api/HttpApiScalar](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApiScalar.ts), [http-api/HttpApiSwagger](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApiSwagger.ts).

Upstream witness: [httpapi/OpenApi.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/httpapi/OpenApi.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Generate docs from a grouped API with shared schema and security; paths contain declared methods, shared component references resolve, and security is on the intended operation.
