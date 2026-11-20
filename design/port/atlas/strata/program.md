---
type: ArchitectureInventory
title: "Descriptions of effectful programs"
description: "Effect describes repeatable work with success, typed failure and service requirements. Its combinators specify control flow; the interpreter owns execution and yielding."
resource: /design/port/atlas/strata/program.md
status: draft
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e08bcc178ffedVnH9dAJj9hwEj", title: Pinned source audit and Beads decomposition }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md", title: Upstream guide at the audited revision }
---

# Descriptions of effectful programs

`effna-program` · [Atlas](../README.md)

Effect describes repeatable work with success, typed failure and service requirements. Its combinators specify control flow; the interpreter owns execution and yielding.

**Open Zena question:** How should heterogeneous E and R compose without widening everything to a host exception or a single service record?

## effna-program-construct

**Defer pure, synchronous, suspended and user-defined instructions.**

4.1.4 operation boundary: [Effect](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts), [Effectable](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effectable.ts).

Upstream witness: [Effectable.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Effectable.test.ts).

Effna: Partial/adapted. Lazy thunk per run; a native throw is not converted into Die. Evidence: [test/sync_test.zena](https://github.com/rektide/effna/blob/9db1d51a7e7be75519a1dbfa5af8950fd2392584/test/sync_test.zena).

**Acceptance:** Construct once with a counter thunk, run twice and get successive values; a throwing sync thunk dies, whereas try translates the throw into the declared failure.

## effna-program-sequence

**Sequence, map, zip and conditionally select work.**

4.1.4 operation boundary: [Effect](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts).

Upstream witness: [Effect.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Effect.test.ts).

Effna: Partial/adapted. Success mapping and reference-valued error unions; both steps still share one environment type. Evidence: [test/flat-map-union_test.zena](https://github.com/rektide/effna/blob/9db1d51a7e7be75519a1dbfa5af8950fd2392584/test/flat-map-union_test.zena), [test/map_test.zena](https://github.com/rektide/effna/blob/9db1d51a7e7be75519a1dbfa5af8950fd2392584/test/map_test.zena).

**Acceptance:** Use flatMap across distinct failure types; the failed first action skips a throwing second action and preserves its error. On success both see the supplied environment.

## effna-program-generator

**Resume generator syntax and traced or untraced function bodies.**

4.1.4 operation boundary: [Effect](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts), [Utils](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Utils.ts), [internal/effect](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L1309).

Upstream witness: [Using Effect.fn](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md#L51).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Reuse one function twice with different arguments. Yield a failed action midway; no subsequent body step runs. Only the named traced form should create the function span.

## effna-program-recover

**Select typed errors by tag, reason or predicate and recover selectively.**

4.1.4 operation boundary: [Effect](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts).

Upstream witness: [Creating and handling errors with reasons](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md#L219) · [worked example](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/ai-docs/src/01_effect/04_errors/20_reason-errors.ts).

Effna: Partial/adapted. Predicate recovery and typed translation; native exceptions bypass both. No general Cause or reason selection. Evidence: [test/recovery_test.zena](https://github.com/rektide/effna/blob/9db1d51a7e7be75519a1dbfa5af8950fd2392584/test/recovery_test.zena), [test/translate_test.zena](https://github.com/rektide/effna/blob/9db1d51a7e7be75519a1dbfa5af8950fd2392584/test/translate_test.zena).

**Acceptance:** Route one matching nested reason to a handler that fails differently; an unmatched reason survives and a bare defect bypasses typed catch.

## effna-program-traverse

**Collect, partition and zip independent computations with bounded concurrency.**

4.1.4 operation boundary: [Effect](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts).

Upstream witness: [Effect.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Effect.test.ts).

Effna: Partial/adapted. Sequential ordered partition; not the bounded concurrent worker pump. Evidence: [test/partition_test.zena](https://github.com/rektide/effna/blob/9db1d51a7e7be75519a1dbfa5af8950fd2392584/test/partition_test.zena).

**Acceptance:** With concurrency two and three gated inputs, the third cannot start until a slot frees. Reverse completions but preserve indexed results; on mapper throw stop and clean up started siblings.

## effna-program-race

**Arbitrate first completion versus first success.**

4.1.4 operation boundary: [Effect](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts).

Upstream witness: [Effect.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Effect.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Race an immediate typed failure against a later success: raceFirst returns failure, race waits for success. After a winner interrupt the pending loser and wait for its finalizer.

## effna-program-memo

**Share an in-flight computation and expire or invalidate cached entries.**

4.1.4 operation boundary: [Effect](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts), [Cache](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Cache.ts).

Upstream witness: [Cache.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Cache.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Issue two concurrent gets for the same key behind a gate: one lookup, two results. Invalidate then get and require a fresh lookup.
