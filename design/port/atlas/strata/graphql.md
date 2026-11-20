---
type: ArchitectureInventory
title: "Typed GraphQL operations and resolution"
description: "GraphQL groups bind documents to variable/result schemas; clients interpret responses and protocol errors. Resolver combines calls without mixing field aliases or identities. Server storage is external."
resource: /design/port/atlas/strata/graphql.md
status: draft
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e08bcc178ffedVnH9dAJj9hwEj", title: Pinned source audit and Beads decomposition }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md", title: Upstream guide at the audited revision }
---

# Typed GraphQL operations and resolution

`effna-graphql` · [Atlas](../README.md)

GraphQL groups bind documents to variable/result schemas; clients interpret responses and protocol errors. Resolver combines calls without mixing field aliases or identities. Server storage is external.

**Open Zena question:** How should generated operation types interoperate with runtime schemas and partial data?

## effna-graphql-call

**Execute typed operations with middleware, errors, pages and test handlers.**

4.1.4 operation boundary: [graphql/GraphQL](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/graphql/GraphQL.ts), [graphql/GraphQLGroup](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/graphql/GraphQLGroup.ts), [graphql/GraphQLClient](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/graphql/GraphQLClient.ts), [graphql/GraphQLMiddleware](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/graphql/GraphQLMiddleware.ts), [graphql/GraphQLClientError](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/graphql/GraphQLClientError.ts).

Upstream witness: [graphql/GraphQLClient.pages.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/graphql/GraphQLClient.pages.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Drive a cursor connection through two pages using a layerTest handler. Preserve a GraphQL error's path/extensions and distinguish it from transport failure.

## effna-graphql-transport

**Run single results and subscriptions over selected transports.**

4.1.4 operation boundary: [graphql/GraphQLProtocol](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/graphql/GraphQLProtocol.ts).

Upstream witness: [graphql/GraphQLClient.subscriptions.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/graphql/GraphQLClient.subscriptions.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Consume two subscription events then unsubscribe; verify session teardown and that a late event is not delivered to the finished subscriber.

## effna-graphql-batch

**Coalesce keyed and aliased GraphQL operations.**

4.1.4 operation boundary: [graphql/GraphQLResolver](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/graphql/GraphQLResolver.ts).

Upstream witness: [Batching single-item lookups with aliases](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md#L389) · [worked example](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/ai-docs/src/52_graphql/40_aliased-batching.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Request distinct keys concurrently over a single-item endpoint; expect one aliased document. Reverse the reply field order and recover the right result for each key.
