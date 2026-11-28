---
type: ArchitectureGuide
title: How Effna stops and observes work
description: The two execution paths in the shipped package, the lifetime of a stop registration, and what a caller can observe after release.
resource: /doc/architecture/README.md
status: current implementation
generated: { by: "model:openai/gpt-6.2-astra#xhigh", at: 2026-11-23 }
sources:
  - { resource: "opencode://ses_df55df372ffe0n4y1lkV3vMbc2", title: Mapped both package entry points and the terminal stop transition to their implementation and tests }
  - { resource: /design/execution/reviews/README.md, title: Joined design review of stop authority, adapter drain and the live native-offer window }
  - { resource: /packages/effna/src/scope.zena, title: Callable acquisition, child registration, release and cancellation diagnostics }
  - { resource: /packages/effna/src/internal/kernel.zena, title: Interpreted budgeted start, stop attachment, masking and terminal publication }
  - { resource: /packages/effna/src/internal/stop.zena, title: Signal capabilities and one-shot registrations }
  - { resource: /packages/effna/src/internal/run-future.zena, title: Host owner checkpoint and shielded drain }
  - { resource: /conformance/README.md, title: Cross-runtime behavior and intentional adaptations on the supported pins }
---

# How Effna stops and observes work

Closing a progress display should let a file check continue. Stopping the check should let it finish its last read and close the file. Those are different operations even if the same UI initiates both. In Effna, **waiting** gives a task access to a result; **ownership** determines who has to drain the work; **stop authority** determines who can request interruption. A request can return while cleanup is still using the resource.

## Which implementation is running?

```mermaid
flowchart TB
    subgraph callable["Callable: default package entry"]
      direction TB
      invoke["Call effect(env)"] --> worker["Native Future of Result"]
      worker -->|"already started"| project["/exit: Success, Failure, Defect or Interrupted"]
    end
    subgraph interpreted["Interpreted: /program"]
      direction TB
      build["Build a reusable Program"] -->|"runFutureExit"| driver["One Run and continuation stack"]
      driver -->|"unwind through onExit"| outcome["Success or Failure with a Cause"]
      driver -->|"native leaf"| park["One owned wait for this operation"]
      park -->|"settled"| driver
    end
```

**Callable.** In [`/effect`](../../packages/effna/src/effect.zena) a combinator starts its operand in a native task scope. For example, `flatMap` waits for the active operand's actual future before unwinding. Callable [`scoped`](../../packages/effna/src/scope.zena) also waits for its body, then drains registered releases in reverse order. [`/exit`](../exit.md) observes the worker from another task. A typed body failure plus a release defect can surface as `ScopeCleanupError`; on native body interruption a run-local sink retains cleanup faults. See the [two cancellation cuts on a real descriptor](../consumer/ndjson.md) for why the timing matters.

