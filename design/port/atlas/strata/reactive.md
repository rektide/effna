---
type: ArchitectureInventory
title: "Reactive graph and UI-facing state"
description: "Atoms describe derived or effectful state. Registry tracks subscribers, invalidation, mounting and disposal; adapters connect the graph to consumers. Stored results include loading and failed states, not just current values."
resource: /design/port/atlas/strata/reactive.md
status: draft
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e08bcc178ffedVnH9dAJj9hwEj", title: Pinned source audit and Beads decomposition }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md", title: Upstream guide at the audited revision }
---

# Reactive graph and UI-facing state

`effna-reactive` · [Atlas](../README.md)

Atoms describe derived or effectful state. Registry tracks subscribers, invalidation, mounting and disposal; adapters connect the graph to consumers. Stored results include loading and failed states, not just current values.

**Open Zena question:** What owns subscriptions and distinguishes retained previous data from a fresh successful result?

## effna-reactive-registry

**Track dependencies and invalidate only affected active computations.**

4.1.4 operation boundary: [reactivity/Atom](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/reactivity/Atom.ts), [reactivity/AtomRegistry](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/reactivity/AtomRegistry.ts), [reactivity/AtomRef](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/reactivity/AtomRef.ts), [reactivity/Reactivity](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/reactivity/Reactivity.ts).

Upstream witness: [reactivity/Atom.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/reactivity/Atom.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Read a conditional derived atom, switch its selected input, and mutate the old input; it must no longer trigger derived updates. Unmount and release resources.

## effna-reactive-results

**Preserve async result state across refresh and hydration.**

4.1.4 operation boundary: [reactivity/AsyncResult](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/reactivity/AsyncResult.ts), [reactivity/Hydration](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/reactivity/Hydration.ts).

Upstream witness: [reactivity/Hydration.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/reactivity/Hydration.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Serialize eligible atoms and hydrate a new registry; restore values for matching keys without rerunning the producer just to read the snapshot.

## effna-reactive-remote

**Turn remote queries and mutations into invalidatable atom families.**

4.1.4 operation boundary: [reactivity/AtomRpc](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/reactivity/AtomRpc.ts), [reactivity/AtomHttpApi](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/reactivity/AtomHttpApi.ts).

Upstream witness: [reactivity/AtomRpc.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/reactivity/AtomRpc.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Mount two views of one query key, mutate its declared invalidation keys and verify both observe refreshed data without refetching an unrelated query.
