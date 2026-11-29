---
type: Review
title: External stop is a request, not an ownership boundary
description: Independent review of the interpreted stop capability, startup cut, adapter ownership, and retirement on Zena preview.1.
resource: /design/execution/reviews/external-stop0.gpt62s.md
status: draft
generated: { by: "model:openai/gpt-6.2-sol#high", at: 2026-11-24 }
sources:
  - resource: "opencode://ses_df514a38bffeZ31wY2F2Dhb6y4"
    title: Independently reviewed the common guide and ran separate-package, cancellation-boundary, and differential probes
  - resource: https://github.com/rektide/effna/blob/3339b254f44cd9b517180cc79ee1cbd0c1fa7285/doc/program.md#stop-work-and-read-its-exit
    title: Common guide at the commissioned revision
  - resource: https://github.com/rektide/effna/tree/61f417e57c49349cdf0c02ddd46e5a8658c14317/packages/effna/src
    title: Implementation pin for the public facade, stop registry, interpreter and native runner
  - resource: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L5778-L5802
    title: Effect 4.1.4 starts, checks exit, then installs or delivers external abort
  - resource: https://github.com/elematic/zena/blob/7e040feb3c2d78aa2479640be43fb4dfecd51946/packages/stdlib/zena/async.zena
    title: Zena preview.1 scope and TaskGroup lifetime
  - resource: file:///home/rektide/src/codemax/design/discovery/ownership0.gpt6a.md
    title: CODEMAX separates captured context, invocation admission, abort and teardown
---

# External stop is a request, not an ownership boundary

**Keep `StopController` / `StopSignal` and the post-start attachment. The topology is ready to diagram; the guide's native-owner promise needs one correction before publication.** A second caller and a foreign stop adapter both work without private imports. I found no defect in direct stop delivery, retirement, or the direct runner's exit. I did reproduce an early teardown boundary in a natural adapter, and found an independent preview.1 retention problem relevant to longer runs. Neither calls for a bigger signal API.

## P1 — Name the future that actually drains