**Interpreted.** In [`/program`](../program.md) construction runs no user work. The driver owns one instruction, a stack of continuations and, at a real native wait, a park ticket. A finalizer sees the body exit *inside* that run; the driver combines its result before publishing. An interrupted body followed by defective release can yield `Failure([Interrupt, Die(close)])`. A live caller of `runFutureExit` reads that exit as data. On host cancellation the **actual runner future** stays pending through the drain, then settles natively cancelled. An enclosing async adapter can already have left its await; see [which future to register or shield](../program.md#own-the-run-or-just-observe-it).

## Callable scope: one interrupted body and a failed release

```mermaid
sequenceDiagram
    participant owner as Native task group
    participant body as Scoped body
    participant scope as Callable scope
    participant observer as Independent observer
    scope->>scope: Register release after successful acquisition
    body->>body: Use resource and park
    owner->>body: Cancel owning group
    body-->>scope: Actual body future finishes unwinding
    scope->>scope: Close under shield and drain releases in LIFO order
    scope->>scope: Record release fault in this run's sink
    scope-->>observer: Worker settles natively cancelled
    observer->>observer: Read Interrupted and inspect sink for release fault
```

This is the **body interrupted before release** case. If the body already returned a typed failure when cancellation arrives during release, the caller can instead get `Defect(ScopeCleanupError)` preserving the typed body result and release error. Both paths wait for the release; the [paired scope cases](../../conformance/README.md#what-is-compared) distinguish which diagnostic reaches the observer.

## External stop: start, attach, finish

The check of the host owner and the check of the external signal sit on opposite sides of the first slice. If that slice finishes the run, the runner skips both signal and start hook. Otherwise it handles the signal first and then calls the optional [`onFiberStart`](../program.md#keep-a-handle-to-one-check) once with the same fiber it will await. With a pre-stopped signal, interruption has already been requested when the hook gets the handle.

```mermaid
flowchart TD
    ownerCheck["runFutureExit: check native owner"] -->|"already cancelled"| refused["Native cancellation; no Run"]
    ownerCheck -->|"live"| slice["Start one Run and drive the first budgeted slice"]
    slice -->|"terminal"| inline["Keep the exit; no stop registration"]
    slice -->|"parked or budget yielded"| attach{"External signal?"}
    attach -->|"absent"| advance["Same driver continues without a registration"]
    attach -->|"already stopped"| request["Request interrupt on this Run"]
    attach -->|"live"| registered["Attach this Run's one-shot registration"]
    registered -->|"stop first: unlink and deliver"| request
    registered -->|"Run finishes first"| retire["At terminal commit, unlink this registration"]
```

The [controller](../../packages/effna/src/internal/stop.zena) holds stop authority; runners receive a read-only signal. Several independent runs can subscribe. Finishing one removes only that run's registration; stopping the controller consumes the remaining registrations and requests interruption. Notification order among peers is not a scheduling guarantee. A small budget can yield before the first user callback. An `onExit` frame masks cleanup; a request there can remain pending until the previous interruptibility is restored. A slow native operation can delay publication for as long as its teardown takes.

The diagram ends at **delivery or retirement of the registration**. There can be zero registrations while every affected run is still releasing resources. Only kernel request callbacks subscribe. `runSyncAttempt` instead attempts inline execution and hands the caller the same live fiber on real suspension; that is a distinct ownership transfer. The public comparison is [Effect 4.1.4's `runForkWith`](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L5778-L5803); it establishes startup order, not identical callback scheduling.

```mermaid
flowchart TD
    signalStop["External stop"] --> latch["Run remembers one interrupt request"]
    nativeCancel["Runner enters its native cancel clause"] --> latch
    handle["Handoff holder requests fiber interrupt"] --> latch
    latch --> delivery["Deliver at an interruptible boundary"]
    delivery --> unwind["Drain active native work and unwind installed finalizers"]
    unwind --> terminal["Commit terminal outcome and retire any remaining link"]
    terminal --> fiberRead["Live fiber observer reads Exit"]
    terminal --> liveRunner["Live runner future returns Exit"]
    terminal --> cancelledRunner["Native-cancelled runner future propagates cancellation"]
```

These are alternative channels of observation. The last box refers only to the runner's future. An adapter that registers its own future with a `TaskGroup` must join the actual runner before releasing anything the program still needs. Likewise a parked operation offering its answer does not commit the terminal outcome; an intervening request can still win.

For the work between the request and the exit, follow the [native park and real file diagrams](native-park.md). A native callback can offer its answer before the operation has finished using the file. The driver waits for native settlement before it starts release.

## Where to check a change

| If changing… | Preserve this observation |
|---|---|
| Signal attachment, broadcast or retirement | [External-stop tests](../../packages/effna/test/external-stop_test.zena): with several pending runs, `stop()` reaches the ones still live; the first completed run stays successful. Native owner cancellation retains a live registration through held cleanup and removes it on terminal completion. |
| The owning runner or an adapter | [Runner tests](../../packages/effna/test/run-future_test.zena): a pre-cancelled host owner starts zero instructions. [Adapter tests](../../packages/effna/test/program-adapter_test.zena): compare runner, enclosing frame and group join with release held. |
| Passive observation and finalizers | [Kernel async tests](../../packages/effna/test/kernel-async_test.zena): cancelling one waiter leaves the worker live; an independent observer sees the ordered interruption and cleanup defect only after release. |
| The public import | [Paired suite](../../conformance/README.md#what-is-compared): `stop-pre-inline`, `stop-pre-parked`, `stop-live-parked`, `stop-completion-first` use the package against pinned Effect. In the last case, one run succeeds before stop and two still-parked peers receive `Interrupt`. |

The [joined design review](../../design/execution/reviews/README.md) records which behaviors to generalize and what would justify a new interface. The [completion-group study](../../design/execution/group-boundaries0.gpt62s.md) compares CODEMAX's retained results with scope-owned obligations. A signal does not keep a list of results or decide when downstream work can proceed.

For the port target, read [Effect's interruption contract at the pin](../../design/execution/effect-interruption-contract0.gpt62s.md). In particular, distinguish Effect waiting for a registered finalizer from a foreign operation merely receiving an abort signal. The diagrams above describe Effna's current implementations.
