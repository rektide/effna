---
type: Architecture
title: Native waits in the Program interpreter
description: How a private Park ticket separates a result offer from draining native work and publishing a terminal exit.
resource: /doc/architecture/native-park.md
status: exploratory
generated: { by: "model:openai/gpt-6.2-sol#high", at: 2026-11-24 }
updated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-30 }
sources:
  - { resource: "opencode://ses_dd5fbadfeffe4wdIC6RZwr3hd6", title: Replaced raw native environments with service lookup before entering the native leaf }
  - resource: "opencode://ses_df514a376ffeMSF0qz91c9fps0"
    title: Traced the current Program native path against the kernel, Zena runtime, and gated test witnesses
  - resource: /packages/effna/src/internal/kernel.zena
    title: The interpreter's Park, native member, unwind frames, and fiber
  - resource: /packages/effna/test/effect-run_test.zena
    title: Real descriptor fixture for inline, delayed, and interrupted handoff
  - resource: https://github.com/elematic/zena/blob/7e040feb3c2d78aa2479640be43fb4dfecd51946/packages/stdlib/zena/async.zena#L344-L409
    title: Zena preview.1 starts the member under the group scope and joins settled members
  - resource: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts
    title: Reference callback and OnExit primitives at the Effect 4.1.4 source pin
---

# Native waits in the Program interpreter

