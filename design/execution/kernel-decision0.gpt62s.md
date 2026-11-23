---
type: ArchitectureReview
title: Keep the Program interpreter; qualify resource ownership first
description: Review of the working continuation kernel, the alternatives, and the evidence required before any default entry change.
resource: /design/execution/kernel-decision0.gpt62s.md
status: proposed
generated: { by: "model:openai/gpt-6.2-sol#high", at: 2026-11-22 }
updated: { by: "model:openai/gpt-6.2-sol#high", at: 2026-11-23 }
sources:
  - { resource: "opencode://ses_e00331a18ffe0ztjjlNnk2RsW2", title: Reviewed the current kernel and atlas, reran the pinned baseline, and proposed a scoped next slice }
  - { resource: /design/execution/kernel0.gpt62a.md, title: Original witnesses and strongest direct-style alternative }
  - { resource: /design/execution/migration0.gpt62a.md, title: Historical sync-runner defect and staged migration gate }
  - { resource: /design/execution/program-core0.gpt62a.md, title: Constructor, outcome and recovery rules now exercised through Program }
  - { resource: /design/execution/layout0.gpt62a.md, title: Import boundaries and proposed destinations if the default changes }
  - { resource: /design/port/atlas/consistency0.gpt62s.md, title: Distinguishes tracked prerequisites from the actual mixed-cleanup and join requirements }
---

# Keep the Program interpreter; qualify resource ownership first

**Recommendation: accept `kernel0` with a narrower commitment.** Build the next interpreted lifetime slice on the existing continuation kernel. Use Zena tasks for actual waiting, cancellation and host scheduling; keep frame unwinding and the terminal `Exit` in Effna. Leave `rektide:effna` and `/effect` callable. Accepting this direction would not approve a default switch, a new scheduler, the proposed public module layout, or a second permanent public API.

## What the evidence settles

- **Representation is feasible.** The [pure tests](../../packages/effna/test/kernel-pure_test.zena) sequence heterogeneous success values and run 100,000 prebuilt and dynamically constructed binds with zero native waits. This is stack-safety evidence for program composition, not for arbitrary user recursion or a performance comparison.
- **A failure cause can cross cleanup intact.** The [private async tests](../../packages/effna/test/kernel-async_test.zena) gate native teardown and release, reject late resumes, and show `Interrupt, Die(close)` at the outer finalizer and the observer, including a throw during release construction. The [public paired cases](../../conformance/README.md#what-is-compared) cover raw combination and replay, selective recovery, and defect election on a typed body failure. Neither proves an interpreted Scope registry or every Cause operation: annotations, the upstream `Done` exemption and multiple external interruptors are not established here.
- **The sync-to-async handoff no longer loses the run.** The [descriptor tests](../../packages/effna/test/effect-run_test.zena) prove the same release frame survives suspension and that an offered value cannot free a resource still in use. The original lost-frame blocker in the migration proposal is fixed. [`runFutureExit`](../../packages/effna/src/internal/run-future.zena) also already interrupts and shield-drains when its host owner cancels; that owner still receives **native cancellation**. To read a combined terminal cause after requesting interruption, retain the live handoff and observe it from a non-cancelled task. Neither case proves that an interpreted parent drains its own child fibers.

On the `3af763c5` baseline, Zena `0.0.2-preview.1` and Node `26.6.0` passed the forced workspace tests and private kernel negative controls. All 29 differential scenarios passed as `MATCH` or `ADAPTED` against Effect `82904fe2`; the retry-budget negative control exited 1 on the expected `retry-exhaustion` mismatch. Three paired scenarios exercised `/program`; the callable scope comparisons do not qualify interpreted Scope.

## Why this direction, and what would change it

A chunked direct-style implementation can solve the depth problem; a separate live controller returning `Future<Exit>` could also preserve combined failures. Neither is ruled out by Zena. The interpreter earns its place by doing both without mandatory waits on the pure path and by giving new combinators one place to install and restore cleanup frames. It costs instruction allocation and a typed/native boundary that needs careful testing. Keeping callable effects as the *supported default for now* retains a simpler interface and tested lifetimes; using callable effects as the only implementation would accept separate cancellation diagnostics or require proving a different unwinder. Reopen the kernel choice if a direct-style prototype passes the same dynamic-depth, in-program mixed-cause and ownership gates with fewer mechanisms, or if measured cost on a real consumer outweighs those guarantees.

## What the next slice must prove

1. **One terminal outcome, not two cleanup policies.** Reuse the existing `combine`, defect election and saved-exit replay. Treat raw mixed reasons, finalizer election and active interruption as separate rules. Pair both cancellation cuts (parked body; typed body already failed and release is parked) and both kinds of release fault (construction throw; returned defect). A gate must hold publication until release settles. Compare order and preserved payloads; name any differences in interruptor identity. Scope consumes this outcome behavior and owns registration and LIFO close, not another unwinder. Native `ScopeCleanupError` plus a sink remains an adaptation, not a pass for this gate.
2. **Explicit ownership.** Prove the public host-owner cancellation path separately from cancelled observation. For structured children, register ownership before user work starts and show a parent cannot publish while its child's release is gated. Keep synchronous handoff live and single-run. A native future factory must cover the operation through teardown; a general callback unsubscribe API, scheduler priorities, and generalized service keys are not required for the first file path.
3. **A packaged file caller.** In an isolated one-file [NDJSON candidate](../../integration/ndjson/check.zena), build acquire/use/release with imported interpreted operations and keep native adapters at the file operation boundary, not around a callable scope. Preserve line diagnostics and the last-read-before-close order. Gate an interrupted read and inject a fault after the actual close: the independent observer must get `Interrupt, Die(close)` after exactly one close, without a sink. Run from the [staged source archive](../../integration/package/README.md), pair underlying cleanup behavior with the pin, and separately trace the real descriptor. This qualifies a candidate, not downstream adoption or cutover of the existing bounded CLI.

Use the [roadmap](../../ROADMAP.md#fronts-worth-pursuing) for the wider fronts and work order. The [historical scheduling example](../port/atlas/dependencies/scheduled.md#a-ready-row-still-needs-semantic-review) showed mixed cleanup as ready before its Cause prerequisites. Live Beads now shows `effna-scope-cleanup-mixed-exit` closed on the callable adaptation, explicitly without Cause parity. Preserve that close; qualify ordered combine and defect election under `effna-outcome` before claiming interpreted mixed cleanup under `effna-scope-on-exit`. Require saved-exit replay for join, not for passive observation. The one-file proof needs the owned root and sequential scope; structured children come after the drain and observation contracts.
