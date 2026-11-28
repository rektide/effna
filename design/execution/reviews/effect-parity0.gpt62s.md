---
type: ArchitectureReview
title: Antigravity review of Effna’s Effect 4 parity
description: The review’s verdict on the callable/interpreted split, the kernel changes it recommends, and where existing modules diverge from Effect 4.
resource: /design/execution/reviews/effect-parity0.gpt62s.md
status: proposed
generated: { by: "model:openai/gpt-6.2-sol", at: 2026-11-28 }
sources:
  - resource: "urn:antigravity:session:d9e7df4f-afec-4588-b802-6a117cc7d387"
    title: November 28 Antigravity review — scope in txcript message 1, findings and recommendations in message 62
  - resource: "opencode://ses_ddbb6d889ffeupTiGZIDa0f2E9"
    title: Retrieved the review with txcript and captured its outcome without the investigation log
  - resource: /design/execution/layout0.gpt62a.md
    title: Existing Effna-to-Effect module crosswalk and proposed package switch
---

# Antigravity review of Effna’s Effect 4 parity

**Keep the interpreted kernel and make it the public `Effect`.** Antigravity’s main finding was that Effna already has the right runtime foundation, but the callable implementation owns nine of the ten [public exports](../../../packages/effna/zena-package.json), including the default `effect` entry. That surface returns `Future<Result<A, E>>` and uses a four-way `Exit`; the interpreter ships as `program`, with an incompatible two-way `Exit` and ordered `Cause`. Maintaining both as peers means two contracts for failures, cancellation and cleanup. The review recommends replacing or isolating the callable surface, not keeping `program` as a permanent second API.

The session asked how to improve the existing port, not what to build next. This is a capture of the reviewer’s findings and recommendations, not an accepted migration plan or an independent verification of the suspected bugs. The original result is `d9e7df4f-afec-4588-b802-6a117cc7d387#62` in txcript (`from: antigravity`).

## What to keep

- The [interpreter](../../../packages/effna/src/internal/kernel.zena) and its [outcome model](../../../packages/effna/src/internal/outcome.zena): ordered `Fail` / `Die` / `Interrupt` reasons, two-way `Exit`, nominal typed constructors, checked payload erasure for WasmGC, stack-safe binds, finalizer defect election, and the same-run sync-to-async handoff.
- The verification setup: [live differential tests](../../../conformance/README.md) against pinned Effect with a negative control, [negative typetests](../../../packages/effna/typetest/kernel-negative.ts), deterministic concurrency gates, and real descriptor traces in [NDJSON integration](../../../integration/ndjson).

## Kernel findings, in the reviewer’s priority order

1. **Separate environment access from evaluation.** Make `sync` and `suspend` take zero-argument thunks. Use explicit context/service access and a scoped `Provide` frame that saves and restores the environment, instead of passing `R` to every thunk.
2. **Make interruption masking the primitive.** Derive `acquireUseRelease` from `uninterruptibleMask`, `flatMap`, `onExit`, and `suspend`, as upstream does, rather than giving it bespoke `Bracket` and `EnterUse` opcodes.
3. **Investigate two unwind paths.** The reviewer flagged that `RestoreExit`, unlike `RestoreMask`, can restore interruptibility without re-arming an already-consumed pending request. `ContinueCause` can discard typed `Fail` reasons without merging the interrupt cause if the pending flag has cleared. The proposed fix is an accumulated interrupt `Cause` instead of `#requested` / `#pending`: merge interruption during unwind and drop typed failures only when recovery is actually skipped. Fiber IDs would let the cause represent multiple interrupters.
4. **Align matching and defects.** Rename `fold` / `foldCause` to `matchEffect` / `matchCauseEffect`; let typed recovery replace or eliminate `E` rather than requiring the same error type from both handlers. Let `die` accept arbitrary payloads, as its internal representation already does.
5. **Give runners an options record.** Replace the six positional arguments of `runFutureExit`, remove the process-global hook error policy, and expose `runFork` over the existing kernel support.

## Public surface and existing modules

The review’s package recommendation follows the [existing layout crosswalk](../layout0.gpt62a.md): give the interpreter the public `effect`, `cause`, `exit`, and `fiber` modules. Keep `program` at most as a migration name. Put exit observation with fibers, make the two-way `Exit` canonical, and align the `Cause` and `Exit` constructors with upstream (`Cause.empty`, `Cause.fromReasons`, `Cause.map`, `Exit.failCause`, etc.). Standard errors such as `TimeoutError` and `Done` belong in `cause`.

| Area | Alignment recommended in the review |
| --- | --- |
| Collections | Put interpreted `partition` and `forEach` on `effect`; don’t simply move the raw-future functions, which don’t compose as effects. |
| Scope and Layer | Replace the callable `cancelledReleases` side channel with composed `Cause` outcomes. Expose the relevant scope operations and give finalizers the closing `Exit`, including on [late registration and acquisition](../effect-interruption-contract0.gpt62s.md). Keep Layer recipes separate from the `Application` / `startIn` lifecycle; use `Layer.effect` with `Effect.acquireRelease` rather than making `Layer.resource` / `runScoped` the core vocabulary. |
| Schedule and Clock | Hide `limit` / `delayMs` behind a composable schedule step. Replace public `i32` millisecond inputs with durations; expose wall and monotonic time through `Clock` and put the `sleep` combinator on `effect`. |
| Queue | Model `Queue<A, E>`: graceful `end` uses `Cause.Done`; `shutdown` interrupts takers. Don’t encode both in the callable `TakeStop` error type. |

**Comparison caveat:** [conformance](../../../conformance/runner.ts) pins [Effect 4.1.4 (`82904fe2`)](https://github.com/Effect-TS/effect/tree/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect), but the local checkout used for inspection was [4.1.7 (`584c9e09`)](https://github.com/Effect-TS/effect/tree/584c9e090c744210543fae05d03ef1082a0f5489/packages/effect). Use the pin for conformance claims. The review also notes that the manifest’s `test/*_test.zena` glob won’t discover nested suites.
