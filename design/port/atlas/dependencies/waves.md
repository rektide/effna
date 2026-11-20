---
type: ArchitectureInventory
title: "Build waves from reviewed prerequisites"
description: "Minimum topological layers of the ticket graph."
resource: /design/port/atlas/dependencies/waves.md
status: draft
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e08bcc178ffedVnH9dAJj9hwEj", title: Pinned source audit and Beads decomposition }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md", title: Upstream guide at the audited revision }
---


# Build waves

196 behavior tickets, 104 direct blockers, 6 layers. Read each row as **ticket → direct prerequisite(s)**. Each wave is the earliest layer allowed by the graph. Open design questions and host/provider availability still apply. For the reason, pinned source, and relationships that do not impose an order, use `bd show <ticket>` or the [epic reviews](reviews/).

## Wave 1 (111 tickets)

| Ticket | Direct prerequisites |
|---|---|
| [effna-ai-embedding](internals.md#effna-ai-embedding) | — |
| [effna-ai-generate](internals.md#effna-ai-generate) | — |
| [effna-ai-mcp-registry](internals.md#effna-ai-mcp-registry) | — |
| [effna-ai-mcp-version](internals.md#effna-ai-mcp-version) | — |
| [effna-ai-specialists](internals.md#effna-ai-specialists) | — |
| [effna-ai-tokens](internals.md#effna-ai-tokens) | — |
| [effna-ai-tools](internals.md#effna-ai-tools) | — |
| [effna-ai-ui](internals.md#effna-ai-ui) | — |
| [effna-api-declare](internals.md#effna-api-declare) | — |
| [effna-api-openapi](internals.md#effna-api-openapi) | — |
| [effna-api-security](internals.md#effna-api-security) | — |
| [effna-chat-dispatch](internals.md#effna-chat-dispatch) | — |
| [effna-chat-render](internals.md#effna-chat-render) | — |
| [effna-cli-help](internals.md#effna-cli-help) | — |
| [effna-cli-parse](internals.md#effna-cli-parse) | — |
| [effna-cli-prompt](internals.md#effna-cli-prompt) | — |
| [effna-cluster-entity](internals.md#effna-cluster-entity) | — |
| [effna-cluster-messages](internals.md#effna-cluster-messages) | — |
| [effna-cluster-runner](internals.md#effna-cluster-runner) | — |
| [effna-cluster-shards](internals.md#effna-cluster-shards) | — |
| [effna-collections-diff](internals.md#effna-collections-diff) | — |
| [effna-collections-graph-edit](internals.md#effna-collections-graph-edit) | — |
| [effna-collections-hash](internals.md#effna-collections-hash) | — |
| [effna-collections-iterate](internals.md#effna-collections-iterate) | — |
| [effna-collections-mutable](internals.md#effna-collections-mutable) | — |
| [effna-collections-ordering](internals.md#effna-collections-ordering) | — |
| [effna-collections-patch](internals.md#effna-collections-patch) | — |
| [effna-collections-products](internals.md#effna-collections-products) | — |
| [effna-collections-ring](internals.md#effna-collections-ring) | — |
| [effna-collections-sequence](internals.md#effna-collections-sequence) | — |
| [effna-collections-trie](internals.md#effna-collections-trie) | — |
| [effna-coord-deferred](internals.md#effna-coord-deferred) | — |
| [effna-coord-fanout](internals.md#effna-coord-fanout) | — |
| [effna-coord-latch](internals.md#effna-coord-latch) | — |
| [effna-coord-partitions](internals.md#effna-coord-partitions) | — |
| [effna-coord-permits](internals.md#effna-coord-permits) | — |
| [effna-coord-queue](internals.md#effna-coord-queue) | — |
| [effna-crypto-cipher](internals.md#effna-crypto-cipher) | — |
| [effna-crypto-keys](internals.md#effna-crypto-keys) | — |
| [effna-crypto-sign](internals.md#effna-crypto-sign) | — |
| [effna-eventlog-journal](internals.md#effna-eventlog-journal) | — |
| [effna-fiber-async](internals.md#effna-fiber-async) | — |
| [effna-fiber-continuations](internals.md#effna-fiber-continuations) | — |
| [effna-fiber-dispatch](internals.md#effna-fiber-dispatch) | — |
| [effna-fiber-mask](internals.md#effna-fiber-mask) | — |
| [effna-flow-consume](internals.md#effna-flow-consume) | — |
| [effna-flow-elements](internals.md#effna-flow-elements) | — |
| [effna-graphql-call](internals.md#effna-graphql-call) | — |
| [effna-graphql-transport](internals.md#effna-graphql-transport) | — |
| [effna-host-address](internals.md#effna-host-address) | — |
| [effna-host-files](internals.md#effna-host-files) | — |
| [effna-host-keepalive](internals.md#effna-host-keepalive) | — |
| [effna-host-main](internals.md#effna-host-main) | — |
| [effna-host-process](internals.md#effna-host-process) | — |
| [effna-host-resolver](internals.md#effna-host-resolver) | — |
| [effna-host-socket](internals.md#effna-host-socket) | — |
| [effna-host-stdio](internals.md#effna-host-stdio) | — |
| [effna-host-workers](internals.md#effna-host-workers) | — |
| [effna-http-client](internals.md#effna-http-client) | — |
| [effna-http-files](internals.md#effna-http-files) | — |
| [effna-http-message](internals.md#effna-http-message) | — |
| [effna-http-multipart](internals.md#effna-http-multipart) | — |
| [effna-http-router](internals.md#effna-http-router) | — |
| [effna-observe-config](internals.md#effna-observe-config) | — |
| [effna-observe-metric](internals.md#effna-observe-metric) | — |
| [effna-observe-spans](internals.md#effna-observe-spans) | — |
| [effna-observe-test-services](internals.md#effna-observe-test-services) | — |
| [effna-outcome-reasons](internals.md#effna-outcome-reasons) | — |
| [effna-persistence-breaker](internals.md#effna-persistence-breaker) | — |
| [effna-persistence-kv](internals.md#effna-persistence-kv) | — |
| [effna-persistence-limit](internals.md#effna-persistence-limit) | — |
| [effna-program-recover](internals.md#effna-program-recover) | — |
| [effna-reactive-registry](internals.md#effna-reactive-registry) | — |
| [effna-rpc-contract](internals.md#effna-rpc-contract) | — |
| [effna-rpc-session](internals.md#effna-rpc-session) | — |
| [effna-rpc-wire](internals.md#effna-rpc-wire) | — |
| [effna-schema-parse](internals.md#effna-schema-parse) | — |
| [effna-scope-drain](internals.md#effna-scope-drain) | — |
| [effna-sql-compile](internals.md#effna-sql-compile) | — |
| [effna-sql-migrate](internals.md#effna-sql-migrate) | — |
| [effna-sql-session](internals.md#effna-sql-session) | — |
| [effna-stm-journal](internals.md#effna-stm-journal) | — |
| [effna-time-calendar](internals.md#effna-time-calendar) | — |
| [effna-time-clock](internals.md#effna-time-clock) | — |
| [effna-time-random](internals.md#effna-time-random) | — |
| [effna-time-steps](internals.md#effna-time-steps) | — |
| [effna-values-byte-size](internals.md#effna-values-byte-size) | — |
| [effna-values-combine](internals.md#effna-values-combine) | — |
| [effna-values-composition](internals.md#effna-values-composition) | — |
| [effna-values-identity](internals.md#effna-values-identity) | — |
| [effna-values-inspection](internals.md#effna-values-inspection) | — |
| [effna-values-opaque](internals.md#effna-values-opaque) | — |
| [effna-values-optional](internals.md#effna-values-optional) | — |
| [effna-values-ordering](internals.md#effna-values-ordering) | — |
| [effna-values-precision](internals.md#effna-values-precision) | — |
| [effna-values-result](internals.md#effna-values-result) | — |
| [effna-values-text](internals.md#effna-values-text) | — |
| [effna-values-truth](internals.md#effna-values-truth) | — |
| [effna-values-versions](internals.md#effna-values-versions) | — |
| [effna-wire-archives](internals.md#effna-wire-archives) | — |
| [effna-wire-armour](internals.md#effna-wire-armour) | — |
| [effna-wire-binary](internals.md#effna-wire-binary) | — |
| [effna-wire-csv](internals.md#effna-wire-csv) | — |
| [effna-wire-documents](internals.md#effna-wire-documents) | — |
| [effna-wire-json-dialects](internals.md#effna-wire-json-dialects) | — |
| [effna-wire-protobuf](internals.md#effna-wire-protobuf) | — |
| [effna-wire-records](internals.md#effna-wire-records) | — |
| [effna-wire-sse](internals.md#effna-wire-sse) | — |
| [effna-wire-xml](internals.md#effna-wire-xml) | — |
| [effna-wire-yaml](internals.md#effna-wire-yaml) | — |
| [effna-workflow-replay](internals.md#effna-workflow-replay) | — |

## Wave 2 (53 tickets)

| Ticket | Direct prerequisites |
|---|---|
| [effna-ai-chat](internals.md#effna-ai-chat) | [effna-ai-generate](internals.md#effna-ai-generate) |
| [effna-ai-mcp](internals.md#effna-ai-mcp) | [effna-ai-mcp-version](internals.md#effna-ai-mcp-version) |
| [effna-api-execute](internals.md#effna-api-execute) | [effna-api-declare](internals.md#effna-api-declare) |
| [effna-cluster-singleton](internals.md#effna-cluster-singleton) | [effna-cluster-shards](internals.md#effna-cluster-shards) |
| [effna-collections-graph](internals.md#effna-collections-graph) | [effna-values-optional](internals.md#effna-values-optional) |
| [effna-coord-end](internals.md#effna-coord-end) | [effna-coord-queue](internals.md#effna-coord-queue) |
| [effna-coord-publish-state](internals.md#effna-coord-publish-state) | [effna-coord-fanout](internals.md#effna-coord-fanout) |
| [effna-coord-refs](internals.md#effna-coord-refs) | [effna-coord-permits](internals.md#effna-coord-permits) |
| [effna-crypto-jose](internals.md#effna-crypto-jose) | [effna-crypto-sign](internals.md#effna-crypto-sign) |
| [effna-eventlog-replicate](internals.md#effna-eventlog-replicate) | [effna-eventlog-journal](internals.md#effna-eventlog-journal) |
| [effna-fiber-context](internals.md#effna-fiber-context) | [effna-fiber-continuations](internals.md#effna-fiber-continuations) |
| [effna-fiber-evaluate](internals.md#effna-fiber-evaluate) | [effna-fiber-continuations](internals.md#effna-fiber-continuations) |
| [effna-flow-buffer](internals.md#effna-flow-buffer) | [effna-coord-fanout](internals.md#effna-coord-fanout), [effna-coord-queue](internals.md#effna-coord-queue) |
| [effna-flow-end](internals.md#effna-flow-end) | [effna-outcome-reasons](internals.md#effna-outcome-reasons) |
| [effna-flow-pipe](internals.md#effna-flow-pipe) | [effna-scope-drain](internals.md#effna-scope-drain) |
| [effna-flow-source](internals.md#effna-flow-source) | [effna-scope-drain](internals.md#effna-scope-drain) |
| [effna-flow-stream-time](internals.md#effna-flow-stream-time) | [effna-time-clock](internals.md#effna-time-clock) |
| [effna-flow-transform-sink](internals.md#effna-flow-transform-sink) | [effna-flow-consume](internals.md#effna-flow-consume) |
| [effna-flow-window](internals.md#effna-flow-window) | [effna-flow-consume](internals.md#effna-flow-consume), [effna-time-clock](internals.md#effna-time-clock) |
| [effna-observe-devtools](internals.md#effna-observe-devtools) | [effna-observe-spans](internals.md#effna-observe-spans) |
| [effna-observe-export](internals.md#effna-observe-export) | [effna-observe-spans](internals.md#effna-observe-spans) |
| [effna-observe-metric-export](internals.md#effna-observe-metric-export) | [effna-observe-metric](internals.md#effna-observe-metric) |
| [effna-observe-scrape](internals.md#effna-observe-scrape) | [effna-observe-metric](internals.md#effna-observe-metric) |
| [effna-observe-test-runner](internals.md#effna-observe-test-runner) | [effna-scope-drain](internals.md#effna-scope-drain) |
| [effna-outcome-annotate](internals.md#effna-outcome-annotate) | [effna-outcome-reasons](internals.md#effna-outcome-reasons) |
| [effna-outcome-exit](internals.md#effna-outcome-exit) | [effna-outcome-reasons](internals.md#effna-outcome-reasons) |
| [effna-persistence-queue](internals.md#effna-persistence-queue) | [effna-scope-drain](internals.md#effna-scope-drain) |
| [effna-program-generator](internals.md#effna-program-generator) | [effna-fiber-continuations](internals.md#effna-fiber-continuations) |
| [effna-program-sequence](internals.md#effna-program-sequence) | [effna-fiber-continuations](internals.md#effna-fiber-continuations) |
| [effna-reactive-remote](internals.md#effna-reactive-remote) | [effna-reactive-registry](internals.md#effna-reactive-registry) |
| [effna-reactive-results](internals.md#effna-reactive-results) | [effna-reactive-registry](internals.md#effna-reactive-registry) |
| [effna-schema-canonical](internals.md#effna-schema-canonical) | [effna-schema-parse](internals.md#effna-schema-parse) |
| [effna-schema-compile](internals.md#effna-schema-compile) | [effna-schema-parse](internals.md#effna-schema-parse) |
| [effna-schema-derive](internals.md#effna-schema-derive) | [effna-schema-parse](internals.md#effna-schema-parse) |
| [effna-schema-issues](internals.md#effna-schema-issues) | [effna-schema-parse](internals.md#effna-schema-parse) |
| [effna-schema-model](internals.md#effna-schema-model) | [effna-schema-parse](internals.md#effna-schema-parse) |
| [effna-schema-refine](internals.md#effna-schema-refine) | [effna-schema-parse](internals.md#effna-schema-parse) |
| [effna-schema-represent](internals.md#effna-schema-represent) | [effna-schema-parse](internals.md#effna-schema-parse) |
| [effna-schema-shape](internals.md#effna-schema-shape) | [effna-schema-parse](internals.md#effna-schema-parse) |
| [effna-schema-transform](internals.md#effna-schema-transform) | [effna-schema-parse](internals.md#effna-schema-parse) |
| [effna-scope-acquire](internals.md#effna-scope-acquire) | [effna-scope-drain](internals.md#effna-scope-drain) |
| [effna-scope-cache](internals.md#effna-scope-cache) | [effna-scope-drain](internals.md#effna-scope-drain) |
| [effna-scope-lease](internals.md#effna-scope-lease) | [effna-scope-drain](internals.md#effna-scope-drain) |
| [effna-scope-on-exit](internals.md#effna-scope-on-exit) | [effna-fiber-continuations](internals.md#effna-fiber-continuations), [effna-outcome-reasons](internals.md#effna-outcome-reasons) |
| [effna-scope-pool](internals.md#effna-scope-pool) | [effna-scope-drain](internals.md#effna-scope-drain) |
| [effna-services-batch](internals.md#effna-services-batch) | [effna-fiber-async](internals.md#effna-fiber-async) |
| [effna-services-memo](internals.md#effna-services-memo) | [effna-coord-deferred](internals.md#effna-coord-deferred), [effna-scope-drain](internals.md#effna-scope-drain) |
| [effna-stm-containers](internals.md#effna-stm-containers) | [effna-stm-journal](internals.md#effna-stm-journal) |
| [effna-stm-retry](internals.md#effna-stm-retry) | [effna-stm-journal](internals.md#effna-stm-journal) |
| [effna-time-retry](internals.md#effna-time-retry) | [effna-time-steps](internals.md#effna-time-steps) |
| [effna-values-guards](internals.md#effna-values-guards) | [effna-values-result](internals.md#effna-values-result) |
| [effna-values-scalar](internals.md#effna-values-scalar) | [effna-values-optional](internals.md#effna-values-optional) |
| [effna-workflow-wait](internals.md#effna-workflow-wait) | [effna-workflow-replay](internals.md#effna-workflow-replay) |

## Wave 3 (11 tickets)

| Ticket | Direct prerequisites |
|---|---|
| [effna-eventlog-secure](internals.md#effna-eventlog-secure) | [effna-eventlog-replicate](internals.md#effna-eventlog-replicate) |
| [effna-fiber-observe](internals.md#effna-fiber-observe) | [effna-fiber-async](internals.md#effna-fiber-async), [effna-outcome-exit](internals.md#effna-outcome-exit) |
| [effna-graphql-batch](internals.md#effna-graphql-batch) | [effna-graphql-call](internals.md#effna-graphql-call), [effna-services-batch](internals.md#effna-services-batch) |
| [effna-observe-logs](internals.md#effna-observe-logs) | [effna-fiber-context](internals.md#effna-fiber-context) |
| [effna-program-construct](internals.md#effna-program-construct) | [effna-fiber-evaluate](internals.md#effna-fiber-evaluate) |
| [effna-services-lookup](internals.md#effna-services-lookup) | [effna-fiber-context](internals.md#effna-fiber-context) |
| [effna-sql-schema](internals.md#effna-sql-schema) | [effna-services-batch](internals.md#effna-services-batch) |
| [effna-stm-channels](internals.md#effna-stm-channels) | [effna-stm-retry](internals.md#effna-stm-retry) |
| [effna-stm-locks](internals.md#effna-stm-locks) | [effna-stm-retry](internals.md#effna-stm-retry) |
| [effna-stm-tx-queue](internals.md#effna-stm-tx-queue) | [effna-stm-retry](internals.md#effna-stm-retry) |
| [effna-workflow-jobs](internals.md#effna-workflow-jobs) | [effna-persistence-queue](internals.md#effna-persistence-queue), [effna-workflow-wait](internals.md#effna-workflow-wait) |

## Wave 4 (9 tickets)

| Ticket | Direct prerequisites |
|---|---|
| [effna-fiber-registry](internals.md#effna-fiber-registry) | [effna-fiber-observe](internals.md#effna-fiber-observe), [effna-scope-acquire](internals.md#effna-scope-acquire) |
| [effna-fiber-run](internals.md#effna-fiber-run) | [effna-fiber-dispatch](internals.md#effna-fiber-dispatch), [effna-fiber-observe](internals.md#effna-fiber-observe) |
| [effna-fiber-supervise](internals.md#effna-fiber-supervise) | [effna-fiber-observe](internals.md#effna-fiber-observe), [effna-scope-drain](internals.md#effna-scope-drain) |
| [effna-flow-merge](internals.md#effna-flow-merge) | [effna-fiber-observe](internals.md#effna-fiber-observe) |
| [effna-observe-log-export](internals.md#effna-observe-log-export) | [effna-observe-logs](internals.md#effna-observe-logs), [effna-observe-spans](internals.md#effna-observe-spans) |
| [effna-program-memo](internals.md#effna-program-memo) | [effna-fiber-observe](internals.md#effna-fiber-observe) |
| [effna-program-race](internals.md#effna-program-race) | [effna-fiber-observe](internals.md#effna-fiber-observe) |
| [effna-program-traverse](internals.md#effna-program-traverse) | [effna-fiber-observe](internals.md#effna-fiber-observe) |
| [effna-scope-nested](internals.md#effna-scope-nested) | [effna-fiber-observe](internals.md#effna-fiber-observe), [effna-scope-drain](internals.md#effna-scope-drain) |

## Wave 5 (6 tickets)

| Ticket | Direct prerequisites |
|---|---|
| [effna-ai-credentials](internals.md#effna-ai-credentials) | [effna-program-memo](internals.md#effna-program-memo) |
| [effna-flow-lifetime](internals.md#effna-flow-lifetime) | [effna-flow-end](internals.md#effna-flow-end), [effna-scope-nested](internals.md#effna-scope-nested) |
| [effna-persistence-cache](internals.md#effna-persistence-cache) | [effna-persistence-kv](internals.md#effna-persistence-kv), [effna-program-memo](internals.md#effna-program-memo) |
| [effna-scope-refresh](internals.md#effna-scope-refresh) | [effna-scope-nested](internals.md#effna-scope-nested) |
| [effna-services-build](internals.md#effna-services-build) | [effna-scope-nested](internals.md#effna-scope-nested), [effna-services-lookup](internals.md#effna-services-lookup) |
| [effna-time-deadline](internals.md#effna-time-deadline) | [effna-program-race](internals.md#effna-program-race), [effna-time-clock](internals.md#effna-time-clock) |

## Wave 6 (6 tickets)

| Ticket | Direct prerequisites |
|---|---|
| [effna-scope-reload](internals.md#effna-scope-reload) | [effna-fiber-supervise](internals.md#effna-fiber-supervise), [effna-scope-refresh](internals.md#effna-scope-refresh) |
| [effna-services-dynamic](internals.md#effna-services-dynamic) | [effna-scope-lease](internals.md#effna-scope-lease), [effna-services-build](internals.md#effna-services-build) |
| [effna-services-launch](internals.md#effna-services-launch) | [effna-services-build](internals.md#effna-services-build) |
| [effna-services-managed](internals.md#effna-services-managed) | [effna-services-build](internals.md#effna-services-build) |
| [effna-services-recover](internals.md#effna-services-recover) | [effna-services-build](internals.md#effna-services-build) |
| [effna-time-plan](internals.md#effna-time-plan) | [effna-services-build](internals.md#effna-services-build), [effna-time-retry](internals.md#effna-time-retry) |