**An accepted `resume` stores an answer; it does not settle the operation, run its continuation, or publish an exit.** This is the public [`Effect`](../effect.md) execution path. Effna source and witnesses below are at `a3a63b36b6ea41c6cee7cadb2cbdde2838ae3c7e`; runtime behavior is pinned to [Zena `0.0.2-preview.1`](https://github.com/elematic/zena/releases/tag/v0.0.2-preview.1). External stop signal timing and fan-out are outside this account.

## Offer, settlement, and drain

Public [`fromFutureResult`](../../packages/effna/src/internal/future-result.zena) adapts a lazy `() => Future<Result<A,E>>` factory. A caller needing a [service](../context.md) reads it first and captures the value in the factory. Private `fromNative` lowers the factory through `fromCallback` to a `Native` instruction. The detached driver creates a fresh `Park` for **each evaluation of the leaf**, installs it in the `Run`, then spawns one member in the ticket's child `TaskGroup`. Registration, including the call to `op()`, starts **inside that member's scope**, not in the host caller or under a shield. Only the waits on already-started work are shielded: the operation can receive cancellation, but neither the forwarding waiter nor the member mistakes cancellation of its own await for completion of the work. See the [kernel](../../packages/effna/src/internal/kernel.zena) and pinned [Zena `TaskGroup.spawn` and `join`](https://github.com/elematic/zena/blob/7e040feb3c2d78aa2479640be43fb4dfecd51946/packages/stdlib/zena/async.zena#L344-L409).

```mermaid
flowchart TD
    enterNative["Driver installs fresh Park and starts owned member"] --> registerLeaf["Member calls registration in ticket scope"]
    registerLeaf -.->|resume| offerAnswer["Store first offer and close ticket; reject duplicates"]
    registerLeaf -->|NativeDone| settleMember["Member records exit channel and seals ticket"]
    registerLeaf -->|NativeWait| awaitWork["Shield-await actual work through teardown"]
    awaitWork -.->|resume while open| offerAnswer
    awaitWork --> settleMember
    registerLeaf -->|throw or cancel| settleMember
    registerLeaf -->|after synchronous start| checkMember{"Member completed?"}
    checkMember -->|yes| consumeTicket["Driver consumes ticket outcome and continues the same Run"]
    checkMember -->|no| awaitDrain["Driver awaits group join"]
    awaitDrain -->|after member settles and join completes| consumeTicket
```

- **Offer:** `resume(Result)` stores a success or typed `Fail`, returning `true` once and `false` thereafter. Stop and member exit also seal the ticket. A stale callback closes over the old ticket only: it cannot offer to a later leaf (including release), wake the driver, or overwrite `Run.node`.
- **Settlement:** `NativeDone` declares that no work or teardown remains; `NativeWait(work)` requires the member to await `work`. The driver inspects the sole **member's** `isCompleted` bit, not the group join or the operation future. The preview runtime cannot read an arbitrary future's result channel synchronously from that bit; an already-failed future can still require a handoff. A settled inline member needs no join turn just for the group's queued bookkeeping.
- **Drain:** If the member is still pending at the boundary, the driver awaits `park.drain()` (`TaskGroup.join()`). `runSyncAttempt` then exposes an `AsyncHandoff` for that same `Run` and outstanding ticket, not a retry or second registration. The actual work must be represented by the returned future through teardown; the join is not supervision of detached or unreported work. Cancellation is cooperative and does not guarantee a time bound or force a stuck wait to settle. See [driver and handoff](../../packages/effna/src/internal/kernel.zena#L463-L537).

At consumption, stopped or natively cancelled work becomes `Interrupt` (followed by `Die` if a defect was recorded). Otherwise a throw or failed future wins over any offer as `Die`. Only normal settlement uses the offered result; a normal settlement with no offer becomes `Die`. These are **leaf outcomes**, not necessarily the final program exit.

## Interruption and terminal publication

`fiber.interrupt()` requests interruption once. At an unmasked park it seals the ticket and cancels its group; it does not let the driver skip the wait. Once the body can unwind, `OnExit` pushes `RestoreExit(body, previousMask)` and increments the mask **before invoking** the release callback. Release can itself park on a new ticket. A first interrupt during release remains pending rather than cancelling that ticket; after `RestoreExit` restores the mask and combines body and release, the driver delivers the request when unmasked. A successful release keeps the body outcome, a failed release replaces a successful body, and two failures combine in body-then-release order with deduplication and defect election (if there is a `Die`, retag remaining `Fail` reasons as `Die`). A release construction throw and a defect in the returned release both unwind through this frame. See [interrupt and unwind](../../packages/effna/src/internal/kernel.zena#L341-L435) and [combine policy](../../packages/effna/src/internal/kernel.zena#L237-L243).

`SyncExit.exit` is already terminal. On a handoff `fiber.awaitExit()` waits for driver completion, then decodes the stored two-way `Exit<A,E>` (`Success` or `Failure` with an ordered `Cause`). Cancelling only an observer does not interrupt the detached driver. Cancelling the task that **owns** `runFutureExit` is different: the [wrapper](../../packages/effna/src/internal/run-future.zena#L6-L19) requests interruption, shield-awaits the same fiber, then propagates **native cancellation**, not an `Exit` value to that task.

## Real file witness

[`test/effect-run_test.zena`](../../packages/effna/test/effect-run_test.zena#L36-L170) stages a real WASI descriptor for `zena-package.json` because opening can suspend. The synchronous prefix acquires exclusive ownership of the staged descriptor; `onExit` adopts and drops it exactly once in each tested mode. Inline (`NativeDone`) the exit and close precede return. Delayed mode accepts an offer while the file is still open, then reads it after a gate; only after the native read settles can release close it. Interrupted mode holds body teardown and release on **separate gates**, checking that neither `isDone` nor an independent `awaitExit()` is complete prematurely. The `close` defect is injected **after** dropping the descriptor; it is not a simulated claim that a host close failed.

```mermaid
sequenceDiagram
    participant observer as Handoff owner and exit observer
    participant driver as Program driver
    participant bodyPark as Body member and Park
    participant releasePark as Masked release member
    observer->>driver: interrupt while body is parked
    driver->>bodyPark: Seal ticket and cancel group
    Note over observer,bodyPark: Late offer rejected and descriptor stays open during gated body teardown
    bodyPark-->>driver: Body drains on first gate and yields Interrupt
    driver->>releasePark: Push RestoreExit and run release masked
    Note over observer,releasePark: Old resume still rejected and exit stays pending
    releasePark-->>driver: Second gate lets release drop the descriptor, then throw close
    driver-->>observer: After unwind, Failure with Interrupt then Die(close)
```

The [private async tests](../../packages/effna/test/kernel-async_test.zena#L58-L206) also check concurrent reuse, a missing offer, failure after an offer, observer-only cancellation, and a first interrupt during an already-parked release. The [public Effect tests](../../packages/effna/test/effect_test.zena#L85-L150) distinguish `Fail`, `Die`, and `Interrupt` and gate the **actual** `fromFutureResult` operation's cleanup before release. To replay the witnesses on the pinned preview from `packages/effna/`: `zena test -f effect-run_test.zena`, `zena test -f kernel-async_test.zena`, and `zena test -f program_test.zena` (also matches [`kernel-program_test.zena`](../../packages/effna/test/kernel-continuation_test.zena#L176-L228), which checks interrupted recovery and masked handlers).

## What is adapted from Effect

In Effect **4.1.4** at `82904fe2d693f175e1cad7e0d755d6538ae8490a`, the [callback primitive](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L1208-L1284) guards a one-shot `resume(effect)` and can abort a signal and run a returned cancellation effect. Effna adapts that boundary to native Zena cancellation: `resume(Result)` is an offer, and the member separately waits for the operation's future. Effect's [masked `OnExit`](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4272-L4304) is a source analogue for combining callback throws and returned cleanup; `RestoreExit` is Effna's implementation, not the same frame. These are source comparisons and local executable witnesses, not a cross-runtime proof of callback, descriptor, or scheduler parity.
