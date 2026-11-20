---
type: ArchitectureInventory
title: "Environment and service construction"
description: "Context names services; Layer describes how to build a Context under ownership. MemoMap shares acquisitions, and ManagedRuntime bridges an owned layer to external callers. Consumers do not own the shared instance."
resource: /design/port/atlas/strata/services.md
status: draft
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e08bcc178ffedVnH9dAJj9hwEj", title: Pinned source audit and Beads decomposition }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md", title: Upstream guide at the audited revision }
---

# Environment and service construction

`effna-services` · [Atlas](../README.md)

Context names services; Layer describes how to build a Context under ownership. MemoMap shares acquisitions, and ManagedRuntime bridges an owned layer to external callers. Consumers do not own the shared instance.

**Open Zena question:** How should service identity, layer identity and shared build lifetimes be represented separately?

## effna-services-lookup

**Resolve service keys and defaults in a dynamically provided environment.**

4.1.4 operation boundary: [Context](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Context.ts), [References](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/References.ts).

Upstream witness: [Context.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Context.test.ts).

Effna: Partial/adapted. Caller service records can be projected per run. No keyed heterogeneous Context or default Reference lookup shown. Evidence: [test/provider_test.zena](https://github.com/rektide/effna/blob/9db1d51a7e7be75519a1dbfa5af8950fd2392584/test/provider_test.zena).

**Acceptance:** Override a default inside a failing computation; after recovery the outer default is restored. Missing required service must not silently use an unrelated value of the same shape.

## effna-services-build

**Build static, effectful and dynamically selected layers and compose environments.**

4.1.4 operation boundary: [Layer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Layer.ts), [internal/layer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/layer.ts).

Upstream witness: [Layer.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Layer.test.ts).

Effna: Partial/adapted. Sequential merge and scoped resource constructors; failed second constructor unwinds the first. Evidence: [test/layer_test.zena](https://github.com/rektide/effna/blob/9db1d51a7e7be75519a1dbfa5af8950fd2392584/test/layer_test.zena).

**Acceptance:** Choose the layer via unwrap at build time. With provide the dependency is hidden; with provideMerge it remains available. Failure in a branch releases what was acquired.

## effna-services-memo

**Share layer builds by identity and scope across concurrent branches.**

4.1.4 operation boundary: [Layer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Layer.ts), [internal/layer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/layer.ts).

Upstream witness: [Layer.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Layer.test.ts).

Effna: Partial/adapted. One acquisition in a diamond per fresh build, distinct identity for equivalent recipes; no evidence of concurrent waiter sharing. Evidence: [test/layer_test.zena](https://github.com/rektide/effna/blob/9db1d51a7e7be75519a1dbfa5af8950fd2392584/test/layer_test.zena).

**Acceptance:** Build a diamond with a gated provider; both branches share one acquisition, one cancelled waiter cannot release a live borrower's service. Fresh builds isolate sharing.

## effna-services-launch

**Keep background layer effects alive until the application exits.**

4.1.4 operation boundary: [Layer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Layer.ts).

Upstream witness: [Layer.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Layer.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Launch an effectDiscard layer holding an acquired worker; launch remains pending, interruption terminates it only after release.

## effna-services-dynamic

**Acquire layers by key and replace live service generations.**

4.1.4 operation boundary: [LayerMap](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/LayerMap.ts), [LayerRef](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/LayerRef.ts).

Upstream witness: [LayerMap.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/LayerMap.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Acquire twice under the same key, invalidate it, then reacquire; different keys remain independent and the stale generation is not returned to a new borrower.

## effna-services-managed

**Reuse and dispose a layer-backed imperative runtime.**

4.1.4 operation boundary: [ManagedRuntime](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ManagedRuntime.ts).

Upstream witness: [ManagedRuntime.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/ManagedRuntime.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Start two external calls concurrently: one build. Dispose and wait for release; a post-disposal run must not silently resurrect the service.

## effna-services-batch

**Batch external requests and return results to the right requesters.**

4.1.4 operation boundary: [Request](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Request.ts), [RequestResolver](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/RequestResolver.ts), [internal/request](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/request.ts).

Upstream witness: [Batching requests with RequestResolver](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md#L280) · [worked example](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/ai-docs/src/05_batching/10_request-resolver.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Submit overlapping lookups for ids 1,2,1 to a deduplicating resolver; answer out of order with one missing id. Preserve each caller's result and resolve all waiters.

## effna-services-recover

**Recover layer build failures without losing sharing or old releases.**

4.1.4 operation boundary: [Layer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Layer.ts).

Upstream witness: [Layer.test.ts — catchTag - uses an alternative layer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Layer.test.ts#L143).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Use a failing provider with a tagged fallback. Check that a different tag propagates, and that recovery produces services only after the failed branch's acquired resources have closed.