[The guide](https://github.com/rektide/effna/blob/dfb278eaeec9f149835fa63c8170b07f8807f9f3/doc/program.md#own-the-run-or-just-observe-it) says cancelling the task that starts `runFutureExit` drains the run before propagating native cancellation. That is true of the **future returned by `runFutureExit`**. It is not true of an arbitrary enclosing async function that starts and awaits it, or a `TaskGroup` that tracks only the enclosing function's future. Both async frames bind to the native scope and can unwind independently. The runner catches native cancellation, requests interpreter interruption and re-awaits the *same* fiber under a shield; it cannot shield a caller's await or delay the caller's `finally`. See [the wrapper](https://github.com/rektide/effna/blob/61f417e57c49349cdf0c02ddd46e5a8658c14317/packages/effna/src/internal/run-future.zena#L8-L19) and [Zena's member settlement](https://github.com/elematic/zena/blob/7e040feb3c2d78aa2479640be43fb4dfecd51946/packages/stdlib/zena/async.zena#L302-L362).

**Reproduced on preview.1, using only `/program`:** give a Program a parked body and a release gated by a `Completer`. Start `group.spawn(() => adapter(p, controller))`, where the async adapter does `let running = runFutureExit(p, null, 256, controller.signal); try { return await running; } finally { /* record teardown */ }`. Cancel the group and drain microtasks while the release gate stays closed:

```text
held:body;outer-finally;release;:outer=true:runner=false:join=true
released:body;outer-finally;release;released;:runner=true
```

The booleans are `isCompleted`. An adapter could close a lease in `finally` before Program release uses it. `group.spawn(() => runFutureExit(...))` instead tracks the runner's actual future, as the existing owner-cancellation test does. If the adapter needs its own teardown, explicitly drain `running` under a shield in its `cancel` clause before its resource-dependent `finally`. I tested the preview.1 one-pass-loop spelling from the runner: with the gate held, all three futures were pending; after opening it, `released` preceded `outer-finally`. Native cancellation still does not yield an `Exit` from that runner future, even to a surviving observer. A live runner using external stop is the way to request and read one.

Treat this as a contract/documentation bug, not a missing `StopSignal` method. Diagram the actual native member and its future, and state which boundary is joined. Do not draw “TaskGroup joined” as proof of kernel drain unless the member is the runner itself or the adapter joins it explicitly. The public live-owner example is fine; add the native-cancel contrast where the guide explains ownership.

## What is sealed, and what the first slice means

| Relation | Capability and lifetime |
| --- | --- |
| Host → controller → signal | Controller alone can request sticky stop. Pass the signal to a helper without delegating stop. The helper can read `stopped`, but cannot subscribe, mint, or mutate the signal through package imports. Dropping the controller does not stop or drain anything. |
| Signal → attached run | Only the kernel installs a removable callback, one per live run. Full stop is fan-out, not a scope or a list of exits. A signalled run does not acquire the authority to stop its peers. No registration exists for an inline terminal run. |
| Native scope → runner future → run | Cancel checkpoints in the actual runner request interruption and keep *that future* pending until drain; it then settles natively cancelled. The detached stepping task is not directly cancelled by the host scope. With a live runner, external stop instead produces the drained `Exit`. |
| Observer → runner future | Awaiting conveys observation, not stop. An independent cancelled await can leave the run alone. `runSyncAttempt` is a different entry: `AsyncHandoff.fiber` couples explicit per-run interrupt and exit observation; it does not inherit this external-stop input. |
| Run → current native operation | Interrupt seals its park ticket, cancels the owned native group and drains the returned work; masked Program release is separate and must finish before settlement. No preemption of synchronous callbacks, no forced timeout, no claim on detached work. |

The [export map and facade](https://github.com/rektide/effna/blob/61f417e57c49349cdf0c02ddd46e5a8658c14317/packages/effna/src/program.zena) plus [symbol-keyed internals](https://github.com/rektide/effna/blob/61f417e57c49349cdf0c02ddd46e5a8658c14317/packages/effna/src/internal/stop.zena#L1-L72) are a real package/type boundary, not a sandbox claim. In a separate path-dependent package I could pass a typed `StopSignal` through a second caller. The compiler rejected an internal package subpath, a relative path into the dependency's source, `new StopSignal()`, assignment to `stopped`, and a locally declared symbol spelled `requestStop`.

Use **“first drive boundary: terminal, parked, or budget yield”** in diagrams. “After the first budgeted slice” does not mean after exactly `budget` user operations or after the scheduled continuation runs. [Effna drives synchronously and attaches after the ramp returns](https://github.com/rektide/effna/blob/61f417e57c49349cdf0c02ddd46e5a8658c14317/packages/effna/src/internal/kernel.zena#L463-L544). A parked native factory can already have started; a small budget may only install a frame; even a finished callback is not a terminal run until unwind records `done`. A stop during that ramp is sticky, not delivered retroactively to completed work. Effect's pinned order is likewise `evaluate → if _exit return → check aborted or listen once → remove at exit`, not a promise of the same number of operations, scheduler turns or interrupt metadata. A pre-stopped signal is therefore **not** an admission veto; hosts needing zero work after close must check admission separately, before calling the runner. An already-cancelled native owner is vetoed by the runner's entry checkpoint; I verified that with a pre-cancelled native scope and the same pre-stopped signal that allowed the inline Program under a live owner.

## Retirement, second adapter, and when to generalize

The [identity registration](https://github.com/rektide/effna/blob/61f417e57c49349cdf0c02ddd46e5a8658c14317/packages/effna/src/internal/stop.zena#L28-L64) is removed at `Run.done`, not when an observer awaits. On external stop, the signal unlinks each callback before delivery, so the signal stops retaining runs even when their cleanup stays gated. Native owner cancellation alone keeps the link through cleanup until `Run.done`; if external stop arrives meanwhile, it unlinks and its duplicate request is harmless. Registration lifetime and cleanup lifetime are not the same. The private list's LIFO order is not a public guarantee. Its callbacks only request interpreter interruption and schedule native cancellation; do not widen this to arbitrary user callbacks. A throwing listener would leave a stopped signal with an undelivered tail in the present implementation.

I tested a separate-package adapter with a synthetic, one-listener host stop source: install the host bridge before invoking `runFutureExit`, replay the source's already-stopped state during registration, and give the runner only the Effna signal. The foreign source stopped only its own run, not a second caller using a different controller. While the shared release gate was held both observed futures stayed pending; both eventually reported ordered `Interrupt, Die` with the identical release `Error`. The bridge retired on exit; pre-stopped source plus inline Program still succeeded. For a shared host invocation use one bridge at the invocation owner (or individually removable registrations), and keep a separate owned collection to await if the host needs group drain. Do not substitute an uncancellable watcher on a foreign “stop someday” future for a removable bridge. The abstraction that pays now is a documented adapter recipe and the gated ownership regression, not an extensible signal protocol.

**P2, before long-lived native-leaf use:** signal retirement does not bound all native retention. [`Park` makes a child `TaskGroup` per native leaf](https://github.com/rektide/effna/blob/61f417e57c49349cdf0c02ddd46e5a8658c14317/packages/effna/src/internal/kernel.zena#L245-L285) under the detached driver. On preview.1, [the parent's `#children` only grows and a successful child's registered `#tasks` are not removed at settlement](https://github.com/elematic/zena/blob/7e040feb3c2d78aa2479640be43fb4dfecd51946/packages/stdlib/zena/async.zena#L127-L199). A reachable long-running driver therefore retains child-scope/frame records proportional to completed leaves, despite at most one active Park. This is a source-established retention path, not a heap measurement or a leak through a retired `StopSignal`. Bound it in a long-running native-loop test before promising current-park-only retention; evaluate detached per-Park scopes or upstream scope retirement only with the same cancel-and-drain checks.

CODEMAX provides the useful counterexample: its [invocation shape](file:///home/rektide/src/codemax/design/engines/contract0.gpt6a.md#minimal-proposed-interface) has separate `signal` and `onDispose`; its [ownership proposal](file:///home/rektide/src/codemax/design/discovery/ownership0.gpt6a.md#effect-to-promise-is-a-context-and-lifetime-conversion) (local `51ebe1fb`) keeps captured context, admission, and scope-owned drain separate. Borrow that distinction, not a merged Effna execution object now. `Program` and `env` describe work and what it can access; the signal is an external input; admission and teardown belong to the owner; awaiting is independent. A signal group is not a managed invocation or future-interest counter.

**Reopen on behavior, not arity.** Keep the optional fourth argument while there is one policy beyond `budget`. If another real runner needs the same input, share the private start/attach/retire path and specify its own initial cut (in particular `runSyncAttempt` drives without a budget until first real wait or terminal); consider one options value when there are multiple independently chosen policies, not a second spelling today. Reopen for admission-before-start, transferable per-run ownership/observation, or a foreign source that cannot provide level plus detachable registration with explicit teardown. Require public-package tests for no work under pre-cancelled owner vs post-ramp external stop, parked completion vs terminal completion, stop during masked release with exact defects, and both directions of listener retirement with a shared source. For a new owner/adapter, require the gated two-future test above: no dependent teardown or owner join before release; observers do not acquire authority; all acquired external registrations retire. Keep package-boundary negative controls if the public capability set grows.

## Verification

I used an isolated export of `3339b254` (the implementation paths are unchanged from `61f417e5`), Node `26.6.0`, Zena `0.0.2-preview.1` and Effect source `82904fe2`. The external-stop unit file passed 9/9; the differential runner passed all 33 (`MATCH` or documented `ADAPTED`), with all four stop traces `MATCH`. Separate-package positive probes and the expected compile failures above were scratch runs, not changes to the candidate or its tests.
