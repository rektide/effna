---
type: ArchitectureInventory
title: "Coverage ledger"
description: "Workspace packages, exports and named exclusions, expanded against tracked source files."
resource: /design/port/atlas/coverage.md
status: draft
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e08bcc178ffedVnH9dAJj9hwEj", title: Pinned source audit and Beads decomposition }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md", title: Upstream guide at the audited revision }
---

# Coverage ledger

32 guide headings (including the title), 41 linked documents, 52 member manifests, 834 distinct (package, export subpath) pairs, 10 additional bin declarations. Of the 462 `effect` imports: 431 implementation-bearing imports assigned, 4 explicit module exclusions, 26 namespace barrels and 1 manifest. 29 epics, 196 children.

[Guide crosswalk](guide.md) · [Large-module operations](operations.md) · [Atlas and verification](README.md)

Source manifests govern the audit, including private tooling: `.` is the root and `./x` the import `/x`. Package version is read per manifest, not assumed. External package sections list exact keys relative to the named package, including exposed nested files. Bins are separate even where their targets are not importable. Root `package.json` orchestrates the monorepo (X-build); only member manifests count. Workspace patterns with no tracked member add no phantom packages.

¹ Stability labels are distinct `@stability` annotations found in that source file; `unmarked` is not a stability promise. An unstable module still has an owner. Null subpath exclusions are applied before counting.

