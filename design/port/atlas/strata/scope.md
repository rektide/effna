---
type: ArchitectureInventory
title: "Ownership and finalization"
description: "A scope records releases against a lifetime and closes them with an Exit. Acquisition installs a release; a scope need not know the resource type. Scoped containers build policies on that primitive."
resource: /design/port/atlas/strata/scope.md
status: draft
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e08bcc178ffedVnH9dAJj9hwEj", title: Pinned source audit and Beads decomposition }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md", title: Upstream guide at the audited revision }
---

# Ownership and finalization

`effna-scope` · [Atlas](../README.md)

A scope records releases against a lifetime and closes them with an Exit. Acquisition installs a release; a scope need not know the resource type. Scoped containers build policies on that primitive.

**Open Zena question:** Can registration plus ownership transfer be atomic with respect to native cancellation?

## effna-scope-drain

**Register finalizers and drain a closing scope.**

4.1.4 operation boundary: [Scope](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Scope.ts), [internal/effect](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts).

Upstream witness: [Scope.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Scope.test.ts).

Effna: Partial/adapted. Sequential reverse-order release with asynchronous cleanup; explicit Effna scope API, not all upstream registration forms. Evidence: [test/scope_test.zena](https://github.com/rektide/effna/blob/9db1d51a7e7be75519a1dbfa5af8950fd2392584/test/scope_test.zena).

**Acceptance:** Register A then gated B; sequential close must finish B before starting A. Close twice, then register C late: no rerun of A or B and C receives the saved exit.

## effna-scope-nested

**Detach closed subscopes and join parallel finalizers.**

4.1.4 operation boundary: [Scope](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Scope.ts), [internal/effect](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts).

Upstream witness: [Scope.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Scope.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Close a child independently, then its parent; it must not run twice. With parallel strategy start two gated releases before opening either gate, and await both.

## effna-scope-acquire

**Pair successful acquisition with release across interruption.**

4.1.4 operation boundary: [Effect](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts), [Scope](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Scope.ts), [internal/effect](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts).

Upstream witness: [Acquiring resources with Effect.acquireRelease](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md#L228) · [worked example](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/ai-docs/src/01_effect/05_resources/10_acquire-release.ts).

Effna: Partial/adapted. Failed or throwing acquisition registers no release; cancellation at acquisition cuts and release with original environment tested. Restricted scope admission. Evidence: [test/scope_test.zena](https://github.com/rektide/effna/blob/9db1d51a7e7be75519a1dbfa5af8950fd2392584/test/scope_test.zena).

**Acceptance:** Interrupt after acquisition succeeds but before the caller observes the handle; release runs once with the acquisition environment. Failed acquisition registers no release.

## effna-scope-on-exit

**Preserve body and cleanup outcomes on all exit paths.**

4.1.4 operation boundary: [Effect](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts), [internal/effect](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts).

Upstream witness: [Effect.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Effect.test.ts).

Effna: Partial/adapted. Records release defects alongside the body outcome and retains native cancellation; not upstream Cause election. Evidence: [test/scope_test.zena](https://github.com/rektide/effna/blob/9db1d51a7e7be75519a1dbfa5af8950fd2392584/test/scope_test.zena).

**Acceptance:** Throw from a finalizer on a failing body, with an outer onExit observer. Verify the composite cause per combineFinalizerCause including defect election; do not report success or silently lose cleanup.

## effna-scope-lease

**Share one scoped acquisition until the last lease is returned.**

4.1.4 operation boundary: [RcRef](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/RcRef.ts), [RcMap](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/RcMap.ts).

Upstream witness: [RcMap.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/RcMap.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Hold two leases for one key, drop one and ensure it remains live. After the last release and idle TTL, reacquire and require another generation.

## effna-scope-pool

**Lend bounded reusable resources and invalidate broken items.**

4.1.4 operation boundary: [Pool](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Pool.ts).

Upstream witness: [Pool.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Pool.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** At capacity one park the second borrower, invalidate the first item and release it; second borrower must get a new resource, and the broken one is finalized once.

## effna-scope-refresh

**Replace resources under a single owner lifetime.**

4.1.4 operation boundary: [ScopedRef](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ScopedRef.ts).

Upstream witness: [ScopedRef.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/ScopedRef.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Try to replace an acquired ScopedRef with a failing acquisition: old value remains usable, temporary acquisitions are finalized. On success release the former generation.

## effna-scope-reload

**Refresh a cached acquisition manually or on a schedule.**

4.1.4 operation boundary: [Resource](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Resource.ts).

Upstream witness: [Resource.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Resource.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Drive a finite schedule with virtual time. One acquisition occurs initially and one per recurrence; a failed refresh must not discard the previous cached value.

## effna-scope-cache

**Keep cached entries valid only under scoped ownership.**

4.1.4 operation boundary: [ScopedCache](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ScopedCache.ts).

Upstream witness: [ScopedCache.test.ts — pending gets interrupt when scope closes during lookup](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/ScopedCache.test.ts#L184).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Close the cache's scope during a gated lookup: pending gets are interrupted, acquired resources are released and a future get cannot reopen the cache.
