---
type: ArchitectureInventory
title: "Fiber interpreter and scheduler"
description: "An instruction is passive until FiberImpl evaluates it. A running fiber owns continuations, context, pending interruption, yielded work, child supervision and a single terminal Exit. Scheduling selects the next slice; a Scope owns resource releases."
resource: /design/port/atlas/strata/fiber.md
status: draft
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e08bcc178ffedVnH9dAJj9hwEj", title: Pinned source audit and Beads decomposition }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md", title: Upstream guide at the audited revision }
---

# Fiber interpreter and scheduler

`effna-fiber` · [Atlas](../README.md)

An instruction is passive until FiberImpl evaluates it. A running fiber owns continuations, context, pending interruption, yielded work, child supervision and a single terminal Exit. Scheduling selects the next slice; a Scope owns resource releases.

**Open Zena question:** Which native Task transitions are observable enough to enforce the upstream handoff and cancellation cuts?

## effna-fiber-evaluate

**Interpret an instruction to its next instruction, suspension or terminal Exit.**

4.1.4 operation boundary: [Effect](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts), [internal/core](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/core.ts), [internal/effect](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L675).

Upstream witness: [Scheduler.test.ts — automatic dispatch failures terminate the fiber with a defect](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Scheduler.test.ts#L107).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Throw from a synchronous instruction inside a cause handler; the handler must see Die and the caller's current fiber must be restored after nested evaluation.

## effna-fiber-continuations

**Unwind success, failure and unconditional continuation frames without host recursion.**

4.1.4 operation boundary: [Effect](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts), [internal/effect](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L738).

Upstream witness: [Effect.test.ts — skipped handlers drop failures and keep defects when interrupted](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Effect.test.ts#L2549).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Run 100000 binds with an inner fail; skip success-only frames, execute each intervening ensuring once, and continue at the outer recovery frame without overflowing.

## effna-fiber-dispatch

**Budget execution and dispatch resumed work by priority.**

4.1.4 operation boundary: [Scheduler](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Scheduler.ts), [internal/effect](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L693).

Upstream witness: [Scheduler.test.ts — inlined map steps count against MaxOpsBeforeYield](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Scheduler.test.ts#L158).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Queue tasks of equal and different priorities; preserve FIFO ties. Long chains of inlined maps must yield and then execute saved work even under a minimal budget.

## effna-fiber-async

**Suspend for callback or promise completion with single-winner resumption.**

4.1.4 operation boundary: [Effect](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts), [internal/effect](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L1208).

Upstream witness: [Effect.test.ts — callback cannot resume on interrupt](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Effect.test.ts#L2757).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Exercise synchronous double resume, delayed resume, and interrupt then late resume. Only one continuation runs; on interrupt abort and await the registered cleanup exactly once.

## effna-fiber-mask

**Remember interruption while masked and restore the previous interruptibility.**

4.1.4 operation boundary: [Effect](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts), [internal/effect](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4729).

Upstream witness: [Effect.test.ts — delivers a pending interrupt when restore re-enables interruptibility](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Effect.test.ts#L2848).

Effna: Partial/adapted. Acquisition and release use native shielding; not arbitrary nested interruptibility restoration. Evidence: [test/scope_test.zena](https://github.com/rektide/effna/blob/9db1d51a7e7be75519a1dbfa5af8950fd2392584/test/scope_test.zena).

**Acceptance:** Interrupt a suspended masked section; it can finish masked work, but restore into an interruptible wait must deliver the pending interruption. A nested mask must restore the outer mask.

## effna-fiber-observe

**Publish terminal Exit to poll, await, join and interrupt waiters.**

4.1.4 operation boundary: [Fiber](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Fiber.ts), [internal/effect](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts).

Upstream witness: [Fiber.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Fiber.test.ts).

Effna: Partial/adapted. One observer can cancel without destroying another's wait; evidence is for scope-owned workers. Evidence: [test/exit_test.zena](https://github.com/rektide/effna/blob/9db1d51a7e7be75519a1dbfa5af8950fd2392584/test/exit_test.zena).

**Acceptance:** Cancel one observer while another waits. Finish with failure: poll and await return the same failed exit, join replays failure, and a late observer cannot miss completion.

## effna-fiber-supervise

**Attach children to their actual parent or external scope at fork.**

4.1.4 operation boundary: [Fiber](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Fiber.ts), [Effect](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts), [internal/effect](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts).

Upstream witness: [Effect.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Effect.test.ts).

Effna: Partial/adapted. Scope-owned fork startup and closed-scope cuts; not a general fiber parent/daemon hierarchy. Evidence: [test/fork_test.zena](https://github.com/rektide/effna/blob/9db1d51a7e7be75519a1dbfa5af8950fd2392584/test/fork_test.zena).

**Acceptance:** Interrupt the forker during immediate child startup. A scoped child is still registered; closing its scope waits for cleanup. Contrast a detached child and a parent-owned child.

## effna-fiber-registry

**Own replaceable, keyed or grouped live fibers.**

4.1.4 operation boundary: [FiberHandle](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/FiberHandle.ts), [FiberSet](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/FiberSet.ts), [FiberMap](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/FiberMap.ts).

Upstream witness: [FiberHandle.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/FiberHandle.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Replace a running handle and finish its old fiber late; old completion cannot clear the replacement. Closing the owner drains remaining workers.

## effna-fiber-run

**Bridge sync, promise, callback and fork execution at the runtime boundary.**

4.1.4 operation boundary: [Effect](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts), [internal/effect](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts).

Upstream witness: [Scheduler.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Scheduler.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** A sync exit runner flushes immediately runnable work but cannot fabricate a synchronous result for a suspended timer; async execution observes the actual completion.

## effna-fiber-context

**Install fiber-local context and restore it on every exit.**

4.1.4 operation boundary: [Context](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Context.ts), [Fiber](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Fiber.ts), [Effect](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts), [internal/effect](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L526).

Upstream witness: [Effect.test.ts — provideService restores the original context if interrupted before its body](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Effect.test.ts#L196).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Interrupt immediately after installing an override but before the body starts. An outer finalizer must see the prior service and a sibling must not observe the override.