| Workspace manifest | Version | Imports | Disposition |
|---|---|---:|---|
| [ai-docs](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/ai-docs/package.json) | 0.0.0 | 0 | X-docs: worked TypeScript programs are evidence, not a second implementation; see [guide](guide.md). |
| [@effect/ai-amazon-bedrock](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/ai/amazon-bedrock/package.json) | 4.1.4 | 6 | X-provider: provider-specific wire schemas, models and credentials. Portable behavior: [effna-ai-generate](strata/ai.md#effna-ai-generate), [effna-ai-specialists](strata/ai.md#effna-ai-specialists), [effna-ai-tools](strata/ai.md#effna-ai-tools). |
| [@effect/ai-anthropic](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/ai/anthropic/package.json) | 4.1.4 | 10 | X-provider: provider-specific wire schemas, models and credentials. Portable behavior: [effna-ai-generate](strata/ai.md#effna-ai-generate), [effna-ai-specialists](strata/ai.md#effna-ai-specialists), [effna-ai-tools](strata/ai.md#effna-ai-tools). |
| [@effect/ai-cloudflare](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/ai/cloudflare/package.json) | 4.1.4 | 5 | X-provider: provider-specific wire schemas, models and credentials. Portable behavior: [effna-ai-generate](strata/ai.md#effna-ai-generate), [effna-ai-specialists](strata/ai.md#effna-ai-specialists), [effna-ai-tools](strata/ai.md#effna-ai-tools). |
| [@effect/ai-openai-compat](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/ai/openai-compat/package.json) | 4.1.4 | 8 | X-provider: provider-specific wire schemas, models and credentials. Portable behavior: [effna-ai-generate](strata/ai.md#effna-ai-generate), [effna-ai-specialists](strata/ai.md#effna-ai-specialists), [effna-ai-tools](strata/ai.md#effna-ai-tools). |
| [@effect/ai-openai](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/ai/openai/package.json) | 4.1.4 | 14 | X-provider: provider-specific wire schemas, models and credentials. Portable behavior: [effna-ai-generate](strata/ai.md#effna-ai-generate), [effna-ai-specialists](strata/ai.md#effna-ai-specialists), [effna-ai-tools](strata/ai.md#effna-ai-tools). |
| [@effect/ai-openrouter](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/ai/openrouter/package.json) | 4.1.4 | 10 | X-provider: provider-specific wire schemas, models and credentials. Portable behavior: [effna-ai-generate](strata/ai.md#effna-ai-generate), [effna-ai-specialists](strata/ai.md#effna-ai-specialists), [effna-ai-tools](strata/ai.md#effna-ai-tools). |
| [@effect/ai-typesafe](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/ai/typesafe/package.json) | 4.1.4 | 6 | X-provider: provider-specific wire schemas, models and credentials. Portable behavior: [effna-ai-generate](strata/ai.md#effna-ai-generate), [effna-ai-specialists](strata/ai.md#effna-ai-specialists), [effna-ai-tools](strata/ai.md#effna-ai-tools). |
| [@effect/atom-react](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/atom/react/package.json) | 4.1.4 | 6 | X-view: JS frontend lifecycle bindings; portable graph and hydration: [effna-reactive-registry](strata/reactive.md#effna-reactive-registry), [effna-reactive-results](strata/reactive.md#effna-reactive-results). |
| [@effect/atom-solid](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/atom/solid/package.json) | 4.1.4 | 4 | X-view: JS frontend lifecycle bindings; portable graph and hydration: [effna-reactive-registry](strata/reactive.md#effna-reactive-registry), [effna-reactive-results](strata/reactive.md#effna-reactive-results). |
| [@effect/atom-vue](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/atom/vue/package.json) | 4.1.4 | 2 | X-view: JS frontend lifecycle bindings; portable graph and hydration: [effna-reactive-registry](strata/reactive.md#effna-reactive-registry), [effna-reactive-results](strata/reactive.md#effna-reactive-results). |
| [@effect/chat-discord](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/chat/discord/package.json) | 4.1.4 | 3 | X-messenger: messaging-platform adapter, credentials and webhooks; portable events and replies: [effna-chat-dispatch](strata/chat.md#effna-chat-dispatch), [effna-chat-render](strata/chat.md#effna-chat-render). |
| [@effect/chat-slack](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/chat/slack/package.json) | 4.1.4 | 4 | X-messenger: messaging-platform adapter, credentials and webhooks; portable events and replies: [effna-chat-dispatch](strata/chat.md#effna-chat-dispatch), [effna-chat-render](strata/chat.md#effna-chat-render). |
| [@effect/chat-teams](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/chat/teams/package.json) | 4.1.4 | 3 | X-messenger: messaging-platform adapter, credentials and webhooks; portable events and replies: [effna-chat-dispatch](strata/chat.md#effna-chat-dispatch), [effna-chat-render](strata/chat.md#effna-chat-render). |
| [@effect/chat-telegram](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/chat/telegram/package.json) | 4.1.4 | 4 | X-messenger: messaging-platform adapter, credentials and webhooks; portable events and replies: [effna-chat-dispatch](strata/chat.md#effna-chat-dispatch), [effna-chat-render](strata/chat.md#effna-chat-render). |
| [@effect/chat-whatsapp](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/chat/whatsapp/package.json) | 4.1.4 | 5 | X-messenger: messaging-platform adapter, credentials and webhooks; portable events and replies: [effna-chat-dispatch](strata/chat.md#effna-chat-dispatch), [effna-chat-render](strata/chat.md#effna-chat-render). |
| [effect](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/package.json) | 4.1.4 | 462 | Behavior owners in [effect entry points](#effect). |
| [@effect/opentelemetry](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/opentelemetry/package.json) | 4.1.4 | 8 | X-sdk: JS OTel SDK integration; portable span/metric/export semantics: [effna-observe-export](strata/observe.md#effna-observe-export), [effna-observe-metric](strata/observe.md#effna-observe-metric), [effna-observe-spans](strata/observe.md#effna-observe-spans). |
| [@effect/platform-browser](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/platform/browser/package.json) | 4.1.4 | 19 | X-host: @effect/platform-browser binds a specific JS host/ABI. Port the abstract host capabilities (e.g. [effna-host-files](strata/host.md#effna-host-files), [effna-host-main](strata/host.md#effna-host-main), [effna-host-process](strata/host.md#effna-host-process)); select concrete Zena bindings separately. |
| [@effect/platform-bun](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/platform/bun/package.json) | 4.1.4 | 27 | X-host: @effect/platform-bun binds a specific JS host/ABI. Port the abstract host capabilities (e.g. [effna-host-files](strata/host.md#effna-host-files), [effna-host-main](strata/host.md#effna-host-main), [effna-host-process](strata/host.md#effna-host-process)); select concrete Zena bindings separately. |
| [@effect/platform-cloudflare](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/platform/cloudflare/package.json) | 4.1.4 | 9 | X-host: @effect/platform-cloudflare binds a specific JS host/ABI. Port the abstract host capabilities (e.g. [effna-host-files](strata/host.md#effna-host-files), [effna-host-main](strata/host.md#effna-host-main), [effna-host-process](strata/host.md#effna-host-process)); select concrete Zena bindings separately. |
| [@effect/platform-deno](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/platform/deno/package.json) | 4.1.4 | 26 | X-host: @effect/platform-deno binds a specific JS host/ABI. Port the abstract host capabilities (e.g. [effna-host-files](strata/host.md#effna-host-files), [effna-host-main](strata/host.md#effna-host-main), [effna-host-process](strata/host.md#effna-host-process)); select concrete Zena bindings separately. |
| [@effect/platform-node-shared](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/platform/node-shared/package.json) | 4.1.4 | 19 | X-host: @effect/platform-node-shared binds a specific JS host/ABI. Port the abstract host capabilities (e.g. [effna-host-files](strata/host.md#effna-host-files), [effna-host-main](strata/host.md#effna-host-main), [effna-host-process](strata/host.md#effna-host-process)); select concrete Zena bindings separately. |
| [@effect/platform-node](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/platform/node/package.json) | 4.1.4 | 31 | X-host: @effect/platform-node binds a specific JS host/ABI. Port the abstract host capabilities (e.g. [effna-host-files](strata/host.md#effna-host-files), [effna-host-main](strata/host.md#effna-host-main), [effna-host-process](strata/host.md#effna-host-process)); select concrete Zena bindings separately. |
| [@effect/sql-clickhouse](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/sql/clickhouse/package.json) | 4.1.4 | 4 | X-driver: concrete database driver and dialect bindings, not required to reproduce the portable statement/session contracts [effna-sql-compile](strata/sql.md#effna-sql-compile), [effna-sql-migrate](strata/sql.md#effna-sql-migrate), [effna-sql-session](strata/sql.md#effna-sql-session). |
| [@effect/sql-d1](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/sql/d1/package.json) | 4.1.4 | 3 | X-driver: concrete database driver and dialect bindings, not required to reproduce the portable statement/session contracts [effna-sql-compile](strata/sql.md#effna-sql-compile), [effna-sql-migrate](strata/sql.md#effna-sql-migrate), [effna-sql-session](strata/sql.md#effna-sql-session). |
| [@effect/sql-libsql](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/sql/libsql/package.json) | 4.1.4 | 4 | X-driver: concrete database driver and dialect bindings, not required to reproduce the portable statement/session contracts [effna-sql-compile](strata/sql.md#effna-sql-compile), [effna-sql-migrate](strata/sql.md#effna-sql-migrate), [effna-sql-session](strata/sql.md#effna-sql-session). |
| [@effect/sql-mssql](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/sql/mssql/package.json) | 4.1.4 | 6 | X-driver: concrete database driver and dialect bindings, not required to reproduce the portable statement/session contracts [effna-sql-compile](strata/sql.md#effna-sql-compile), [effna-sql-migrate](strata/sql.md#effna-sql-migrate), [effna-sql-session](strata/sql.md#effna-sql-session). |
| [@effect/sql-mysql2](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/sql/mysql2/package.json) | 4.1.4 | 4 | X-driver: concrete database driver and dialect bindings, not required to reproduce the portable statement/session contracts [effna-sql-compile](strata/sql.md#effna-sql-compile), [effna-sql-migrate](strata/sql.md#effna-sql-migrate), [effna-sql-session](strata/sql.md#effna-sql-session). |
| [@effect/sql-pg](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/sql/pg/package.json) | 4.1.4 | 9 | X-driver: concrete database driver and dialect bindings, not required to reproduce the portable statement/session contracts [effna-sql-compile](strata/sql.md#effna-sql-compile), [effna-sql-migrate](strata/sql.md#effna-sql-migrate), [effna-sql-session](strata/sql.md#effna-sql-session). |
| [@effect/sql-pglite](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/sql/pglite/package.json) | 4.1.4 | 4 | X-driver: concrete database driver and dialect bindings, not required to reproduce the portable statement/session contracts [effna-sql-compile](strata/sql.md#effna-sql-compile), [effna-sql-migrate](strata/sql.md#effna-sql-migrate), [effna-sql-session](strata/sql.md#effna-sql-session). |
| [@effect/sql-sqlite-bun](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/sql/sqlite-bun/package.json) | 4.1.4 | 4 | X-driver: concrete database driver and dialect bindings, not required to reproduce the portable statement/session contracts [effna-sql-compile](strata/sql.md#effna-sql-compile), [effna-sql-migrate](strata/sql.md#effna-sql-migrate), [effna-sql-session](strata/sql.md#effna-sql-session). |
| [@effect/sql-sqlite-do](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/sql/sqlite-do/package.json) | 4.1.4 | 4 | X-driver: concrete database driver and dialect bindings, not required to reproduce the portable statement/session contracts [effna-sql-compile](strata/sql.md#effna-sql-compile), [effna-sql-migrate](strata/sql.md#effna-sql-migrate), [effna-sql-session](strata/sql.md#effna-sql-session). |
| [@effect/sql-sqlite-node](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/sql/sqlite-node/package.json) | 4.1.4 | 4 | X-driver: concrete database driver and dialect bindings, not required to reproduce the portable statement/session contracts [effna-sql-compile](strata/sql.md#effna-sql-compile), [effna-sql-migrate](strata/sql.md#effna-sql-migrate), [effna-sql-session](strata/sql.md#effna-sql-session). |
| [@effect/sql-sqlite-react-native](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/sql/sqlite-react-native/package.json) | 4.1.4 | 4 | X-driver: concrete database driver and dialect bindings, not required to reproduce the portable statement/session contracts [effna-sql-compile](strata/sql.md#effna-sql-compile), [effna-sql-migrate](strata/sql.md#effna-sql-migrate), [effna-sql-session](strata/sql.md#effna-sql-session). |
| [@effect/sql-sqlite-wasm](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/sql/sqlite-wasm/package.json) | 4.1.4 | 6 | X-driver: concrete database driver and dialect bindings, not required to reproduce the portable statement/session contracts [effna-sql-compile](strata/sql.md#effna-sql-compile), [effna-sql-migrate](strata/sql.md#effna-sql-migrate), [effna-sql-session](strata/sql.md#effna-sql-session). |
| [@effect/ai-codegen](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/tools/ai-codegen/package.json) | 0.0.0 | 7 | X-tool: development, generation or release utility for the TS workspace. Its CLI, metadata and emitted JS/TS are not portable runtime contracts. |
| [@effect/ai-docgen](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/tools/ai-docgen/package.json) | 0.0.0 | 2 | X-tool: development, generation or release utility for the TS workspace. Its CLI, metadata and emitted JS/TS are not portable runtime contracts. |
| [@effect/api-diff](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/tools/api-diff/package.json) | 0.0.0 | 13 | X-tool: development, generation or release utility for the TS workspace. Its CLI, metadata and emitted JS/TS are not portable runtime contracts. |
| [@effect/bundle](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/tools/bundle/package.json) | 0.0.0 | 7 | X-tool: development, generation or release utility for the TS workspace. Its CLI, metadata and emitted JS/TS are not portable runtime contracts. |
| [@effect/docgen](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/tools/docgen/package.json) | 4.1.4 | 11 | X-tool: development, generation or release utility for the TS workspace. Its CLI, metadata and emitted JS/TS are not portable runtime contracts. |
| [@effect/doctest](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/tools/doctest/package.json) | 4.1.4 | 8 | X-tool: development, generation or release utility for the TS workspace. Its CLI, metadata and emitted JS/TS are not portable runtime contracts. |
| [@effect/eventlog-server](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/tools/eventlog-server/package.json) | 0.0.0 | 0 | X-executable: example/deployable JS replication server; server protocol: [effna-eventlog-replicate](strata/eventlog.md#effna-eventlog-replicate), [effna-eventlog-secure](strata/eventlog.md#effna-eventlog-secure). |
| [@effect/graphql-generator](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/tools/graphql-generator/package.json) | 4.1.4 | 3 | X-tool: development, generation or release utility for the TS workspace. Its CLI, metadata and emitted JS/TS are not portable runtime contracts. |
| [@effect/jsdocs](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/tools/jsdocs/package.json) | 0.0.0 | 3 | X-tool: development, generation or release utility for the TS workspace. Its CLI, metadata and emitted JS/TS are not portable runtime contracts. |
| [@effect/npm-promote](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/tools/npm-promote/package.json) | 0.0.0 | 10 | X-tool: development, generation or release utility for the TS workspace. Its CLI, metadata and emitted JS/TS are not portable runtime contracts. |
| [@effect/openapi-generator](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/tools/openapi-generator/package.json) | 4.1.4 | 9 | X-tool: development, generation or release utility for the TS workspace. Its CLI, metadata and emitted JS/TS are not portable runtime contracts. |
| [@effect/oxc](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/tools/oxc/package.json) | 0.0.0 | 8 | X-tool: development, generation or release utility for the TS workspace. Its CLI, metadata and emitted JS/TS are not portable runtime contracts. |
| [@effect/utils](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/tools/utils/package.json) | 0.0.0 | 3 | X-tool: development, generation or release utility for the TS workspace. Its CLI, metadata and emitted JS/TS are not portable runtime contracts. |
| [@effect/vitest](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/vitest/package.json) | 4.1.4 | 3 | X-runner: Vitest extension API is JS-specific; scoped/live tests and fixtures: [effna-observe-test-runner](strata/observe.md#effna-observe-test-runner), [effna-observe-test-services](strata/observe.md#effna-observe-test-services). |
| [scratchpad](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/scratchpad/package.json) | 0.0.0 | 0 | X-scratch: development experiments, no runtime API. |
| [scripts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/scripts/package.json) | 0.0.0 | 0 | X-build: monorepo maintenance and release automation, no runtime API. |

## ai-docs

X-docs: worked TypeScript programs are evidence, not a second implementation; see [guide](guide.md).

All of these manifest-resolved imports inherit that disposition: none (no exports map).


## @effect/ai-amazon-bedrock

X-provider: provider-specific wire schemas, models and credentials. Portable behavior: [effna-ai-generate](strata/ai.md#effna-ai-generate), [effna-ai-specialists](strata/ai.md#effna-ai-specialists), [effna-ai-tools](strata/ai.md#effna-ai-tools).

All of these manifest-resolved imports inherit that disposition: `.`, `./AmazonBedrockClient`, `./AmazonBedrockConfig`, `./AmazonBedrockLanguageModel`, `./AmazonBedrockSchema`, `./package.json`.


## @effect/ai-anthropic

X-provider: provider-specific wire schemas, models and credentials. Portable behavior: [effna-ai-generate](strata/ai.md#effna-ai-generate), [effna-ai-specialists](strata/ai.md#effna-ai-specialists), [effna-ai-tools](strata/ai.md#effna-ai-tools).

All of these manifest-resolved imports inherit that disposition: `.`, `./AnthropicClient`, `./AnthropicConfig`, `./AnthropicError`, `./AnthropicLanguageModel`, `./AnthropicTelemetry`, `./AnthropicTool`, `./AnthropicWorkloadIdentity`, `./Generated`, `./package.json`.


## @effect/ai-cloudflare

X-provider: provider-specific wire schemas, models and credentials. Portable behavior: [effna-ai-generate](strata/ai.md#effna-ai-generate), [effna-ai-specialists](strata/ai.md#effna-ai-specialists), [effna-ai-tools](strata/ai.md#effna-ai-tools).

All of these manifest-resolved imports inherit that disposition: `.`, `./CloudflareClient`, `./CloudflareDecisionModel`, `./CloudflareSchema`, `./package.json`.


## @effect/ai-openai-compat

X-provider: provider-specific wire schemas, models and credentials. Portable behavior: [effna-ai-generate](strata/ai.md#effna-ai-generate), [effna-ai-specialists](strata/ai.md#effna-ai-specialists), [effna-ai-tools](strata/ai.md#effna-ai-tools).

All of these manifest-resolved imports inherit that disposition: `.`, `./OpenAiClient`, `./OpenAiConfig`, `./OpenAiEmbeddingModel`, `./OpenAiError`, `./OpenAiLanguageModel`, `./OpenAiTelemetry`, `./package.json`.


## @effect/ai-openai

X-provider: provider-specific wire schemas, models and credentials. Portable behavior: [effna-ai-generate](strata/ai.md#effna-ai-generate), [effna-ai-specialists](strata/ai.md#effna-ai-specialists), [effna-ai-tools](strata/ai.md#effna-ai-tools).

All of these manifest-resolved imports inherit that disposition: `.`, `./Generated`, `./OpenAiClient`, `./OpenAiClientGenerated`, `./OpenAiConfig`, `./OpenAiDecisionModel`, `./OpenAiEmbeddingModel`, `./OpenAiError`, `./OpenAiLanguageModel`, `./OpenAiSchema`, `./OpenAiTelemetry`, `./OpenAiTool`, `./OpenAiWorkloadIdentity`, `./package.json`.


## @effect/ai-openrouter

X-provider: provider-specific wire schemas, models and credentials. Portable behavior: [effna-ai-generate](strata/ai.md#effna-ai-generate), [effna-ai-specialists](strata/ai.md#effna-ai-specialists), [effna-ai-tools](strata/ai.md#effna-ai-tools).

All of these manifest-resolved imports inherit that disposition: `.`, `./Generated`, `./OpenRouterClient`, `./OpenRouterConfig`, `./OpenRouterDecisionModel`, `./OpenRouterError`, `./OpenRouterLanguageModel`, `./OpenRouterSchema`, `./OpenRouterWorkloadIdentity`, `./package.json`.


## @effect/ai-typesafe

X-provider: provider-specific wire schemas, models and credentials. Portable behavior: [effna-ai-generate](strata/ai.md#effna-ai-generate), [effna-ai-specialists](strata/ai.md#effna-ai-specialists), [effna-ai-tools](strata/ai.md#effna-ai-tools).

All of these manifest-resolved imports inherit that disposition: `.`, `./TypeSafeClient`, `./TypeSafeConfig`, `./TypeSafeDecisionModel`, `./TypeSafeSchema`, `./package.json`.


## @effect/atom-react

X-view: JS frontend lifecycle bindings; portable graph and hydration: [effna-reactive-registry](strata/reactive.md#effna-reactive-registry), [effna-reactive-results](strata/reactive.md#effna-reactive-results).

All of these manifest-resolved imports inherit that disposition: `.`, `./Hooks`, `./ReactHydration`, `./RegistryContext`, `./ScopedAtom`, `./package.json`.


## @effect/atom-solid

X-view: JS frontend lifecycle bindings; portable graph and hydration: [effna-reactive-registry](strata/reactive.md#effna-reactive-registry), [effna-reactive-results](strata/reactive.md#effna-reactive-results).

All of these manifest-resolved imports inherit that disposition: `.`, `./Hooks`, `./RegistryContext`, `./package.json`.


## @effect/atom-vue

X-view: JS frontend lifecycle bindings; portable graph and hydration: [effna-reactive-registry](strata/reactive.md#effna-reactive-registry), [effna-reactive-results](strata/reactive.md#effna-reactive-results).

All of these manifest-resolved imports inherit that disposition: `.`, `./package.json`.


## @effect/chat-discord

X-messenger: messaging-platform adapter, credentials and webhooks; portable events and replies: [effna-chat-dispatch](strata/chat.md#effna-chat-dispatch), [effna-chat-render](strata/chat.md#effna-chat-render).

All of these manifest-resolved imports inherit that disposition: `.`, `./DiscordChat`, `./package.json`.


## @effect/chat-slack

X-messenger: messaging-platform adapter, credentials and webhooks; portable events and replies: [effna-chat-dispatch](strata/chat.md#effna-chat-dispatch), [effna-chat-render](strata/chat.md#effna-chat-render).

All of these manifest-resolved imports inherit that disposition: `.`, `./SlackChat`, `./SlackWebApi`, `./package.json`.


## @effect/chat-teams

X-messenger: messaging-platform adapter, credentials and webhooks; portable events and replies: [effna-chat-dispatch](strata/chat.md#effna-chat-dispatch), [effna-chat-render](strata/chat.md#effna-chat-render).

All of these manifest-resolved imports inherit that disposition: `.`, `./TeamsChat`, `./package.json`.


## @effect/chat-telegram

X-messenger: messaging-platform adapter, credentials and webhooks; portable events and replies: [effna-chat-dispatch](strata/chat.md#effna-chat-dispatch), [effna-chat-render](strata/chat.md#effna-chat-render).

All of these manifest-resolved imports inherit that disposition: `.`, `./TelegramBotApi`, `./TelegramChat`, `./package.json`.


## @effect/chat-whatsapp

X-messenger: messaging-platform adapter, credentials and webhooks; portable events and replies: [effna-chat-dispatch](strata/chat.md#effna-chat-dispatch), [effna-chat-render](strata/chat.md#effna-chat-render).

All of these manifest-resolved imports inherit that disposition: `.`, `./WhatsAppChat`, `./WhatsAppGraphApi`, `./WhatsAppUpdate`, `./package.json`.


## effect

Behavior owners in [effect entry points](#effect).

| Import relative to `effect` | Source / stability¹ | Work or exclusion |
|---|---|---|
| `.` | [index](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/index.ts) · experimental/stable/unstable | X-barrel: namespace/re-export route; contracts assigned to its member modules in this table. |
| `./Arbitrary` | [Arbitrary](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Arbitrary.ts) · unstable | [effna-schema-derive](strata/schema.md#effna-schema-derive) |
| `./Array` | [Array](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Array.ts) · stable | [effna-collections-ordering](strata/collections.md#effna-collections-ordering), [effna-collections-sequence](strata/collections.md#effna-collections-sequence) |
| `./BigDecimal` | [BigDecimal](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/BigDecimal.ts) · stable | [effna-values-precision](strata/values.md#effna-values-precision) |
| `./BigInt` | [BigInt](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/BigInt.ts) · stable/unstable | [effna-values-scalar](strata/values.md#effna-values-scalar) |
| `./Boolean` | [Boolean](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Boolean.ts) · stable | [effna-values-truth](strata/values.md#effna-values-truth) |
| `./Brand` | [Brand](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Brand.ts) · stable | [effna-values-opaque](strata/values.md#effna-values-opaque) |
| `./ByteSize` | [ByteSize](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ByteSize.ts) · unstable | [effna-values-byte-size](strata/values.md#effna-values-byte-size) |
| `./Bytes` | [Bytes](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Bytes.ts) · unstable | [effna-values-byte-size](strata/values.md#effna-values-byte-size) |
| `./Cache` | [Cache](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Cache.ts) · stable | [effna-program-memo](strata/program.md#effna-program-memo) |
| `./Cause` | [Cause](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Cause.ts) · stable | [effna-outcome-annotate](strata/outcome.md#effna-outcome-annotate), [effna-outcome-reasons](strata/outcome.md#effna-outcome-reasons) |
| `./Channel` | [Channel](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Channel.ts) · stable | [effna-flow-buffer](strata/flow.md#effna-flow-buffer), [effna-flow-end](strata/flow.md#effna-flow-end), [effna-flow-lifetime](strata/flow.md#effna-flow-lifetime), [effna-flow-merge](strata/flow.md#effna-flow-merge), [effna-flow-pipe](strata/flow.md#effna-flow-pipe), [effna-flow-source](strata/flow.md#effna-flow-source) |
| `./ChannelSchema` | [ChannelSchema](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ChannelSchema.ts) · unstable | [effna-flow-pipe](strata/flow.md#effna-flow-pipe) |
| `./Chunk` | [Chunk](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Chunk.ts) · stable | [effna-collections-ordering](strata/collections.md#effna-collections-ordering), [effna-collections-sequence](strata/collections.md#effna-collections-sequence) |
| `./Clock` | [Clock](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Clock.ts) · stable | [effna-time-clock](strata/time.md#effna-time-clock), [effna-time-deadline](strata/time.md#effna-time-deadline) |
| `./Codegen` | [Codegen](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Codegen.ts) · experimental | [effna-schema-compile](strata/schema.md#effna-schema-compile) |
| `./Combiner` | [Combiner](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Combiner.ts) · stable | [effna-values-combine](strata/values.md#effna-values-combine) |
| `./Config` | [Config](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Config.ts) · stable/unstable | [effna-observe-config](strata/observe.md#effna-observe-config) |
| `./ConfigProvider` | [ConfigProvider](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ConfigProvider.ts) · stable/unstable | [effna-observe-config](strata/observe.md#effna-observe-config) |
| `./Console` | [Console](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Console.ts) · stable | [effna-observe-logs](strata/observe.md#effna-observe-logs) |
| `./Context` | [Context](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Context.ts) · stable | [effna-fiber-context](strata/fiber.md#effna-fiber-context), [effna-services-lookup](strata/services.md#effna-services-lookup) |
| `./Cron` | [Cron](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Cron.ts) · stable | [effna-time-calendar](strata/time.md#effna-time-calendar) |
| `./Data` | [Data](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Data.ts) · stable | [effna-values-identity](strata/values.md#effna-values-identity) |
| `./DateTime` | [DateTime](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/DateTime.ts) · stable | [effna-time-calendar](strata/time.md#effna-time-calendar) |
| `./Deferred` | [Deferred](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Deferred.ts) · stable | [effna-coord-deferred](strata/coord.md#effna-coord-deferred) |
| `./Differ` | [Differ](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Differ.ts) · stable | [effna-collections-patch](strata/collections.md#effna-collections-patch) |
| `./Duration` | [Duration](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Duration.ts) · stable | [effna-time-clock](strata/time.md#effna-time-clock) |
| `./Effect` | [Effect](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts) · stable/unstable | [effna-fiber-async](strata/fiber.md#effna-fiber-async), [effna-fiber-context](strata/fiber.md#effna-fiber-context), [effna-fiber-continuations](strata/fiber.md#effna-fiber-continuations), [effna-fiber-evaluate](strata/fiber.md#effna-fiber-evaluate), [effna-fiber-mask](strata/fiber.md#effna-fiber-mask), [effna-fiber-run](strata/fiber.md#effna-fiber-run), [effna-fiber-supervise](strata/fiber.md#effna-fiber-supervise), [effna-observe-spans](strata/observe.md#effna-observe-spans), [effna-program-construct](strata/program.md#effna-program-construct), [effna-program-generator](strata/program.md#effna-program-generator), [effna-program-memo](strata/program.md#effna-program-memo), [effna-program-race](strata/program.md#effna-program-race), [effna-program-recover](strata/program.md#effna-program-recover), [effna-program-sequence](strata/program.md#effna-program-sequence), [effna-program-traverse](strata/program.md#effna-program-traverse), [effna-scope-acquire](strata/scope.md#effna-scope-acquire), [effna-scope-on-exit](strata/scope.md#effna-scope-on-exit), [effna-stm-journal](strata/stm.md#effna-stm-journal), [effna-time-deadline](strata/time.md#effna-time-deadline), [effna-time-retry](strata/time.md#effna-time-retry) |
| `./Effectable` | [Effectable](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effectable.ts) · stable | [effna-program-construct](strata/program.md#effna-program-construct) |
| `./Equal` | [Equal](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Equal.ts) · stable | [effna-values-identity](strata/values.md#effna-values-identity) |
| `./Equivalence` | [Equivalence](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Equivalence.ts) · stable | [effna-values-ordering](strata/values.md#effna-values-ordering) |
| `./ErrorReporter` | [ErrorReporter](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ErrorReporter.ts) · unstable | [effna-observe-logs](strata/observe.md#effna-observe-logs) |
| `./ExecutionPlan` | [ExecutionPlan](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ExecutionPlan.ts) · unstable | [effna-time-plan](strata/time.md#effna-time-plan) |
| `./Exit` | [Exit](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Exit.ts) · stable | [effna-outcome-exit](strata/outcome.md#effna-outcome-exit) |
| `./Fiber` | [Fiber](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Fiber.ts) · stable | [effna-fiber-context](strata/fiber.md#effna-fiber-context), [effna-fiber-observe](strata/fiber.md#effna-fiber-observe), [effna-fiber-supervise](strata/fiber.md#effna-fiber-supervise) |
| `./FiberHandle` | [FiberHandle](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/FiberHandle.ts) · stable | [effna-fiber-registry](strata/fiber.md#effna-fiber-registry) |
| `./FiberMap` | [FiberMap](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/FiberMap.ts) · stable | [effna-fiber-registry](strata/fiber.md#effna-fiber-registry) |
| `./FiberSet` | [FiberSet](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/FiberSet.ts) · stable | [effna-fiber-registry](strata/fiber.md#effna-fiber-registry) |
| `./FileSystem` | [FileSystem](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/FileSystem.ts) · unstable | [effna-host-files](strata/host.md#effna-host-files) |
| `./Filter` | [Filter](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Filter.ts) · stable | [effna-values-guards](strata/values.md#effna-values-guards) |
| `./Formatter` | [Formatter](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Formatter.ts) · stable | [effna-values-inspection](strata/values.md#effna-values-inspection) |
| `./Function` | [Function](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Function.ts) · stable | [effna-values-composition](strata/values.md#effna-values-composition) |
| `./Glob` | [Glob](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Glob.ts) · experimental | [effna-host-files](strata/host.md#effna-host-files) |
| `./Graph` | [Graph](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Graph.ts) · unstable | [effna-collections-graph](strata/collections.md#effna-collections-graph), [effna-collections-graph-edit](strata/collections.md#effna-collections-graph-edit) |
| `./HKT` | [HKT](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/HKT.ts) · stable | X-types: TypeScript higher-kinded type encoding, not a runtime service. |
| `./Hash` | [Hash](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Hash.ts) · stable | [effna-values-identity](strata/values.md#effna-values-identity) |
| `./HashMap` | [HashMap](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/HashMap.ts) · stable | [effna-collections-hash](strata/collections.md#effna-collections-hash) |
| `./HashRing` | [HashRing](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/HashRing.ts) · unstable | [effna-collections-ring](strata/collections.md#effna-collections-ring) |
| `./HashSet` | [HashSet](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/HashSet.ts) · stable | [effna-collections-hash](strata/collections.md#effna-collections-hash) |
| `./Inspectable` | [Inspectable](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Inspectable.ts) · stable | [effna-values-inspection](strata/values.md#effna-values-inspection) |
| `./Iterable` | [Iterable](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Iterable.ts) · stable | [effna-collections-iterate](strata/collections.md#effna-collections-iterate) |
| `./JsonPatch` | [JsonPatch](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/JsonPatch.ts) · stable | [effna-collections-patch](strata/collections.md#effna-collections-patch) |
| `./JsonPointer` | [JsonPointer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/JsonPointer.ts) · stable | [effna-collections-patch](strata/collections.md#effna-collections-patch) |
| `./JsonSchema` | [JsonSchema](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/JsonSchema.ts) · stable | [effna-schema-represent](strata/schema.md#effna-schema-represent) |
| `./Latch` | [Latch](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Latch.ts) · stable | [effna-coord-latch](strata/coord.md#effna-coord-latch) |
| `./Layer` | [Layer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Layer.ts) · stable | [effna-observe-test-runner](strata/observe.md#effna-observe-test-runner), [effna-services-build](strata/services.md#effna-services-build), [effna-services-launch](strata/services.md#effna-services-launch), [effna-services-memo](strata/services.md#effna-services-memo), [effna-services-recover](strata/services.md#effna-services-recover) |
| `./LayerMap` | [LayerMap](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/LayerMap.ts) · unstable | [effna-services-dynamic](strata/services.md#effna-services-dynamic) |
| `./LayerRef` | [LayerRef](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/LayerRef.ts) · unstable | [effna-services-dynamic](strata/services.md#effna-services-dynamic) |
| `./LogLevel` | [LogLevel](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/LogLevel.ts) · stable | [effna-observe-logs](strata/observe.md#effna-observe-logs) |
| `./Logger` | [Logger](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Logger.ts) · stable/unstable | [effna-observe-logs](strata/observe.md#effna-observe-logs) |
| `./ManagedRuntime` | [ManagedRuntime](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ManagedRuntime.ts) · stable | [effna-services-managed](strata/services.md#effna-services-managed) |
| `./Match` | [Match](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Match.ts) · stable/unstable | [effna-values-guards](strata/values.md#effna-values-guards) |
| `./Metric` | [Metric](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Metric.ts) · stable/unstable | [effna-observe-metric](strata/observe.md#effna-observe-metric) |
| `./MutableHashMap` | [MutableHashMap](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/MutableHashMap.ts) · stable | [effna-collections-mutable](strata/collections.md#effna-collections-mutable) |
| `./MutableHashSet` | [MutableHashSet](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/MutableHashSet.ts) · stable | [effna-collections-mutable](strata/collections.md#effna-collections-mutable) |
| `./MutableList` | [MutableList](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/MutableList.ts) · stable | [effna-collections-mutable](strata/collections.md#effna-collections-mutable) |
| `./MutableRef` | [MutableRef](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/MutableRef.ts) · stable | [effna-collections-mutable](strata/collections.md#effna-collections-mutable) |
| `./Newtype` | [Newtype](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Newtype.ts) · unstable | [effna-values-opaque](strata/values.md#effna-values-opaque) |
| `./NonEmptyIterable` | [NonEmptyIterable](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/NonEmptyIterable.ts) · stable | [effna-collections-iterate](strata/collections.md#effna-collections-iterate) |
| `./Number` | [Number](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Number.ts) · stable | [effna-values-scalar](strata/values.md#effna-values-scalar) |
| `./Optic` | [Optic](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Optic.ts) · stable | [effna-collections-products](strata/collections.md#effna-collections-products) |
| `./Option` | [Option](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Option.ts) · stable | [effna-values-optional](strata/values.md#effna-values-optional) |
| `./Order` | [Order](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Order.ts) · stable | [effna-values-ordering](strata/values.md#effna-values-ordering) |
| `./Ordering` | [Ordering](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Ordering.ts) · stable | [effna-values-ordering](strata/values.md#effna-values-ordering) |
| `./PartitionedSemaphore` | [PartitionedSemaphore](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/PartitionedSemaphore.ts) · unstable | [effna-coord-partitions](strata/coord.md#effna-coord-partitions), [effna-coord-permits](strata/coord.md#effna-coord-permits) |
| `./Path` | [Path](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Path.ts) · unstable | [effna-host-files](strata/host.md#effna-host-files) |
| `./Pipeable` | [Pipeable](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Pipeable.ts) · stable | [effna-values-composition](strata/values.md#effna-values-composition) |
| `./PlatformError` | [PlatformError](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/PlatformError.ts) · unstable | [effna-host-files](strata/host.md#effna-host-files) |
| `./Pool` | [Pool](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Pool.ts) · stable/unstable | [effna-scope-pool](strata/scope.md#effna-scope-pool) |
| `./Predicate` | [Predicate](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Predicate.ts) · stable | [effna-values-guards](strata/values.md#effna-values-guards) |
| `./PrimaryKey` | [PrimaryKey](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/PrimaryKey.ts) · stable | [effna-persistence-kv](strata/persistence.md#effna-persistence-kv) |
| `./PubSub` | [PubSub](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/PubSub.ts) · stable | [effna-coord-fanout](strata/coord.md#effna-coord-fanout) |
| `./Pull` | [Pull](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Pull.ts) · stable | [effna-flow-end](strata/flow.md#effna-flow-end) |
| `./Queue` | [Queue](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Queue.ts) · stable | [effna-coord-end](strata/coord.md#effna-coord-end), [effna-coord-queue](strata/coord.md#effna-coord-queue) |
| `./Random` | [Random](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Random.ts) · stable | [effna-time-random](strata/time.md#effna-time-random) |
| `./Rational` | [Rational](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Rational.ts) · unstable | [effna-values-precision](strata/values.md#effna-values-precision) |
| `./RcMap` | [RcMap](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/RcMap.ts) · stable | [effna-scope-lease](strata/scope.md#effna-scope-lease) |
| `./RcRef` | [RcRef](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/RcRef.ts) · stable | [effna-scope-lease](strata/scope.md#effna-scope-lease) |
| `./Record` | [Record](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Record.ts) · stable | [effna-collections-products](strata/collections.md#effna-collections-products) |
| `./Redactable` | [Redactable](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Redactable.ts) · stable | [effna-values-inspection](strata/values.md#effna-values-inspection) |
| `./Redacted` | [Redacted](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Redacted.ts) · stable | [effna-values-inspection](strata/values.md#effna-values-inspection) |
| `./Reducer` | [Reducer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Reducer.ts) · stable | [effna-values-combine](strata/values.md#effna-values-combine) |
| `./Ref` | [Ref](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Ref.ts) · stable | [effna-coord-refs](strata/coord.md#effna-coord-refs) |
| `./References` | [References](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/References.ts) · stable | [effna-services-lookup](strata/services.md#effna-services-lookup) |
| `./RegExp` | [RegExp](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/RegExp.ts) · stable | [effna-values-text](strata/values.md#effna-values-text) |
| `./Request` | [Request](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Request.ts) · stable | [effna-services-batch](strata/services.md#effna-services-batch) |
| `./RequestResolver` | [RequestResolver](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/RequestResolver.ts) · stable/unstable | [effna-services-batch](strata/services.md#effna-services-batch) |
| `./Resource` | [Resource](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Resource.ts) · stable | [effna-scope-reload](strata/scope.md#effna-scope-reload) |
| `./Result` | [Result](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Result.ts) · stable | [effna-values-result](strata/values.md#effna-values-result) |
| `./Runtime` | [Runtime](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Runtime.ts) · stable | [effna-host-keepalive](strata/host.md#effna-host-keepalive), [effna-host-main](strata/host.md#effna-host-main) |
| `./Schedule` | [Schedule](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Schedule.ts) · stable | [effna-time-retry](strata/time.md#effna-time-retry), [effna-time-steps](strata/time.md#effna-time-steps) |
| `./Scheduler` | [Scheduler](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Scheduler.ts) · stable | [effna-fiber-dispatch](strata/fiber.md#effna-fiber-dispatch) |
| `./Schema` | [Schema](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Schema.ts) · experimental/stable/unstable | [effna-schema-canonical](strata/schema.md#effna-schema-canonical), [effna-schema-derive](strata/schema.md#effna-schema-derive), [effna-schema-model](strata/schema.md#effna-schema-model), [effna-schema-parse](strata/schema.md#effna-schema-parse), [effna-schema-refine](strata/schema.md#effna-schema-refine), [effna-schema-represent](strata/schema.md#effna-schema-represent), [effna-schema-shape](strata/schema.md#effna-schema-shape), [effna-schema-transform](strata/schema.md#effna-schema-transform) |
| `./SchemaAST` | [SchemaAST](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SchemaAST.ts) · stable | [effna-schema-shape](strata/schema.md#effna-schema-shape) |
| `./SchemaGetter` | [SchemaGetter](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SchemaGetter.ts) · stable | [effna-schema-transform](strata/schema.md#effna-schema-transform) |
| `./SchemaIssue` | [SchemaIssue](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SchemaIssue.ts) · stable | [effna-schema-issues](strata/schema.md#effna-schema-issues), [effna-schema-parse](strata/schema.md#effna-schema-parse) |
| `./SchemaParser` | [SchemaParser](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SchemaParser.ts) · stable | [effna-schema-canonical](strata/schema.md#effna-schema-canonical), [effna-schema-issues](strata/schema.md#effna-schema-issues), [effna-schema-parse](strata/schema.md#effna-schema-parse) |
| `./SchemaRepresentation` | [SchemaRepresentation](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SchemaRepresentation.ts) · experimental/stable/unstable | [effna-schema-represent](strata/schema.md#effna-schema-represent) |
| `./SchemaTransformation` | [SchemaTransformation](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SchemaTransformation.ts) · stable/unstable | [effna-schema-transform](strata/schema.md#effna-schema-transform) |
| `./Scope` | [Scope](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Scope.ts) · stable | [effna-scope-acquire](strata/scope.md#effna-scope-acquire), [effna-scope-drain](strata/scope.md#effna-scope-drain), [effna-scope-nested](strata/scope.md#effna-scope-nested) |
| `./ScopedCache` | [ScopedCache](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ScopedCache.ts) · stable | [effna-scope-cache](strata/scope.md#effna-scope-cache) |
| `./ScopedRef` | [ScopedRef](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ScopedRef.ts) · stable | [effna-scope-refresh](strata/scope.md#effna-scope-refresh) |
| `./SemVer` | [SemVer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SemVer.ts) · unstable | [effna-values-versions](strata/values.md#effna-values-versions) |
| `./SemVerRange` | [SemVerRange](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SemVerRange.ts) · unstable | [effna-values-versions](strata/values.md#effna-values-versions) |
| `./Semaphore` | [Semaphore](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Semaphore.ts) · stable | [effna-coord-permits](strata/coord.md#effna-coord-permits) |
| `./Sink` | [Sink](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Sink.ts) · stable | [effna-flow-consume](strata/flow.md#effna-flow-consume), [effna-flow-transform-sink](strata/flow.md#effna-flow-transform-sink) |
| `./StandardSchema` | [StandardSchema](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/StandardSchema.ts) · stable | [effna-schema-derive](strata/schema.md#effna-schema-derive) |
| `./Stdio` | [Stdio](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Stdio.ts) · unstable | [effna-host-stdio](strata/host.md#effna-host-stdio) |
| `./Stream` | [Stream](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Stream.ts) · stable/unstable | [effna-flow-buffer](strata/flow.md#effna-flow-buffer), [effna-flow-consume](strata/flow.md#effna-flow-consume), [effna-flow-elements](strata/flow.md#effna-flow-elements), [effna-flow-lifetime](strata/flow.md#effna-flow-lifetime), [effna-flow-merge](strata/flow.md#effna-flow-merge), [effna-flow-source](strata/flow.md#effna-flow-source), [effna-flow-stream-time](strata/flow.md#effna-flow-stream-time), [effna-flow-window](strata/flow.md#effna-flow-window) |
| `./String` | [String](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/String.ts) · stable/unstable | [effna-values-text](strata/values.md#effna-values-text) |
| `./Struct` | [Struct](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Struct.ts) · stable | [effna-collections-products](strata/collections.md#effna-collections-products) |
| `./SubscriptionRef` | [SubscriptionRef](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SubscriptionRef.ts) · stable | [effna-coord-publish-state](strata/coord.md#effna-coord-publish-state) |
| `./Symbol` | [Symbol](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Symbol.ts) · stable | [effna-values-identity](strata/values.md#effna-values-identity) |
| `./SynchronizedRef` | [SynchronizedRef](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SynchronizedRef.ts) · stable | [effna-coord-refs](strata/coord.md#effna-coord-refs) |
| `./Take` | [Take](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Take.ts) · stable | [effna-flow-end](strata/flow.md#effna-flow-end) |
| `./Terminal` | [Terminal](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Terminal.ts) · unstable | [effna-host-stdio](strata/host.md#effna-host-stdio) |
| `./TextDiff` | [TextDiff](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TextDiff.ts) · experimental | [effna-collections-diff](strata/collections.md#effna-collections-diff) |
| `./Tracer` | [Tracer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Tracer.ts) · stable | [effna-observe-spans](strata/observe.md#effna-observe-spans) |
| `./Trie` | [Trie](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Trie.ts) · stable | [effna-collections-trie](strata/collections.md#effna-collections-trie) |
| `./Tuple` | [Tuple](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Tuple.ts) · stable | [effna-collections-sequence](strata/collections.md#effna-collections-sequence) |
| `./TxChunk` | [TxChunk](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxChunk.ts) · unstable | [effna-stm-containers](strata/stm.md#effna-stm-containers) |
| `./TxDeferred` | [TxDeferred](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxDeferred.ts) · stable | [effna-stm-retry](strata/stm.md#effna-stm-retry) |
| `./TxHashMap` | [TxHashMap](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxHashMap.ts) · stable | [effna-stm-containers](strata/stm.md#effna-stm-containers) |
| `./TxHashSet` | [TxHashSet](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxHashSet.ts) · stable | [effna-stm-containers](strata/stm.md#effna-stm-containers) |
| `./TxPriorityQueue` | [TxPriorityQueue](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxPriorityQueue.ts) · stable | [effna-stm-containers](strata/stm.md#effna-stm-containers) |
| `./TxPubSub` | [TxPubSub](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxPubSub.ts) · stable/unstable | [effna-stm-channels](strata/stm.md#effna-stm-channels) |
| `./TxQueue` | [TxQueue](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxQueue.ts) · stable/unstable | [effna-stm-channels](strata/stm.md#effna-stm-channels), [effna-stm-tx-queue](strata/stm.md#effna-stm-tx-queue) |
| `./TxReentrantLock` | [TxReentrantLock](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxReentrantLock.ts) · stable | [effna-stm-locks](strata/stm.md#effna-stm-locks) |
| `./TxRef` | [TxRef](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxRef.ts) · stable | [effna-stm-journal](strata/stm.md#effna-stm-journal), [effna-stm-retry](strata/stm.md#effna-stm-retry) |
| `./TxSemaphore` | [TxSemaphore](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxSemaphore.ts) · stable | [effna-stm-locks](strata/stm.md#effna-stm-locks) |
| `./TxSubscriptionRef` | [TxSubscriptionRef](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxSubscriptionRef.ts) · stable/unstable | [effna-stm-channels](strata/stm.md#effna-stm-channels) |
| `./Types` | [Types](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Types.ts) · stable | X-types: TypeScript compiler type operators; Zena signatures must encode individual ticket requirements. |
| `./UndefinedOr` | [UndefinedOr](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/UndefinedOr.ts) · stable | [effna-values-optional](strata/values.md#effna-values-optional) |
| `./Unify` | [Unify](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Unify.ts) · stable | X-types: TypeScript union normalization machinery; target type inference is a separate design question. |
| `./Utils` | [Utils](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Utils.ts) · stable | [effna-program-generator](strata/program.md#effna-program-generator) |
| `./Version` | [Version](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Version.ts) · unstable | X-version: upstream package version getter/override is release metadata; Effna has its own package identity. |
| `./ai` | [ai/index](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/index.ts) · experimental/unstable | X-barrel: namespace/re-export route; contracts assigned to its member modules in this table. |
| `./ai/AgUi` | [ai/AgUi](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/AgUi.ts) · experimental | [effna-ai-ui](strata/ai.md#effna-ai-ui) |
| `./ai/AgUiSchema` | [ai/AgUiSchema](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/AgUiSchema.ts) · experimental | [effna-ai-ui](strata/ai.md#effna-ai-ui) |
| `./ai/AgUiServer` | [ai/AgUiServer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/AgUiServer.ts) · experimental | [effna-ai-ui](strata/ai.md#effna-ai-ui) |
| `./ai/AiError` | [ai/AiError](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/AiError.ts) · unstable | [effna-ai-generate](strata/ai.md#effna-ai-generate) |
| `./ai/AnthropicStructuredOutput` | [ai/AnthropicStructuredOutput](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/AnthropicStructuredOutput.ts) · unstable | [effna-ai-generate](strata/ai.md#effna-ai-generate) |
| `./ai/Chat` | [ai/Chat](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/Chat.ts) · unstable | [effna-ai-chat](strata/ai.md#effna-ai-chat) |
| `./ai/Decision` | [ai/Decision](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/Decision.ts) · unstable | [effna-ai-specialists](strata/ai.md#effna-ai-specialists) |
| `./ai/DecisionModel` | [ai/DecisionModel](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/DecisionModel.ts) · unstable | [effna-ai-specialists](strata/ai.md#effna-ai-specialists) |
| `./ai/EmbeddingModel` | [ai/EmbeddingModel](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/EmbeddingModel.ts) · unstable | [effna-ai-embedding](strata/ai.md#effna-ai-embedding) |
| `./ai/IdGenerator` | [ai/IdGenerator](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/IdGenerator.ts) · unstable | [effna-ai-generate](strata/ai.md#effna-ai-generate) |
| `./ai/LanguageModel` | [ai/LanguageModel](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/LanguageModel.ts) · unstable | [effna-ai-generate](strata/ai.md#effna-ai-generate) |
| `./ai/McpClient` | [ai/McpClient](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/McpClient.ts) · experimental | [effna-ai-mcp](strata/ai.md#effna-ai-mcp) |
| `./ai/McpClientError` | [ai/McpClientError](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/McpClientError.ts) · experimental | [effna-ai-mcp](strata/ai.md#effna-ai-mcp) |
| `./ai/McpProtocol` | [ai/McpProtocol](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/McpProtocol.ts) · unstable | [effna-ai-mcp](strata/ai.md#effna-ai-mcp), [effna-ai-mcp-version](strata/ai.md#effna-ai-mcp-version) |
| `./ai/McpSchema` | [ai/McpSchema](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/McpSchema.ts) · unstable | [effna-ai-mcp](strata/ai.md#effna-ai-mcp), [effna-ai-mcp-registry](strata/ai.md#effna-ai-mcp-registry), [effna-ai-mcp-version](strata/ai.md#effna-ai-mcp-version) |
| `./ai/McpServer` | [ai/McpServer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/McpServer.ts) · unstable | [effna-ai-mcp](strata/ai.md#effna-ai-mcp), [effna-ai-mcp-registry](strata/ai.md#effna-ai-mcp-registry), [effna-ai-mcp-version](strata/ai.md#effna-ai-mcp-version) |
| `./ai/McpTest` | [ai/McpTest](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/McpTest.ts) · unstable | [effna-ai-mcp](strata/ai.md#effna-ai-mcp) |
| `./ai/Model` | [ai/Model](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/Model.ts) · unstable | [effna-ai-generate](strata/ai.md#effna-ai-generate) |
| `./ai/OpenAiStructuredOutput` | [ai/OpenAiStructuredOutput](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/OpenAiStructuredOutput.ts) · unstable | [effna-ai-generate](strata/ai.md#effna-ai-generate) |
| `./ai/Prompt` | [ai/Prompt](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/Prompt.ts) · unstable | [effna-ai-generate](strata/ai.md#effna-ai-generate) |
| `./ai/Response` | [ai/Response](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/Response.ts) · unstable | [effna-ai-generate](strata/ai.md#effna-ai-generate) |
| `./ai/ResponseIdTracker` | [ai/ResponseIdTracker](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/ResponseIdTracker.ts) · unstable | [effna-ai-generate](strata/ai.md#effna-ai-generate) |
| `./ai/Telemetry` | [ai/Telemetry](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/Telemetry.ts) · unstable | [effna-ai-generate](strata/ai.md#effna-ai-generate) |
| `./ai/Tokenizer` | [ai/Tokenizer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/Tokenizer.ts) · unstable | [effna-ai-tokens](strata/ai.md#effna-ai-tokens) |
| `./ai/Tool` | [ai/Tool](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/Tool.ts) · unstable | [effna-ai-tools](strata/ai.md#effna-ai-tools) |
| `./ai/Toolkit` | [ai/Toolkit](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/Toolkit.ts) · unstable | [effna-ai-tools](strata/ai.md#effna-ai-tools) |
| `./ai/WorkloadIdentity` | [ai/WorkloadIdentity](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ai/WorkloadIdentity.ts) · unstable | [effna-ai-credentials](strata/ai.md#effna-ai-credentials) |
| `./chat` | [chat/index](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/chat/index.ts) · unstable | X-barrel: namespace/re-export route; contracts assigned to its member modules in this table. |
| `./chat/Chat` | [chat/Chat](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/chat/Chat.ts) · unstable | [effna-chat-dispatch](strata/chat.md#effna-chat-dispatch) |
| `./chat/ChatAdapter` | [chat/ChatAdapter](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/chat/ChatAdapter.ts) · unstable | [effna-chat-dispatch](strata/chat.md#effna-chat-dispatch) |
| `./chat/ChatError` | [chat/ChatError](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/chat/ChatError.ts) · unstable | [effna-chat-dispatch](strata/chat.md#effna-chat-dispatch) |
| `./chat/ChatEvent` | [chat/ChatEvent](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/chat/ChatEvent.ts) · unstable | [effna-chat-dispatch](strata/chat.md#effna-chat-dispatch) |
| `./chat/ChatHandler` | [chat/ChatHandler](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/chat/ChatHandler.ts) · unstable | [effna-chat-dispatch](strata/chat.md#effna-chat-dispatch) |
| `./chat/ChatInteraction` | [chat/ChatInteraction](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/chat/ChatInteraction.ts) · unstable | [effna-chat-dispatch](strata/chat.md#effna-chat-dispatch) |
| `./chat/ChatMarkdown` | [chat/ChatMarkdown](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/chat/ChatMarkdown.ts) · unstable | [effna-chat-render](strata/chat.md#effna-chat-render) |
| `./chat/ChatMessage` | [chat/ChatMessage](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/chat/ChatMessage.ts) · unstable | [effna-chat-render](strata/chat.md#effna-chat-render) |
| `./chat/ChatTest` | [chat/ChatTest](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/chat/ChatTest.ts) · unstable | [effna-chat-dispatch](strata/chat.md#effna-chat-dispatch) |
| `./chat/ChatThread` | [chat/ChatThread](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/chat/ChatThread.ts) · unstable | [effna-chat-dispatch](strata/chat.md#effna-chat-dispatch) |
| `./chat/ChatUi` | [chat/ChatUi](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/chat/ChatUi.ts) · unstable | [effna-chat-render](strata/chat.md#effna-chat-render) |
| `./cli` | [cli/index](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/index.ts) · unstable | X-barrel: namespace/re-export route; contracts assigned to its member modules in this table. |
| `./cli/Argument` | [cli/Argument](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/Argument.ts) · unstable | [effna-cli-parse](strata/cli.md#effna-cli-parse) |
| `./cli/CliConfig` | [cli/CliConfig](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/CliConfig.ts) · unstable | [effna-cli-parse](strata/cli.md#effna-cli-parse) |
| `./cli/CliError` | [cli/CliError](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/CliError.ts) · unstable | [effna-cli-parse](strata/cli.md#effna-cli-parse) |
| `./cli/CliOutput` | [cli/CliOutput](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/CliOutput.ts) · unstable | [effna-cli-help](strata/cli.md#effna-cli-help) |
| `./cli/Command` | [cli/Command](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/Command.ts) · unstable | [effna-cli-parse](strata/cli.md#effna-cli-parse) |
| `./cli/CommandSpec` | [cli/CommandSpec](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/CommandSpec.ts) · unstable | [effna-cli-parse](strata/cli.md#effna-cli-parse) |
| `./cli/Completions` | [cli/Completions](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/Completions.ts) · unstable | [effna-cli-help](strata/cli.md#effna-cli-help) |
| `./cli/Flag` | [cli/Flag](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/Flag.ts) · unstable | [effna-cli-parse](strata/cli.md#effna-cli-parse) |
| `./cli/GlobalFlag` | [cli/GlobalFlag](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/GlobalFlag.ts) · unstable | [effna-cli-parse](strata/cli.md#effna-cli-parse) |
| `./cli/HelpDoc` | [cli/HelpDoc](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/HelpDoc.ts) · unstable | [effna-cli-help](strata/cli.md#effna-cli-help) |
| `./cli/Param` | [cli/Param](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/Param.ts) · unstable | [effna-cli-parse](strata/cli.md#effna-cli-parse) |
| `./cli/Primitive` | [cli/Primitive](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/Primitive.ts) · unstable | [effna-cli-parse](strata/cli.md#effna-cli-parse) |
| `./cli/Prompt` | [cli/Prompt](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/Prompt.ts) · unstable | [effna-cli-prompt](strata/cli.md#effna-cli-prompt) |
| `./cli/TerminalCapabilities` | [cli/TerminalCapabilities](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cli/TerminalCapabilities.ts) · unstable | [effna-cli-prompt](strata/cli.md#effna-cli-prompt) |
| `./cluster` | [cluster/index](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/index.ts) · unstable | X-barrel: namespace/re-export route; contracts assigned to its member modules in this table. |
| `./cluster/ClusterCron` | [cluster/ClusterCron](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/ClusterCron.ts) · unstable | [effna-cluster-singleton](strata/cluster.md#effna-cluster-singleton) |
| `./cluster/ClusterError` | [cluster/ClusterError](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/ClusterError.ts) · unstable | [effna-cluster-shards](strata/cluster.md#effna-cluster-shards) |
| `./cluster/ClusterMetrics` | [cluster/ClusterMetrics](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/ClusterMetrics.ts) · unstable | [effna-cluster-shards](strata/cluster.md#effna-cluster-shards) |
| `./cluster/ClusterSchema` | [cluster/ClusterSchema](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/ClusterSchema.ts) · unstable | [effna-cluster-entity](strata/cluster.md#effna-cluster-entity) |
| `./cluster/ClusterWorkflowEngine` | [cluster/ClusterWorkflowEngine](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/ClusterWorkflowEngine.ts) · unstable | [effna-workflow-replay](strata/workflow.md#effna-workflow-replay) |
| `./cluster/DeliverAt` | [cluster/DeliverAt](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/DeliverAt.ts) · unstable | [effna-cluster-messages](strata/cluster.md#effna-cluster-messages) |
| `./cluster/Entity` | [cluster/Entity](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/Entity.ts) · unstable | [effna-cluster-entity](strata/cluster.md#effna-cluster-entity) |
| `./cluster/EntityAddress` | [cluster/EntityAddress](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/EntityAddress.ts) · unstable | [effna-cluster-entity](strata/cluster.md#effna-cluster-entity) |
| `./cluster/EntityId` | [cluster/EntityId](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/EntityId.ts) · unstable | [effna-cluster-entity](strata/cluster.md#effna-cluster-entity) |
| `./cluster/EntityProxy` | [cluster/EntityProxy](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/EntityProxy.ts) · unstable | [effna-cluster-entity](strata/cluster.md#effna-cluster-entity) |
| `./cluster/EntityProxyServer` | [cluster/EntityProxyServer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/EntityProxyServer.ts) · unstable | [effna-cluster-entity](strata/cluster.md#effna-cluster-entity) |
| `./cluster/EntityResource` | [cluster/EntityResource](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/EntityResource.ts) · unstable | [effna-cluster-entity](strata/cluster.md#effna-cluster-entity) |
| `./cluster/EntityType` | [cluster/EntityType](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/EntityType.ts) · unstable | [effna-cluster-entity](strata/cluster.md#effna-cluster-entity) |
| `./cluster/Envelope` | [cluster/Envelope](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/Envelope.ts) · unstable | [effna-cluster-messages](strata/cluster.md#effna-cluster-messages) |
| `./cluster/HttpRunner` | [cluster/HttpRunner](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/HttpRunner.ts) · unstable | [effna-cluster-runner](strata/cluster.md#effna-cluster-runner) |
| `./cluster/K8sHttpClient` | [cluster/K8sHttpClient](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/K8sHttpClient.ts) · unstable | [effna-cluster-runner](strata/cluster.md#effna-cluster-runner) |
| `./cluster/K8sTypes` | [cluster/K8sTypes](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/K8sTypes.ts) · unstable | [effna-cluster-runner](strata/cluster.md#effna-cluster-runner) |
| `./cluster/MachineId` | [cluster/MachineId](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/MachineId.ts) · unstable | [effna-cluster-shards](strata/cluster.md#effna-cluster-shards) |
| `./cluster/Message` | [cluster/Message](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/Message.ts) · unstable | [effna-cluster-messages](strata/cluster.md#effna-cluster-messages) |
| `./cluster/MessageRetention` | [cluster/MessageRetention](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/MessageRetention.ts) · unstable | [effna-cluster-messages](strata/cluster.md#effna-cluster-messages) |
| `./cluster/MessageStorage` | [cluster/MessageStorage](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/MessageStorage.ts) · unstable | [effna-cluster-messages](strata/cluster.md#effna-cluster-messages) |
| `./cluster/Reply` | [cluster/Reply](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/Reply.ts) · unstable | [effna-cluster-messages](strata/cluster.md#effna-cluster-messages) |
| `./cluster/Runner` | [cluster/Runner](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/Runner.ts) · unstable | [effna-cluster-shards](strata/cluster.md#effna-cluster-shards) |
| `./cluster/RunnerAddress` | [cluster/RunnerAddress](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/RunnerAddress.ts) · unstable | [effna-cluster-shards](strata/cluster.md#effna-cluster-shards) |
| `./cluster/RunnerHealth` | [cluster/RunnerHealth](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/RunnerHealth.ts) · unstable | [effna-cluster-shards](strata/cluster.md#effna-cluster-shards) |
| `./cluster/RunnerServer` | [cluster/RunnerServer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/RunnerServer.ts) · unstable | [effna-cluster-runner](strata/cluster.md#effna-cluster-runner) |
| `./cluster/RunnerStorage` | [cluster/RunnerStorage](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/RunnerStorage.ts) · unstable | [effna-cluster-shards](strata/cluster.md#effna-cluster-shards) |
| `./cluster/Runners` | [cluster/Runners](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/Runners.ts) · unstable | [effna-cluster-shards](strata/cluster.md#effna-cluster-shards) |
| `./cluster/ShardId` | [cluster/ShardId](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/ShardId.ts) · unstable | [effna-cluster-shards](strata/cluster.md#effna-cluster-shards) |
| `./cluster/Sharding` | [cluster/Sharding](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/Sharding.ts) · unstable | [effna-cluster-shards](strata/cluster.md#effna-cluster-shards) |
| `./cluster/ShardingConfig` | [cluster/ShardingConfig](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/ShardingConfig.ts) · unstable | [effna-cluster-shards](strata/cluster.md#effna-cluster-shards) |
| `./cluster/ShardingRegistrationEvent` | [cluster/ShardingRegistrationEvent](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/ShardingRegistrationEvent.ts) · unstable | [effna-cluster-shards](strata/cluster.md#effna-cluster-shards) |
| `./cluster/SingleRunner` | [cluster/SingleRunner](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/SingleRunner.ts) · unstable | [effna-cluster-runner](strata/cluster.md#effna-cluster-runner) |
| `./cluster/Singleton` | [cluster/Singleton](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/Singleton.ts) · unstable | [effna-cluster-singleton](strata/cluster.md#effna-cluster-singleton) |
| `./cluster/SingletonAddress` | [cluster/SingletonAddress](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/SingletonAddress.ts) · unstable | [effna-cluster-singleton](strata/cluster.md#effna-cluster-singleton) |
| `./cluster/Snowflake` | [cluster/Snowflake](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/Snowflake.ts) · unstable | [effna-cluster-messages](strata/cluster.md#effna-cluster-messages) |
| `./cluster/SocketRunner` | [cluster/SocketRunner](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/SocketRunner.ts) · unstable | [effna-cluster-runner](strata/cluster.md#effna-cluster-runner) |
| `./cluster/SqlMessageStorage` | [cluster/SqlMessageStorage](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/SqlMessageStorage.ts) · unstable | [effna-cluster-messages](strata/cluster.md#effna-cluster-messages) |
| `./cluster/SqlRunnerStorage` | [cluster/SqlRunnerStorage](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/SqlRunnerStorage.ts) · unstable | [effna-cluster-shards](strata/cluster.md#effna-cluster-shards) |
| `./cluster/TestRunner` | [cluster/TestRunner](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/TestRunner.ts) · unstable | [effna-cluster-entity](strata/cluster.md#effna-cluster-entity) |
| `./crypto` | [crypto/index](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/crypto/index.ts) · unstable | X-barrel: namespace/re-export route; contracts assigned to its member modules in this table. |
| `./crypto/Aead` | [crypto/Aead](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/crypto/Aead.ts) · unstable | [effna-crypto-cipher](strata/crypto.md#effna-crypto-cipher) |
| `./crypto/Cipher` | [crypto/Cipher](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/crypto/Cipher.ts) · unstable | [effna-crypto-cipher](strata/crypto.md#effna-crypto-cipher) |
| `./crypto/CryptoError` | [crypto/CryptoError](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/crypto/CryptoError.ts) · unstable | [effna-crypto-cipher](strata/crypto.md#effna-crypto-cipher) |
| `./crypto/Digest` | [crypto/Digest](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/crypto/Digest.ts) · unstable | [effna-crypto-sign](strata/crypto.md#effna-crypto-sign) |
| `./crypto/Kdf` | [crypto/Kdf](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/crypto/Kdf.ts) · unstable | [effna-crypto-keys](strata/crypto.md#effna-crypto-keys) |
| `./crypto/KeyAgreement` | [crypto/KeyAgreement](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/crypto/KeyAgreement.ts) · unstable | [effna-crypto-keys](strata/crypto.md#effna-crypto-keys) |
| `./crypto/KeyFormat` | [crypto/KeyFormat](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/crypto/KeyFormat.ts) · unstable | [effna-crypto-keys](strata/crypto.md#effna-crypto-keys) |
| `./crypto/KeyWrap` | [crypto/KeyWrap](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/crypto/KeyWrap.ts) · unstable | [effna-crypto-keys](strata/crypto.md#effna-crypto-keys) |
| `./crypto/Mac` | [crypto/Mac](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/crypto/Mac.ts) · unstable | [effna-crypto-sign](strata/crypto.md#effna-crypto-sign) |
| `./crypto/Password` | [crypto/Password](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/crypto/Password.ts) · unstable | [effna-crypto-keys](strata/crypto.md#effna-crypto-keys) |
| `./crypto/SecureRandom` | [crypto/SecureRandom](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/crypto/SecureRandom.ts) · unstable | [effna-crypto-cipher](strata/crypto.md#effna-crypto-cipher) |
| `./crypto/Signature` | [crypto/Signature](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/crypto/Signature.ts) · unstable | [effna-crypto-sign](strata/crypto.md#effna-crypto-sign) |
| `./crypto/WebCrypto` | [crypto/WebCrypto](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/crypto/WebCrypto.ts) · unstable | [effna-crypto-cipher](strata/crypto.md#effna-crypto-cipher) |
| `./devtools` | [devtools/index](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/devtools/index.ts) · unstable | X-barrel: namespace/re-export route; contracts assigned to its member modules in this table. |
| `./devtools/DevTools` | [devtools/DevTools](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/devtools/DevTools.ts) · unstable | [effna-observe-devtools](strata/observe.md#effna-observe-devtools) |
| `./devtools/DevToolsClient` | [devtools/DevToolsClient](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/devtools/DevToolsClient.ts) · unstable | [effna-observe-devtools](strata/observe.md#effna-observe-devtools) |
| `./devtools/DevToolsSchema` | [devtools/DevToolsSchema](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/devtools/DevToolsSchema.ts) · unstable | [effna-observe-devtools](strata/observe.md#effna-observe-devtools) |
| `./devtools/DevToolsServer` | [devtools/DevToolsServer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/devtools/DevToolsServer.ts) · unstable | [effna-observe-devtools](strata/observe.md#effna-observe-devtools) |
| `./encoding` | [encoding/index](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/index.ts) · experimental/stable/unstable | X-barrel: namespace/re-export route; contracts assigned to its member modules in this table. |
| `./encoding/Base64` | [encoding/Base64](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Base64.ts) · stable | [effna-wire-armour](strata/wire.md#effna-wire-armour) |
| `./encoding/Base64Url` | [encoding/Base64Url](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Base64Url.ts) · stable | [effna-wire-armour](strata/wire.md#effna-wire-armour) |
| `./encoding/Csv` | [encoding/Csv](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Csv.ts) · unstable | [effna-wire-csv](strata/wire.md#effna-wire-csv) |
| `./encoding/EncodingError` | [encoding/EncodingError](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/EncodingError.ts) · stable | [effna-wire-armour](strata/wire.md#effna-wire-armour) |
| `./encoding/Hex` | [encoding/Hex](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Hex.ts) · stable | [effna-wire-armour](strata/wire.md#effna-wire-armour) |
| `./encoding/Ini` | [encoding/Ini](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Ini.ts) · unstable | [effna-wire-documents](strata/wire.md#effna-wire-documents) |
| `./encoding/Json5` | [encoding/Json5](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Json5.ts) · unstable | [effna-wire-json-dialects](strata/wire.md#effna-wire-json-dialects) |
| `./encoding/JsonArray` | [encoding/JsonArray](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/JsonArray.ts) · unstable | [effna-wire-records](strata/wire.md#effna-wire-records) |
| `./encoding/Jsonc` | [encoding/Jsonc](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Jsonc.ts) · unstable | [effna-wire-json-dialects](strata/wire.md#effna-wire-json-dialects) |
| `./encoding/Ndjson` | [encoding/Ndjson](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Ndjson.ts) · unstable | [effna-wire-records](strata/wire.md#effna-wire-records) |
| `./encoding/SchemaBinary` | [encoding/SchemaBinary](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/SchemaBinary.ts) · unstable | [effna-wire-binary](strata/wire.md#effna-wire-binary) |
| `./encoding/Sse` | [encoding/Sse](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Sse.ts) · unstable | [effna-wire-sse](strata/wire.md#effna-wire-sse) |
| `./encoding/Tar` | [encoding/Tar](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Tar.ts) · unstable | [effna-wire-archives](strata/wire.md#effna-wire-archives) |
| `./encoding/Toml` | [encoding/Toml](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Toml.ts) · unstable | [effna-wire-documents](strata/wire.md#effna-wire-documents) |
| `./encoding/Xml` | [encoding/Xml](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Xml.ts) · experimental | [effna-wire-xml](strata/wire.md#effna-wire-xml) |
| `./encoding/Yaml` | [encoding/Yaml](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Yaml.ts) · unstable | [effna-wire-yaml](strata/wire.md#effna-wire-yaml) |
| `./encoding/Zip` | [encoding/Zip](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/encoding/Zip.ts) · experimental | [effna-wire-archives](strata/wire.md#effna-wire-archives) |
| `./eventlog` | [eventlog/index](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/index.ts) · unstable | X-barrel: namespace/re-export route; contracts assigned to its member modules in this table. |
| `./eventlog/Event` | [eventlog/Event](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/Event.ts) · unstable | [effna-eventlog-journal](strata/eventlog.md#effna-eventlog-journal) |
| `./eventlog/EventGroup` | [eventlog/EventGroup](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/EventGroup.ts) · unstable | [effna-eventlog-journal](strata/eventlog.md#effna-eventlog-journal) |
| `./eventlog/EventJournal` | [eventlog/EventJournal](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/EventJournal.ts) · unstable | [effna-eventlog-journal](strata/eventlog.md#effna-eventlog-journal) |
| `./eventlog/EventLog` | [eventlog/EventLog](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/EventLog.ts) · unstable | [effna-eventlog-journal](strata/eventlog.md#effna-eventlog-journal) |
| `./eventlog/EventLogEncryption` | [eventlog/EventLogEncryption](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/EventLogEncryption.ts) · unstable | [effna-eventlog-secure](strata/eventlog.md#effna-eventlog-secure) |
| `./eventlog/EventLogMessage` | [eventlog/EventLogMessage](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/EventLogMessage.ts) · unstable | [effna-eventlog-replicate](strata/eventlog.md#effna-eventlog-replicate) |
| `./eventlog/EventLogRemote` | [eventlog/EventLogRemote](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/EventLogRemote.ts) · unstable | [effna-eventlog-replicate](strata/eventlog.md#effna-eventlog-replicate) |
| `./eventlog/EventLogServer` | [eventlog/EventLogServer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/EventLogServer.ts) · unstable | [effna-eventlog-replicate](strata/eventlog.md#effna-eventlog-replicate) |
| `./eventlog/EventLogServerEncrypted` | [eventlog/EventLogServerEncrypted](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/EventLogServerEncrypted.ts) · unstable | [effna-eventlog-secure](strata/eventlog.md#effna-eventlog-secure) |
| `./eventlog/EventLogServerUnencrypted` | [eventlog/EventLogServerUnencrypted](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/EventLogServerUnencrypted.ts) · unstable | [effna-eventlog-replicate](strata/eventlog.md#effna-eventlog-replicate) |
| `./eventlog/EventLogSessionAuth` | [eventlog/EventLogSessionAuth](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/EventLogSessionAuth.ts) · unstable | [effna-eventlog-secure](strata/eventlog.md#effna-eventlog-secure) |
| `./eventlog/EventRow` | [eventlog/EventRow](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/EventRow.ts) · unstable | [effna-eventlog-journal](strata/eventlog.md#effna-eventlog-journal) |
| `./eventlog/SqlEventJournal` | [eventlog/SqlEventJournal](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/SqlEventJournal.ts) · unstable | [effna-eventlog-journal](strata/eventlog.md#effna-eventlog-journal) |
| `./eventlog/SqlEventLogServerEncrypted` | [eventlog/SqlEventLogServerEncrypted](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/SqlEventLogServerEncrypted.ts) · unstable | [effna-eventlog-secure](strata/eventlog.md#effna-eventlog-secure) |
| `./eventlog/SqlEventLogServerUnencrypted` | [eventlog/SqlEventLogServerUnencrypted](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/SqlEventLogServerUnencrypted.ts) · unstable | [effna-eventlog-replicate](strata/eventlog.md#effna-eventlog-replicate) |
| `./graphql` | [graphql/index](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/graphql/index.ts) · experimental | X-barrel: namespace/re-export route; contracts assigned to its member modules in this table. |
| `./graphql/GraphQL` | [graphql/GraphQL](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/graphql/GraphQL.ts) · experimental | [effna-graphql-call](strata/graphql.md#effna-graphql-call) |
| `./graphql/GraphQLClient` | [graphql/GraphQLClient](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/graphql/GraphQLClient.ts) · experimental | [effna-graphql-call](strata/graphql.md#effna-graphql-call) |
| `./graphql/GraphQLClientError` | [graphql/GraphQLClientError](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/graphql/GraphQLClientError.ts) · experimental | [effna-graphql-call](strata/graphql.md#effna-graphql-call) |
| `./graphql/GraphQLGroup` | [graphql/GraphQLGroup](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/graphql/GraphQLGroup.ts) · experimental | [effna-graphql-call](strata/graphql.md#effna-graphql-call) |
| `./graphql/GraphQLMiddleware` | [graphql/GraphQLMiddleware](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/graphql/GraphQLMiddleware.ts) · experimental | [effna-graphql-call](strata/graphql.md#effna-graphql-call) |
| `./graphql/GraphQLProtocol` | [graphql/GraphQLProtocol](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/graphql/GraphQLProtocol.ts) · experimental | [effna-graphql-transport](strata/graphql.md#effna-graphql-transport) |
| `./graphql/GraphQLResolver` | [graphql/GraphQLResolver](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/graphql/GraphQLResolver.ts) · experimental | [effna-graphql-batch](strata/graphql.md#effna-graphql-batch) |
| `./http` | [http/index](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/index.ts) · unstable | X-barrel: namespace/re-export route; contracts assigned to its member modules in this table. |
| `./http-api` | [http-api/index](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/index.ts) · unstable | X-barrel: namespace/re-export route; contracts assigned to its member modules in this table. |
| `./http-api/HttpApi` | [http-api/HttpApi](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApi.ts) · unstable | [effna-api-declare](strata/api.md#effna-api-declare) |
| `./http-api/HttpApiBuilder` | [http-api/HttpApiBuilder](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApiBuilder.ts) · unstable | [effna-api-execute](strata/api.md#effna-api-execute) |
| `./http-api/HttpApiClient` | [http-api/HttpApiClient](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApiClient.ts) · unstable | [effna-api-execute](strata/api.md#effna-api-execute) |
| `./http-api/HttpApiEndpoint` | [http-api/HttpApiEndpoint](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApiEndpoint.ts) · unstable | [effna-api-declare](strata/api.md#effna-api-declare) |
| `./http-api/HttpApiError` | [http-api/HttpApiError](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApiError.ts) · unstable | [effna-api-declare](strata/api.md#effna-api-declare) |
| `./http-api/HttpApiGroup` | [http-api/HttpApiGroup](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApiGroup.ts) · unstable | [effna-api-declare](strata/api.md#effna-api-declare) |
| `./http-api/HttpApiMiddleware` | [http-api/HttpApiMiddleware](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApiMiddleware.ts) · unstable | [effna-api-security](strata/api.md#effna-api-security) |
| `./http-api/HttpApiScalar` | [http-api/HttpApiScalar](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApiScalar.ts) · unstable | [effna-api-openapi](strata/api.md#effna-api-openapi) |
| `./http-api/HttpApiSchema` | [http-api/HttpApiSchema](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApiSchema.ts) · unstable | [effna-api-declare](strata/api.md#effna-api-declare) |
| `./http-api/HttpApiSecurity` | [http-api/HttpApiSecurity](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApiSecurity.ts) · unstable | [effna-api-security](strata/api.md#effna-api-security) |
| `./http-api/HttpApiSwagger` | [http-api/HttpApiSwagger](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApiSwagger.ts) · unstable | [effna-api-openapi](strata/api.md#effna-api-openapi) |
| `./http-api/HttpApiTest` | [http-api/HttpApiTest](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/HttpApiTest.ts) · unstable | [effna-api-execute](strata/api.md#effna-api-execute) |
| `./http-api/OpenApi` | [http-api/OpenApi](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http-api/OpenApi.ts) · unstable | [effna-api-openapi](strata/api.md#effna-api-openapi) |
| `./http/Cookies` | [http/Cookies](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/Cookies.ts) · unstable | [effna-http-message](strata/http.md#effna-http-message) |
| `./http/Etag` | [http/Etag](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/Etag.ts) · unstable | [effna-http-files](strata/http.md#effna-http-files) |
| `./http/FetchHttpClient` | [http/FetchHttpClient](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/FetchHttpClient.ts) · unstable | [effna-http-client](strata/http.md#effna-http-client) |
| `./http/FindMyWay` | [http/FindMyWay](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/FindMyWay.ts) · unstable | [effna-http-router](strata/http.md#effna-http-router) |
| `./http/Headers` | [http/Headers](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/Headers.ts) · unstable | [effna-http-message](strata/http.md#effna-http-message) |
| `./http/HttpBody` | [http/HttpBody](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpBody.ts) · unstable | [effna-http-message](strata/http.md#effna-http-message) |
| `./http/HttpClient` | [http/HttpClient](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpClient.ts) · experimental/unstable | [effna-http-client](strata/http.md#effna-http-client) |
| `./http/HttpClientError` | [http/HttpClientError](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpClientError.ts) · unstable | [effna-http-client](strata/http.md#effna-http-client) |
| `./http/HttpClientRequest` | [http/HttpClientRequest](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpClientRequest.ts) · unstable | [effna-http-client](strata/http.md#effna-http-client) |
| `./http/HttpClientResponse` | [http/HttpClientResponse](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpClientResponse.ts) · unstable | [effna-http-client](strata/http.md#effna-http-client) |
| `./http/HttpEffect` | [http/HttpEffect](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpEffect.ts) · unstable | [effna-http-router](strata/http.md#effna-http-router) |
| `./http/HttpIncomingMessage` | [http/HttpIncomingMessage](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpIncomingMessage.ts) · unstable | [effna-http-message](strata/http.md#effna-http-message) |
| `./http/HttpMethod` | [http/HttpMethod](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpMethod.ts) · unstable | [effna-http-message](strata/http.md#effna-http-message) |
| `./http/HttpMiddleware` | [http/HttpMiddleware](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpMiddleware.ts) · unstable | [effna-http-router](strata/http.md#effna-http-router) |
| `./http/HttpPlatform` | [http/HttpPlatform](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpPlatform.ts) · unstable | [effna-http-files](strata/http.md#effna-http-files) |
| `./http/HttpRouter` | [http/HttpRouter](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpRouter.ts) · unstable | [effna-http-router](strata/http.md#effna-http-router) |
| `./http/HttpServer` | [http/HttpServer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpServer.ts) · unstable | [effna-http-router](strata/http.md#effna-http-router) |
| `./http/HttpServerError` | [http/HttpServerError](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpServerError.ts) · unstable | [effna-http-router](strata/http.md#effna-http-router) |
| `./http/HttpServerRequest` | [http/HttpServerRequest](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpServerRequest.ts) · unstable | [effna-http-message](strata/http.md#effna-http-message) |
| `./http/HttpServerRespondable` | [http/HttpServerRespondable](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpServerRespondable.ts) · unstable | [effna-http-message](strata/http.md#effna-http-message) |
| `./http/HttpServerResponse` | [http/HttpServerResponse](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpServerResponse.ts) · unstable | [effna-http-message](strata/http.md#effna-http-message) |
| `./http/HttpStaticServer` | [http/HttpStaticServer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpStaticServer.ts) · unstable | [effna-http-files](strata/http.md#effna-http-files) |
| `./http/HttpStatus` | [http/HttpStatus](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpStatus.ts) · unstable | [effna-http-message](strata/http.md#effna-http-message) |
| `./http/HttpTraceContext` | [http/HttpTraceContext](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/HttpTraceContext.ts) · unstable | [effna-http-router](strata/http.md#effna-http-router) |
| `./http/Mime` | [http/Mime](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/Mime.ts) · unstable | [effna-http-message](strata/http.md#effna-http-message) |
| `./http/Multipart` | [http/Multipart](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/Multipart.ts) · unstable | [effna-http-multipart](strata/http.md#effna-http-multipart) |
| `./http/MultipartParser` | [http/MultipartParser](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/MultipartParser.ts) · unstable | [effna-http-multipart](strata/http.md#effna-http-multipart) |
| `./http/MultipartParser/HeadersParser` | [http/MultipartParser/HeadersParser](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/MultipartParser/HeadersParser.ts) · unstable | [effna-http-multipart](strata/http.md#effna-http-multipart) |
| `./http/MultipartParser/Search` | [http/MultipartParser/Search](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/MultipartParser/Search.ts) · unstable | [effna-http-multipart](strata/http.md#effna-http-multipart) |
| `./http/ProblemDetails` | [http/ProblemDetails](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/ProblemDetails.ts) · unstable | [effna-http-message](strata/http.md#effna-http-message) |
| `./http/Template` | [http/Template](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/Template.ts) · unstable | [effna-http-message](strata/http.md#effna-http-message) |
| `./http/Url` | [http/Url](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/Url.ts) · unstable | [effna-http-message](strata/http.md#effna-http-message) |
| `./http/UrlParams` | [http/UrlParams](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/http/UrlParams.ts) · unstable | [effna-http-message](strata/http.md#effna-http-message) |
| `./jose` | [jose/index](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/jose/index.ts) · unstable | X-barrel: namespace/re-export route; contracts assigned to its member modules in this table. |
| `./jose/JoseError` | [jose/JoseError](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/jose/JoseError.ts) · unstable | [effna-crypto-jose](strata/crypto.md#effna-crypto-jose) |
| `./jose/Jwe` | [jose/Jwe](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/jose/Jwe.ts) · unstable | [effna-crypto-jose](strata/crypto.md#effna-crypto-jose) |
| `./jose/Jwk` | [jose/Jwk](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/jose/Jwk.ts) · unstable | [effna-crypto-jose](strata/crypto.md#effna-crypto-jose) |
| `./jose/Jwks` | [jose/Jwks](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/jose/Jwks.ts) · unstable | [effna-crypto-jose](strata/crypto.md#effna-crypto-jose) |
| `./jose/Jws` | [jose/Jws](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/jose/Jws.ts) · unstable | [effna-crypto-jose](strata/crypto.md#effna-crypto-jose) |
| `./jose/Jwt` | [jose/Jwt](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/jose/Jwt.ts) · unstable | [effna-crypto-jose](strata/crypto.md#effna-crypto-jose) |
| `./net` | [net/index](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/net/index.ts) · experimental/unstable | X-barrel: namespace/re-export route; contracts assigned to its member modules in this table. |
| `./net/AddressResolver` | [net/AddressResolver](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/net/AddressResolver.ts) · experimental | [effna-host-address](strata/host.md#effna-host-address), [effna-host-resolver](strata/host.md#effna-host-resolver) |
| `./net/Dns` | [net/Dns](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/net/Dns.ts) · experimental | [effna-host-address](strata/host.md#effna-host-address), [effna-host-resolver](strata/host.md#effna-host-resolver) |
| `./net/Host` | [net/Host](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/net/Host.ts) · experimental | [effna-host-address](strata/host.md#effna-host-address), [effna-host-resolver](strata/host.md#effna-host-resolver) |
| `./net/IpInterface` | [net/IpInterface](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/net/IpInterface.ts) · unstable | [effna-host-address](strata/host.md#effna-host-address) |
| `./net/IpNetwork` | [net/IpNetwork](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/net/IpNetwork.ts) · unstable | [effna-host-address](strata/host.md#effna-host-address) |
| `./net/NetAddress` | [net/NetAddress](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/net/NetAddress.ts) · experimental/unstable | [effna-host-address](strata/host.md#effna-host-address) |
| `./observability` | [observability/index](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/observability/index.ts) · unstable | X-barrel: namespace/re-export route; contracts assigned to its member modules in this table. |
| `./observability/Otlp` | [observability/Otlp](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/observability/Otlp.ts) · unstable | [effna-observe-export](strata/observe.md#effna-observe-export) |
| `./observability/OtlpExporter` | [observability/OtlpExporter](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/observability/OtlpExporter.ts) · unstable | [effna-observe-export](strata/observe.md#effna-observe-export) |
| `./observability/OtlpLogger` | [observability/OtlpLogger](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/observability/OtlpLogger.ts) · unstable | [effna-observe-export](strata/observe.md#effna-observe-export), [effna-observe-log-export](strata/observe.md#effna-observe-log-export) |
| `./observability/OtlpMetrics` | [observability/OtlpMetrics](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/observability/OtlpMetrics.ts) · unstable | [effna-observe-export](strata/observe.md#effna-observe-export), [effna-observe-metric-export](strata/observe.md#effna-observe-metric-export) |
| `./observability/OtlpProxy` | [observability/OtlpProxy](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/observability/OtlpProxy.ts) · unstable | [effna-observe-export](strata/observe.md#effna-observe-export) |
| `./observability/OtlpResource` | [observability/OtlpResource](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/observability/OtlpResource.ts) · unstable | [effna-observe-export](strata/observe.md#effna-observe-export) |
| `./observability/OtlpSerialization` | [observability/OtlpSerialization](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/observability/OtlpSerialization.ts) · unstable | [effna-observe-export](strata/observe.md#effna-observe-export) |
| `./observability/OtlpTracer` | [observability/OtlpTracer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/observability/OtlpTracer.ts) · unstable | [effna-observe-export](strata/observe.md#effna-observe-export) |
| `./observability/PrometheusMetrics` | [observability/PrometheusMetrics](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/observability/PrometheusMetrics.ts) · unstable | [effna-observe-export](strata/observe.md#effna-observe-export), [effna-observe-scrape](strata/observe.md#effna-observe-scrape) |
| `./package.json` | [packages/effect/package.json](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/package.json) · unmarked | X-metadata: package identity, no executable behavior. |
| `./persistence` | [persistence/index](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/index.ts) · experimental/unstable | X-barrel: namespace/re-export route; contracts assigned to its member modules in this table. |
| `./persistence/CircuitBreaker` | [persistence/CircuitBreaker](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/CircuitBreaker.ts) · experimental | [effna-persistence-breaker](strata/persistence.md#effna-persistence-breaker) |
| `./persistence/KeyValueStore` | [persistence/KeyValueStore](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/KeyValueStore.ts) · unstable | [effna-persistence-kv](strata/persistence.md#effna-persistence-kv) |
| `./persistence/Persistable` | [persistence/Persistable](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/Persistable.ts) · unstable | [effna-persistence-kv](strata/persistence.md#effna-persistence-kv) |
| `./persistence/PersistedCache` | [persistence/PersistedCache](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/PersistedCache.ts) · unstable | [effna-persistence-cache](strata/persistence.md#effna-persistence-cache) |
| `./persistence/PersistedQueue` | [persistence/PersistedQueue](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/PersistedQueue.ts) · unstable | [effna-persistence-queue](strata/persistence.md#effna-persistence-queue) |
| `./persistence/Persistence` | [persistence/Persistence](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/Persistence.ts) · unstable | [effna-persistence-kv](strata/persistence.md#effna-persistence-kv) |
| `./persistence/RateLimiter` | [persistence/RateLimiter](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/RateLimiter.ts) · unstable | [effna-persistence-limit](strata/persistence.md#effna-persistence-limit) |
| `./persistence/Redis` | [persistence/Redis](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/Redis.ts) · unstable | [effna-persistence-kv](strata/persistence.md#effna-persistence-kv) |
| `./persistence/UserDirectories` | [persistence/UserDirectories](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/UserDirectories.ts) · unstable | [effna-persistence-kv](strata/persistence.md#effna-persistence-kv) |
| `./process` | [process/index](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/process/index.ts) · unstable | X-barrel: namespace/re-export route; contracts assigned to its member modules in this table. |
| `./process/ChildProcess` | [process/ChildProcess](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/process/ChildProcess.ts) · unstable | [effna-host-process](strata/host.md#effna-host-process) |
| `./process/ChildProcessSpawner` | [process/ChildProcessSpawner](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/process/ChildProcessSpawner.ts) · unstable | [effna-host-process](strata/host.md#effna-host-process) |
| `./process/CommandLine` | [process/CommandLine](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/process/CommandLine.ts) · unstable | [effna-host-process](strata/host.md#effna-host-process) |
| `./protobuf` | [protobuf/index](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/protobuf/index.ts) · experimental | X-barrel: namespace/re-export route; contracts assigned to its member modules in this table. |
| `./protobuf/ProtobufDescriptor` | [protobuf/ProtobufDescriptor](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/protobuf/ProtobufDescriptor.ts) · experimental | [effna-wire-protobuf](strata/wire.md#effna-wire-protobuf) |
| `./protobuf/ProtobufDescriptorProto` | [protobuf/ProtobufDescriptorProto](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/protobuf/ProtobufDescriptorProto.ts) · experimental | [effna-wire-protobuf](strata/wire.md#effna-wire-protobuf) |
| `./protobuf/ProtobufMessage` | [protobuf/ProtobufMessage](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/protobuf/ProtobufMessage.ts) · experimental | [effna-wire-protobuf](strata/wire.md#effna-wire-protobuf) |
| `./protobuf/ProtobufReader` | [protobuf/ProtobufReader](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/protobuf/ProtobufReader.ts) · experimental | [effna-wire-protobuf](strata/wire.md#effna-wire-protobuf) |
| `./protobuf/ProtobufWriter` | [protobuf/ProtobufWriter](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/protobuf/ProtobufWriter.ts) · experimental | [effna-wire-protobuf](strata/wire.md#effna-wire-protobuf) |
| `./reactivity` | [reactivity/index](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/reactivity/index.ts) · unstable | X-barrel: namespace/re-export route; contracts assigned to its member modules in this table. |
| `./reactivity/AsyncResult` | [reactivity/AsyncResult](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/reactivity/AsyncResult.ts) · unstable | [effna-reactive-results](strata/reactive.md#effna-reactive-results) |
| `./reactivity/Atom` | [reactivity/Atom](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/reactivity/Atom.ts) · unstable | [effna-reactive-registry](strata/reactive.md#effna-reactive-registry) |
| `./reactivity/AtomHttpApi` | [reactivity/AtomHttpApi](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/reactivity/AtomHttpApi.ts) · unstable | [effna-reactive-remote](strata/reactive.md#effna-reactive-remote) |
| `./reactivity/AtomRef` | [reactivity/AtomRef](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/reactivity/AtomRef.ts) · unstable | [effna-reactive-registry](strata/reactive.md#effna-reactive-registry) |
| `./reactivity/AtomRegistry` | [reactivity/AtomRegistry](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/reactivity/AtomRegistry.ts) · unstable | [effna-reactive-registry](strata/reactive.md#effna-reactive-registry) |
| `./reactivity/AtomRpc` | [reactivity/AtomRpc](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/reactivity/AtomRpc.ts) · unstable | [effna-reactive-remote](strata/reactive.md#effna-reactive-remote) |
| `./reactivity/Hydration` | [reactivity/Hydration](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/reactivity/Hydration.ts) · unstable | [effna-reactive-results](strata/reactive.md#effna-reactive-results) |
| `./reactivity/Reactivity` | [reactivity/Reactivity](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/reactivity/Reactivity.ts) · unstable | [effna-reactive-registry](strata/reactive.md#effna-reactive-registry) |
| `./rpc` | [rpc/index](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/index.ts) · unstable | X-barrel: namespace/re-export route; contracts assigned to its member modules in this table. |
| `./rpc/OpenRpc` | [rpc/OpenRpc](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/OpenRpc.ts) · unstable | [effna-rpc-contract](strata/rpc.md#effna-rpc-contract) |
| `./rpc/Rpc` | [rpc/Rpc](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/Rpc.ts) · unstable | [effna-rpc-contract](strata/rpc.md#effna-rpc-contract) |
| `./rpc/RpcClient` | [rpc/RpcClient](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/RpcClient.ts) · unstable | [effna-rpc-session](strata/rpc.md#effna-rpc-session) |
| `./rpc/RpcClientError` | [rpc/RpcClientError](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/RpcClientError.ts) · unstable | [effna-rpc-session](strata/rpc.md#effna-rpc-session) |
| `./rpc/RpcGroup` | [rpc/RpcGroup](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/RpcGroup.ts) · unstable | [effna-rpc-contract](strata/rpc.md#effna-rpc-contract) |
| `./rpc/RpcMessage` | [rpc/RpcMessage](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/RpcMessage.ts) · unstable | [effna-rpc-session](strata/rpc.md#effna-rpc-session) |
| `./rpc/RpcMiddleware` | [rpc/RpcMiddleware](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/RpcMiddleware.ts) · unstable | [effna-rpc-contract](strata/rpc.md#effna-rpc-contract) |
| `./rpc/RpcSchema` | [rpc/RpcSchema](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/RpcSchema.ts) · unstable | [effna-rpc-contract](strata/rpc.md#effna-rpc-contract) |
| `./rpc/RpcSerialization` | [rpc/RpcSerialization](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/RpcSerialization.ts) · unstable | [effna-rpc-wire](strata/rpc.md#effna-rpc-wire) |
| `./rpc/RpcServer` | [rpc/RpcServer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/RpcServer.ts) · unstable | [effna-rpc-session](strata/rpc.md#effna-rpc-session) |
| `./rpc/RpcTest` | [rpc/RpcTest](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/RpcTest.ts) · unstable | [effna-rpc-session](strata/rpc.md#effna-rpc-session) |
| `./rpc/RpcWorker` | [rpc/RpcWorker](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/RpcWorker.ts) · unstable | [effna-rpc-wire](strata/rpc.md#effna-rpc-wire) |
| `./rpc/Utils` | [rpc/Utils](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/Utils.ts) · unstable | [effna-rpc-session](strata/rpc.md#effna-rpc-session) |
| `./schema` | [schema/index](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/schema/index.ts) · unstable | X-barrel: namespace/re-export route; contracts assigned to its member modules in this table. |
| `./schema/Model` | [schema/Model](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/schema/Model.ts) · unstable | [effna-schema-model](strata/schema.md#effna-schema-model) |
| `./schema/SchemaAOTCompiler` | [schema/SchemaAOTCompiler](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/schema/SchemaAOTCompiler.ts) · unstable | [effna-schema-compile](strata/schema.md#effna-schema-compile) |
| `./schema/SchemaAOTCompiler/Build` | [schema/SchemaAOTCompiler/Build](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/schema/SchemaAOTCompiler/Build.ts) · unstable | [effna-schema-compile](strata/schema.md#effna-schema-compile) |
| `./schema/SchemaCompiler` | [schema/SchemaCompiler](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/schema/SchemaCompiler.ts) · unstable | [effna-schema-compile](strata/schema.md#effna-schema-compile) |
| `./schema/SchemaCompiler/runtime` | [schema/SchemaCompiler/runtime](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/schema/SchemaCompiler/runtime.ts) · unstable | [effna-schema-compile](strata/schema.md#effna-schema-compile) |
| `./schema/SchemaJITCompiler` | [schema/SchemaJITCompiler](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/schema/SchemaJITCompiler.ts) · unstable | [effna-schema-compile](strata/schema.md#effna-schema-compile) |
| `./schema/SchemaJITCompiler/enable` | [schema/SchemaJITCompiler/enable](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/schema/SchemaJITCompiler/enable.ts) · unstable | [effna-schema-compile](strata/schema.md#effna-schema-compile) |
| `./schema/VariantSchema` | [schema/VariantSchema](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/schema/VariantSchema.ts) · unstable | [effna-schema-model](strata/schema.md#effna-schema-model) |
| `./socket` | [socket/index](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/socket/index.ts) · experimental/unstable | X-barrel: namespace/re-export route; contracts assigned to its member modules in this table. |
| `./socket/DatagramSocket` | [socket/DatagramSocket](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/socket/DatagramSocket.ts) · experimental | [effna-host-socket](strata/host.md#effna-host-socket) |
| `./socket/Socket` | [socket/Socket](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/socket/Socket.ts) · unstable | [effna-host-socket](strata/host.md#effna-host-socket) |
| `./socket/SocketServer` | [socket/SocketServer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/socket/SocketServer.ts) · unstable | [effna-host-socket](strata/host.md#effna-host-socket) |
| `./sql` | [sql/index](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/sql/index.ts) · unstable | X-barrel: namespace/re-export route; contracts assigned to its member modules in this table. |
| `./sql/Migrator` | [sql/Migrator](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/sql/Migrator.ts) · unstable | [effna-sql-migrate](strata/sql.md#effna-sql-migrate) |
| `./sql/MigratorFileSystem` | [sql/MigratorFileSystem](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/sql/MigratorFileSystem.ts) · unstable | [effna-sql-migrate](strata/sql.md#effna-sql-migrate) |
| `./sql/SqlClient` | [sql/SqlClient](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/sql/SqlClient.ts) · unstable | [effna-sql-session](strata/sql.md#effna-sql-session) |
| `./sql/SqlConnection` | [sql/SqlConnection](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/sql/SqlConnection.ts) · unstable | [effna-sql-session](strata/sql.md#effna-sql-session) |
| `./sql/SqlError` | [sql/SqlError](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/sql/SqlError.ts) · unstable | [effna-sql-session](strata/sql.md#effna-sql-session) |
| `./sql/SqlModel` | [sql/SqlModel](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/sql/SqlModel.ts) · unstable | [effna-sql-schema](strata/sql.md#effna-sql-schema) |
| `./sql/SqlResolver` | [sql/SqlResolver](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/sql/SqlResolver.ts) · unstable | [effna-sql-schema](strata/sql.md#effna-sql-schema) |
| `./sql/SqlSchema` | [sql/SqlSchema](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/sql/SqlSchema.ts) · unstable | [effna-sql-schema](strata/sql.md#effna-sql-schema) |
| `./sql/SqlStream` | [sql/SqlStream](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/sql/SqlStream.ts) · unstable | [effna-sql-session](strata/sql.md#effna-sql-session) |
| `./sql/Statement` | [sql/Statement](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/sql/Statement.ts) · unstable | [effna-sql-compile](strata/sql.md#effna-sql-compile) |
| `./testing` | [testing/index](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/testing/index.ts) · stable/unstable | X-barrel: namespace/re-export route; contracts assigned to its member modules in this table. |
| `./testing/TestClock` | [testing/TestClock](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/testing/TestClock.ts) · stable | [effna-observe-test-runner](strata/observe.md#effna-observe-test-runner), [effna-observe-test-services](strata/observe.md#effna-observe-test-services) |
| `./testing/TestConsole` | [testing/TestConsole](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/testing/TestConsole.ts) · unstable | [effna-observe-test-services](strata/observe.md#effna-observe-test-services) |
| `./testing/TestSchema` | [testing/TestSchema](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/testing/TestSchema.ts) · unstable | [effna-observe-test-services](strata/observe.md#effna-observe-test-services) |
| `./workers` | [workers/index](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workers/index.ts) · unstable | X-barrel: namespace/re-export route; contracts assigned to its member modules in this table. |
| `./workers/SharedMemory` | [workers/SharedMemory](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workers/SharedMemory.ts) · unstable | [effna-host-workers](strata/host.md#effna-host-workers) |
| `./workers/Transferable` | [workers/Transferable](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workers/Transferable.ts) · unstable | [effna-host-workers](strata/host.md#effna-host-workers) |
| `./workers/Worker` | [workers/Worker](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workers/Worker.ts) · unstable | [effna-host-workers](strata/host.md#effna-host-workers) |
| `./workers/WorkerError` | [workers/WorkerError](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workers/WorkerError.ts) · unstable | [effna-host-workers](strata/host.md#effna-host-workers) |
| `./workers/WorkerRunner` | [workers/WorkerRunner](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workers/WorkerRunner.ts) · unstable | [effna-host-workers](strata/host.md#effna-host-workers) |
| `./workflow` | [workflow/index](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workflow/index.ts) · unstable | X-barrel: namespace/re-export route; contracts assigned to its member modules in this table. |
| `./workflow/Activity` | [workflow/Activity](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workflow/Activity.ts) · unstable | [effna-workflow-replay](strata/workflow.md#effna-workflow-replay) |
| `./workflow/DurableClock` | [workflow/DurableClock](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workflow/DurableClock.ts) · unstable | [effna-workflow-wait](strata/workflow.md#effna-workflow-wait) |
| `./workflow/DurableDeferred` | [workflow/DurableDeferred](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workflow/DurableDeferred.ts) · unstable | [effna-workflow-wait](strata/workflow.md#effna-workflow-wait) |
| `./workflow/DurableQueue` | [workflow/DurableQueue](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workflow/DurableQueue.ts) · unstable | [effna-workflow-jobs](strata/workflow.md#effna-workflow-jobs) |
| `./workflow/Workflow` | [workflow/Workflow](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workflow/Workflow.ts) · unstable | [effna-workflow-replay](strata/workflow.md#effna-workflow-replay) |
| `./workflow/WorkflowEngine` | [workflow/WorkflowEngine](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workflow/WorkflowEngine.ts) · unstable | [effna-workflow-replay](strata/workflow.md#effna-workflow-replay) |
| `./workflow/WorkflowProxy` | [workflow/WorkflowProxy](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workflow/WorkflowProxy.ts) · unstable | [effna-workflow-replay](strata/workflow.md#effna-workflow-replay) |
| `./workflow/WorkflowProxyServer` | [workflow/WorkflowProxyServer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workflow/WorkflowProxyServer.ts) · unstable | [effna-workflow-replay](strata/workflow.md#effna-workflow-replay) |

## @effect/opentelemetry

X-sdk: JS OTel SDK integration; portable span/metric/export semantics: [effna-observe-export](strata/observe.md#effna-observe-export), [effna-observe-metric](strata/observe.md#effna-observe-metric), [effna-observe-spans](strata/observe.md#effna-observe-spans).

All of these manifest-resolved imports inherit that disposition: `.`, `./NodeSdk`, `./OtelLogger`, `./OtelMetrics`, `./OtelTracer`, `./Resource`, `./WebSdk`, `./package.json`.


## @effect/platform-browser

X-host: @effect/platform-browser binds a specific JS host/ABI. Port the abstract host capabilities (e.g. [effna-host-files](strata/host.md#effna-host-files), [effna-host-main](strata/host.md#effna-host-main), [effna-host-process](strata/host.md#effna-host-process)); select concrete Zena bindings separately.

All of these manifest-resolved imports inherit that disposition: `.`, `./BrowserCrypto`, `./BrowserHttpClient`, `./BrowserKeyValueStore`, `./BrowserPersistence`, `./BrowserRuntime`, `./BrowserSocket`, `./BrowserStream`, `./BrowserWorker`, `./BrowserWorkerRunner`, `./Clipboard`, `./Geolocation`, `./IndexedDb`, `./IndexedDbDatabase`, `./IndexedDbQueryBuilder`, `./IndexedDbTable`, `./IndexedDbVersion`, `./Permissions`, `./package.json`.


## @effect/platform-bun

X-host: @effect/platform-bun binds a specific JS host/ABI. Port the abstract host capabilities (e.g. [effna-host-files](strata/host.md#effna-host-files), [effna-host-main](strata/host.md#effna-host-main), [effna-host-process](strata/host.md#effna-host-process)); select concrete Zena bindings separately.

All of these manifest-resolved imports inherit that disposition: `.`, `./BunAddressResolver`, `./BunChildProcessSpawner`, `./BunClusterHttp`, `./BunClusterSocket`, `./BunCrypto`, `./BunDatagramSocket`, `./BunDns`, `./BunFileSystem`, `./BunHttpClient`, `./BunHttpPlatform`, `./BunHttpServer`, `./BunHttpServerRequest`, `./BunMultipart`, `./BunPath`, `./BunRedis`, `./BunRuntime`, `./BunServices`, `./BunSink`, `./BunSocket`, `./BunSocketServer`, `./BunStdio`, `./BunStream`, `./BunTerminal`, `./BunWorker`, `./BunWorkerRunner`, `./package.json`.


## @effect/platform-cloudflare

X-host: @effect/platform-cloudflare binds a specific JS host/ABI. Port the abstract host capabilities (e.g. [effna-host-files](strata/host.md#effna-host-files), [effna-host-main](strata/host.md#effna-host-main), [effna-host-process](strata/host.md#effna-host-process)); select concrete Zena bindings separately.

All of these manifest-resolved imports inherit that disposition: `.`, `./AlchemyCloudflareCluster`, `./CloudflareCluster`, `./CloudflareDurableObjectPrograms`, `./CloudflareDurableObjects`, `./CloudflarePersistedQueue`, `./CloudflareTracer`, `./CloudflareWorkflowEngine`, `./package.json`.


## @effect/platform-deno

X-host: @effect/platform-deno binds a specific JS host/ABI. Port the abstract host capabilities (e.g. [effna-host-files](strata/host.md#effna-host-files), [effna-host-main](strata/host.md#effna-host-main), [effna-host-process](strata/host.md#effna-host-process)); select concrete Zena bindings separately.

All of these manifest-resolved imports inherit that disposition: `.`, `./DenoAddressResolver`, `./DenoChildProcessSpawner`, `./DenoClusterHttp`, `./DenoClusterSocket`, `./DenoCrypto`, `./DenoDatagramSocket`, `./DenoDns`, `./DenoFileSystem`, `./DenoHttpClient`, `./DenoHttpPlatform`, `./DenoHttpServer`, `./DenoHttpServerRequest`, `./DenoKeyValueStore`, `./DenoMultipart`, `./DenoPath`, `./DenoRedis`, `./DenoRuntime`, `./DenoServices`, `./DenoSocket`, `./DenoSocketServer`, `./DenoStdio`, `./DenoTerminal`, `./DenoWorker`, `./DenoWorkerRunner`, `./package.json`.


## @effect/platform-node-shared

X-host: @effect/platform-node-shared binds a specific JS host/ABI. Port the abstract host capabilities (e.g. [effna-host-files](strata/host.md#effna-host-files), [effna-host-main](strata/host.md#effna-host-main), [effna-host-process](strata/host.md#effna-host-process)); select concrete Zena bindings separately.

All of these manifest-resolved imports inherit that disposition: `.`, `./NodeAddressResolver`, `./NodeChildProcessSpawner`, `./NodeClusterSocket`, `./NodeCrypto`, `./NodeDatagramSocket`, `./NodeDns`, `./NodeFileSystem`, `./NodeHttpCompression`, `./NodePath`, `./NodeRuntime`, `./NodeSink`, `./NodeSocket`, `./NodeSocketServer`, `./NodeStdio`, `./NodeStream`, `./NodeTerminal`, `./NodeWS`, `./package.json`.


## @effect/platform-node

X-host: @effect/platform-node binds a specific JS host/ABI. Port the abstract host capabilities (e.g. [effna-host-files](strata/host.md#effna-host-files), [effna-host-main](strata/host.md#effna-host-main), [effna-host-process](strata/host.md#effna-host-process)); select concrete Zena bindings separately.

All of these manifest-resolved imports inherit that disposition: `.`, `./NodeAddressResolver`, `./NodeChildProcessSpawner`, `./NodeClusterHttp`, `./NodeClusterSocket`, `./NodeCrypto`, `./NodeDatagramSocket`, `./NodeDns`, `./NodeFileSystem`, `./NodeHttpClient`, `./NodeHttpIncomingMessage`, `./NodeHttpPlatform`, `./NodeHttpServer`, `./NodeHttpServerRequest`, `./NodeMultipart`, `./NodeMultipartParser`, `./NodePath`, `./NodeRedis`, `./NodeRuntime`, `./NodeServices`, `./NodeSink`, `./NodeSocket`, `./NodeSocketServer`, `./NodeStdio`, `./NodeStream`, `./NodeTerminal`, `./NodeWS`, `./NodeWorker`, `./NodeWorkerRunner`, `./Undici`, `./package.json`.


## @effect/sql-clickhouse

X-driver: concrete database driver and dialect bindings, not required to reproduce the portable statement/session contracts [effna-sql-compile](strata/sql.md#effna-sql-compile), [effna-sql-migrate](strata/sql.md#effna-sql-migrate), [effna-sql-session](strata/sql.md#effna-sql-session).

All of these manifest-resolved imports inherit that disposition: `.`, `./ClickhouseClient`, `./ClickhouseMigrator`, `./package.json`.


## @effect/sql-d1

X-driver: concrete database driver and dialect bindings, not required to reproduce the portable statement/session contracts [effna-sql-compile](strata/sql.md#effna-sql-compile), [effna-sql-migrate](strata/sql.md#effna-sql-migrate), [effna-sql-session](strata/sql.md#effna-sql-session).

All of these manifest-resolved imports inherit that disposition: `.`, `./D1Client`, `./package.json`.


## @effect/sql-libsql

X-driver: concrete database driver and dialect bindings, not required to reproduce the portable statement/session contracts [effna-sql-compile](strata/sql.md#effna-sql-compile), [effna-sql-migrate](strata/sql.md#effna-sql-migrate), [effna-sql-session](strata/sql.md#effna-sql-session).

All of these manifest-resolved imports inherit that disposition: `.`, `./LibsqlClient`, `./LibsqlMigrator`, `./package.json`.


## @effect/sql-mssql

X-driver: concrete database driver and dialect bindings, not required to reproduce the portable statement/session contracts [effna-sql-compile](strata/sql.md#effna-sql-compile), [effna-sql-migrate](strata/sql.md#effna-sql-migrate), [effna-sql-session](strata/sql.md#effna-sql-session).

All of these manifest-resolved imports inherit that disposition: `.`, `./MssqlClient`, `./MssqlMigrator`, `./Parameter`, `./Procedure`, `./package.json`.


## @effect/sql-mysql2

X-driver: concrete database driver and dialect bindings, not required to reproduce the portable statement/session contracts [effna-sql-compile](strata/sql.md#effna-sql-compile), [effna-sql-migrate](strata/sql.md#effna-sql-migrate), [effna-sql-session](strata/sql.md#effna-sql-session).

All of these manifest-resolved imports inherit that disposition: `.`, `./MysqlClient`, `./MysqlMigrator`, `./package.json`.


## @effect/sql-pg

X-driver: concrete database driver and dialect bindings, not required to reproduce the portable statement/session contracts [effna-sql-compile](strata/sql.md#effna-sql-compile), [effna-sql-migrate](strata/sql.md#effna-sql-migrate), [effna-sql-session](strata/sql.md#effna-sql-session).

All of these manifest-resolved imports inherit that disposition: `.`, `./PgAuth`, `./PgClient`, `./PgConnection`, `./PgMigrator`, `./PgPool`, `./PgProtocol`, `./PgTypes`, `./package.json`.


## @effect/sql-pglite

X-driver: concrete database driver and dialect bindings, not required to reproduce the portable statement/session contracts [effna-sql-compile](strata/sql.md#effna-sql-compile), [effna-sql-migrate](strata/sql.md#effna-sql-migrate), [effna-sql-session](strata/sql.md#effna-sql-session).

All of these manifest-resolved imports inherit that disposition: `.`, `./PgliteClient`, `./PgliteMigrator`, `./package.json`.


## @effect/sql-sqlite-bun

X-driver: concrete database driver and dialect bindings, not required to reproduce the portable statement/session contracts [effna-sql-compile](strata/sql.md#effna-sql-compile), [effna-sql-migrate](strata/sql.md#effna-sql-migrate), [effna-sql-session](strata/sql.md#effna-sql-session).

All of these manifest-resolved imports inherit that disposition: `.`, `./SqliteClient`, `./SqliteMigrator`, `./package.json`.


## @effect/sql-sqlite-do

X-driver: concrete database driver and dialect bindings, not required to reproduce the portable statement/session contracts [effna-sql-compile](strata/sql.md#effna-sql-compile), [effna-sql-migrate](strata/sql.md#effna-sql-migrate), [effna-sql-session](strata/sql.md#effna-sql-session).

All of these manifest-resolved imports inherit that disposition: `.`, `./SqliteClient`, `./SqliteMigrator`, `./package.json`.


## @effect/sql-sqlite-node

X-driver: concrete database driver and dialect bindings, not required to reproduce the portable statement/session contracts [effna-sql-compile](strata/sql.md#effna-sql-compile), [effna-sql-migrate](strata/sql.md#effna-sql-migrate), [effna-sql-session](strata/sql.md#effna-sql-session).

All of these manifest-resolved imports inherit that disposition: `.`, `./SqliteClient`, `./SqliteMigrator`, `./package.json`.


## @effect/sql-sqlite-react-native

X-driver: concrete database driver and dialect bindings, not required to reproduce the portable statement/session contracts [effna-sql-compile](strata/sql.md#effna-sql-compile), [effna-sql-migrate](strata/sql.md#effna-sql-migrate), [effna-sql-session](strata/sql.md#effna-sql-session).

All of these manifest-resolved imports inherit that disposition: `.`, `./SqliteClient`, `./SqliteMigrator`, `./package.json`.


## @effect/sql-sqlite-wasm

X-driver: concrete database driver and dialect bindings, not required to reproduce the portable statement/session contracts [effna-sql-compile](strata/sql.md#effna-sql-compile), [effna-sql-migrate](strata/sql.md#effna-sql-migrate), [effna-sql-session](strata/sql.md#effna-sql-session).

All of these manifest-resolved imports inherit that disposition: `.`, `./OpfsWorker`, `./SqliteClient`, `./SqliteMigrator`, `./package.json`, `./sqlite-wasm.d`.


## @effect/ai-codegen

X-tool: development, generation or release utility for the TS workspace. Its CLI, metadata and emitted JS/TS are not portable runtime contracts.

All of these manifest-resolved imports inherit that disposition: `./Config`, `./Discovery`, `./Generator`, `./Glob`, `./PostProcess`, `./SpecFetcher`, `./package.json`.

CLI: [effect-ai-codegen](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/tools/ai-codegen/src/bin.ts).


## @effect/ai-docgen

X-tool: development, generation or release utility for the TS workspace. Its CLI, metadata and emitted JS/TS are not portable runtime contracts.

All of these manifest-resolved imports inherit that disposition: `./Glob`, `./package.json`.

CLI: [effect-ai-docgen](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/tools/ai-docgen/src/main.ts).


## @effect/api-diff

X-tool: development, generation or release utility for the TS workspace. Its CLI, metadata and emitted JS/TS are not portable runtime contracts.

All of these manifest-resolved imports inherit that disposition: `.`, `./Annotations`, `./ApiDiff`, `./Cli`, `./Diff`, `./Discovery`, `./Error`, `./Json`, `./MigrationDoc`, `./Model`, `./Report`, `./Snapshot`, `./Worktrees`.

CLI: [effect-api-diff](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/tools/api-diff/src/bin.ts).


## @effect/bundle

X-tool: development, generation or release utility for the TS workspace. Its CLI, metadata and emitted JS/TS are not portable runtime contracts.

All of these manifest-resolved imports inherit that disposition: `./Cli`, `./Fixtures`, `./Plugins`, `./Reporter`, `./Rollup`, `./bin`, `./package.json`.

CLI: [effect-bundle](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/tools/bundle/src/bin.ts).


## @effect/docgen

X-tool: development, generation or release utility for the TS workspace. Its CLI, metadata and emitted JS/TS are not portable runtime contracts.

All of these manifest-resolved imports inherit that disposition: `.`, `./CLI`, `./Checker`, `./Configuration`, `./Core`, `./Domain`, `./Parser`, `./Printer`, `./internal/markdown-toc.d`, `./package.json`, `./schema.json`.

CLI: [docgen](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/tools/docgen/src/bin.ts).


## @effect/doctest

X-tool: development, generation or release utility for the TS workspace. Its CLI, metadata and emitted JS/TS are not portable runtime contracts.

All of these manifest-resolved imports inherit that disposition: `.`, `./Plugin`, `./Protocol`, `./Runner`, `./Runtime`, `./Source`, `./Transform`, `./package.json`.


## @effect/eventlog-server

X-executable: example/deployable JS replication server; server protocol: [effna-eventlog-replicate](strata/eventlog.md#effna-eventlog-replicate), [effna-eventlog-secure](strata/eventlog.md#effna-eventlog-secure).

All of these manifest-resolved imports inherit that disposition: none (no exports map).


## @effect/graphql-generator

X-tool: development, generation or release utility for the TS workspace. Its CLI, metadata and emitted JS/TS are not portable runtime contracts.

All of these manifest-resolved imports inherit that disposition: `./Config`, `./Generator`, `./package.json`.

CLI: [graphqlgen](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/tools/graphql-generator/src/bin.ts).


## @effect/jsdocs

X-tool: development, generation or release utility for the TS workspace. Its CLI, metadata and emitted JS/TS are not portable runtime contracts.

All of these manifest-resolved imports inherit that disposition: `.`, `./Jsdocs`, `./package.json`.

CLI: [effect-jsdocs](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/tools/jsdocs/src/bin.ts).


## @effect/npm-promote

X-tool: development, generation or release utility for the TS workspace. Its CLI, metadata and emitted JS/TS are not portable runtime contracts.

All of these manifest-resolved imports inherit that disposition: `.`, `./Cli`, `./GitHub`, `./NpmPromote`, `./NpmPromoteError`, `./Process`, `./Release`, `./TrackingIssue`, `./WebsiteDeploy`, `./Workspace`.

CLI: [effect-npm-promote](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/tools/npm-promote/src/bin.ts).


## @effect/openapi-generator

X-tool: development, generation or release utility for the TS workspace. Its CLI, metadata and emitted JS/TS are not portable runtime contracts.

All of these manifest-resolved imports inherit that disposition: `./HttpApiTransformer`, `./JsonSchemaGenerator`, `./OpenApiGenerator`, `./OpenApiPatch`, `./ParsedOperation`, `./Utils`, `./internal/httpClient`, `./internal/module`, `./package.json`.

CLI: [openapigen](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/tools/openapi-generator/src/bin.ts).


## @effect/oxc

X-tool: development, generation or release utility for the TS workspace. Its CLI, metadata and emitted JS/TS are not portable runtime contracts.

All of these manifest-resolved imports inherit that disposition: `./oxlint`, `./oxlint/rules/no-bigint-literals`, `./oxlint/rules/no-import-from-barrel-package`, `./oxlint/rules/no-js-extension-imports`, `./oxlint/rules/no-opaque-instance-fields`, `./oxlint/rules/no-unused-internal`, `./oxlintrc.json`, `./package.json`.


## @effect/utils

X-tool: development, generation or release utility for the TS workspace. Its CLI, metadata and emitted JS/TS are not portable runtime contracts.

All of these manifest-resolved imports inherit that disposition: `./Codegen`, `./Glob`, `./package.json`.

CLI: [effect-utils](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/tools/utils/src/bin.ts).


## @effect/vitest

X-runner: Vitest extension API is JS-specific; scoped/live tests and fixtures: [effna-observe-test-runner](strata/observe.md#effna-observe-test-runner), [effna-observe-test-services](strata/observe.md#effna-observe-test-services).

All of these manifest-resolved imports inherit that disposition: `.`, `./package.json`, `./utils`.


## scratchpad

X-scratch: development experiments, no runtime API.

All of these manifest-resolved imports inherit that disposition: none (no exports map).


## scripts

X-build: monorepo maintenance and release automation, no runtime API.

All of these manifest-resolved imports inherit that disposition: none (no exports map).

