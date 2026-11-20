---
type: ImplementationNote
title: The private Effna kernel on Zena preview.1
description: Records the executable node and frame representation, ownership boundary, and evidence for review before any public cutover.
resource: /design/execution/slice/kernel-builder0.gpt62s.md
status: exploratory
generated: { by: "model:openai/gpt-6.2-sol#high", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e084447bbffeZMOFcT19UmsYvu", title: Implemented the private slice, moved it into the core package, and ran its positive and negative checks }
  - { resource: /design/execution/kernel0.gpt62a.md, title: The design and first implementation milestone }
  - { resource: /design/execution/witness/reference.ts, title: Pinned Effect depth and finalization witnesses }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4271-L4304", title: Effect 4.1.4 masks, catches callback construction, and combines finalizer failure }
  - { resource: "https://github.com/elematic/zena/blob/7e040feb3c2d78aa2479640be43fb4dfecd51946/packages/stdlib/zena/async.zena", title: Official preview.1 task-group start, cancellation checkpoints and join }
---

# Private kernel: builder’s note

[The executable slice](../../../packages/effna/src/internal/kernel.zena) works on the official Zena 0.0.2-preview.1 release. It now lives inside the core package but outside its export map; no public operation routes through it. It answers the [first milestone](../kernel0.gpt62a.md#course-from-kernel-to-libraries), not the broader runtime design. The [original standalone slice](https://github.com/rektide/effna/tree/88643c1ef8f5b34cba36183815cbfb7340674183/design/execution/slice) is pinned separately from the active package tests.

## Representation and the casts

- `Effect<A,E,R>` is a final nominal shell around a private `Node`; module-only symbols are required to construct or unwrap the shell. Subclasses of `Node` carry `Succeed`, `FailCause`, `Sync`, `Suspend`, `Bind`, `Fold`, `OnExit`, or `Native` payloads. A `Run` owns the current node, one `GrowableArray<Frame>`, boxed environment, park ticket, mask depth, interrupt flags and terminal outcome. `Bind`, `Fold` and `OnExit` serve as their own frames; `RestoreExit` is a run-local frame containing the original outcome and mask depth. The node graph is reusable, not a stack or a running task.
- The stack never casts a frame to a generic frame type. Constructors capture **typed** closures behind monomorphic entry points. `Box<T>` gives even `i32` a reference representation; the only downcast is `as Box<T>` in `unpack<T>`. Its safety follows from the producers and consumers, not from the erased `anyref` type. A `Bind`/`Fold` success arm decodes exactly its source's `A`, then installs the returned `B` program for the next frame. `OnExit` decodes its own source's `A` and restores that value on successful release, never the cleanup's `null`. A failure skips a success arm without decoding it. Terminal success is decoded as the root `A`. Environment boxes are produced by the runner and read only as its `R`. Typed failures carry `Box<E>`; every constructor and frame keeps the same `E,R`, and `Cause<E>` exposes reasons without exposing its mutable backing array. The type-negative control rejects assigning a shell with a different `A`, `E`, or `R`.
- The [pure tests](../../../packages/effna/test/kernel-pure_test.zena) have `i32 → String → boolean` frames on the same stack and reuse the graph with two instances of a concrete `Service`. A typed fold sees `missing` but not a thrown `Error`. Both the 100,000 left-associated binds and the 100,000 binds built as `Suspend` nodes execute with zero `Native` entries and no async driver. A user thunk must itself return; the kernel does not make arbitrary user recursion stack-safe.

## States, ownership and unwind

| State | Transition |
| --- | --- |
| Evaluating | Push a frame and enter its source, or call one thunk to get a value/next instruction. A `Succeed`/`FailCause` node means the same register is now unwinding. |
| Unwinding | Pop one frame; select an arm, skip it, or install `RestoreExit` **before** calling release construction. Increment the mask before the call. Throws and returned defects then take the same combining path. Successful cleanup restores the body; failed cleanup replaces success or appends to failure, body reasons first. Restore the mask before taking the next frame. |
| Runnable after budget | The async driver yields one real pending microtask at the configured step limit, then checks pending interruption and continues with the same node/stack. A peer runs before the `budget=8` witness finishes. No scheduler or async ramp is in the sync loop. |
| Parked (including draining) | Install a fresh ticket before spawning one member in its own `TaskGroup`. Introduce only one native leaf at a time. The member invokes the native factory **inside** the group, shield-awaits the actual returned work, and seals the ticket at settlement. `resume` reserves an outcome once; it does not drive the stack or publish. The sole driver awaits the group join, then removes the ticket and installs the outcome. |
| Done | Empty frame stack plus an outcome. The detached controller's `Future<void>` settles afterward. `awaitExit` only awaits that receipt and decodes the fixed outcome; it has no authority to stop the worker. |

The [async test](../../../packages/effna/test/kernel-async_test.zena) cancels one observer while the worker is parked. The worker stays parked and a separate observer remains pending. A worker interrupt seals the unmasked ticket **before** native cancellation. A held native teardown proves the driver cannot start release until that group drains. Late body resumes fail before drain, while cleanup waits on its own ticket, and after completion. After drain the next node is `Interrupt`; the success frame is skipped; inner `onExit` saves `Interrupt` and runs once under the mask. During the held release, neither outer `onExit` nor the observer runs. The trace after opening the gate is:

```text
body:drained; release:defect; outer:Interrupt,Die(close); observer:Interrupt,Die(close)
body:drained; release:throw; outer:Interrupt,Die(close); observer:Interrupt,Die(close)
```

The second branch throws while *constructing* release; it has no cleanup future to gate. Both inspect reason order and the original `Error` identity, with no side sink. A separate success-body case issues the **first** interrupt during release (not a redundant second request) and proves that it remains pending until mask restoration. The one-pass `for … shielded` is the same preview parser workaround used [in public scope code](../../../packages/effna/src/scope.zena) when `shielded` appears inside `try`.

## Reproduce

From Effna's root, with the [pinned dependencies](../../../conformance/README.md#one-time-setup) (Node 26.6.0 used here):

```sh
export ZENA=conformance/.deps/zena/zena EFFECT_CHECKOUT=conformance/.deps/effect
"$ZENA" --version
"$ZENA" test --single packages/effna/test/kernel-pure_test.zena
"$ZENA" test --single packages/effna/test/kernel-async_test.zena
node packages/effna/typetest/kernel-negative.ts
node design/execution/witness/reference.ts "$EFFECT_CHECKOUT"
"$ZENA" run design/execution/witness/interrupt.zena
"$ZENA" test --force
node conformance/run.ts
```

The [negative controls](../../../packages/effna/typetest/kernel-negative.ts) require exact type mismatches, then mutate only a scratch copy to drop `RestoreExit` when release construction throws. The returned-`Die` control must still pass; both the outer handler and observer must reject the thrown variant. The three existing differential traces (`typed-short-circuit`, `retry-exhaustion`, `scope-close`) still match via today's public implementation. Only the typed short-circuit shape is rechecked in the slice; no retry or scope migration was attempted.

## Stop for review

Review the box/closure allocation cost and the native adapter contract before promoting. `fromNative` is a lazy registration factory; its future must cover *actual* work and teardown, and normal settlement without a resume is a defect. `runSyncExit` refuses the explicitly async instruction before starting it, even if that factory could have resumed inline. It is **not safe for resource-owning programs that reach that boundary**: the [open/close witness](../migration0.gpt62a.md#a-blocker-found-in-review-the-sync-runner-loses-ownership) shows that it discards installed release frames. Runner behavior was not changed by the move. The slice has explicit detached-fiber ownership, not a host-caller cancel-and-drain wrapper. It does not establish general Context, supervision, heterogeneous `E/R`, allocation/throughput, or full Effect Cause parity: it concatenates reasons, has no interrupt IDs or reason deduplication, and `Fold` only recovers a lone `Fail` rather than implementing Effect's full defect-election rules.
