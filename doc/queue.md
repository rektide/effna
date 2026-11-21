---
type: Guide
title: Bounded queues in Effna
description: Backpressure, queue closure, and the cancellation boundary for handing work to a receiver.
resource: /doc/queue.md
status: exploratory
updated:
  by: model:openai/gpt-6.2-sol#high
  at: 2026-11-21
generated:
  by: model:openai/gpt-6.2-sol#high
  at: 2026-11-19
sources:
  - resource: "opencode://ses_e048991dfffeXdTQ55eQ1ruNkG"
    title: Compared end and shutdown of a full one-slot notice queue against pinned Effect
  - resource: "opencode://ses_e0b30497effedgogm7EyD8qOGZ"
    title: Distinguished buffered queue capacity from active semaphore permits
  - resource: "opencode://ses_e0c604042ffeAkP503ZU3oKuTP"
    title: Tested both sides of the queue handoff and added a resource-owning worker
  - resource: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Queue.ts
    title: Effect 4.1.4 queue implementation
  - resource: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Queue.test.ts
    title: Effect 4.1.4 queue tests for interruption, draining, and shutdown
  - resource: https://github.com/elematic/zena/blob/7e040feb3c2d78aa2479640be43fb4dfecd51946/docs/design/cancellation.md
    title: Zena 0.0.2-preview.1 cancellation checkpoints and shields
  - resource: /packages/effna/test/queue_test.zena
    title: Public queue outcomes and deterministic cancellation cuts
  - resource: /examples/notice-queue.zena
    title: A one-slot queue feeding the notice sender
---

# Bounded queues in Effna

Use `rektide:effna/queue` to let producers wait for room instead of dropping work. The [notice sender](../examples/notice-queue.zena) uses a one-slot queue. The worker takes Ada and pauses her delivery, Ben is admitted to the only slot, and Cy's offer waits for room. `end` lets the worker deliver Ada, Ben, and Cy in order. `shutdown` lets the worker finish Ada's in-flight delivery, discards buffered Ben despite his successful offer, and refuses Cy's waiting offer. Both calls refuse new offers.

## API and closure

All five functions return lazy effects. Run the effect with an environment (use `null` if none is needed). `bounded`, `offer`, `end`, and `shutdown` don't return a typed failure; choose their `E` and `R` to match the program composing them. `take` uses `TakeStop` as its failure type; handle it before continuing with work that uses a different failure type.

| Operation | Result when run |
|---|---|
| `bounded<A, E, R>(capacity)` | Allocates a fresh `Queue<A>` each run. `capacity` is a positive `i32`; zero and negative values throw on run. |
| `offer<A, E, R>(queue, value)` | `(true, true)` once the value is admitted; waits if full. `(true, false)` if not accepted because the queue ended or was shut down. Admission is not delivery. |
| `take<A, R>(queue)` | `(true, value)` for the oldest admitted message, waiting if necessary; otherwise `(false, TakeStop.Done)` or `(false, TakeStop.Shutdown)` at termination. Each take removes one item; no broadcast. |
| `end<A, E, R>(queue)` | `(true, true)` on the first transition out of open; `(true, false)` otherwise. Stops new offers, but lets buffered items **and offers already waiting** drain in order. Returns without waiting for the drain. Once drained, all takes see `Done`. |
| `shutdown<A, E, R>(queue)` | `(true, true)` if it stops an open or still-draining queue; `(true, false)` if already terminal. Discards buffered items, refuses waiting offers, and wakes receivers with `Shutdown` (or `Done` if `end` had already started). `Done` after an explicit shutdown is not evidence of a drain. |

Capacity counts admitted items not yet taken, not waiting producers or items a worker is already processing. To cap the number of active transport operations instead, use a [semaphore](semaphore.md). Live pending producers and receivers each wait in order; a newcomer cannot claim the item or slot that just woke the head. Graceful drain needs a consumer, and neither `end` nor `shutdown` waits for work already taken.

These closure rules follow Effect 4.1.4 at [`82904fe2`](https://github.com/Effect-TS/effect/tree/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect): [bounded](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Queue.ts#L505-L535), [end](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Queue.test.ts#L582-L608), and [shutdown](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Queue.ts#L1217-L1239). Unlike upstream's interruption exit on shutdown of an open queue, Effna returns `TakeStop.Shutdown`; shutting a queue down does not cancel the calling task or unrelated work in its group. Cancellation of a waiting operation by its owner is still **native Zena cancellation**, not `TakeStop` or a rejection. Cancel the scope that **started** the operation, not just a task awaiting its future.

The [paired notice cases](../conformance/notice-queue-contracts.ts) check producer acknowledgements, worker takes, and delivery receipts independently. After `end`, the terminal take is `Fail(Done)` on Effect and `TakeStop.Done` on Effna. After `shutdown` of an open queue, the terminal take is `Interrupt` without an interruptor ID on Effect and `TakeStop.Shutdown` on Effna. The Effna worker records the stop reason separately from the number of successful deliveries.

## Where the message changes hands

An offer first puts the item in the buffer. It wakes a receiver with **readiness only**, never with ownership of that item. If the receiver's owner cancels after wake but before the receiver resumes, the receiver's future is cancelled, the item stays in the queue, and the next receiver can take it exactly once. Likewise, freeing space only wakes a producer; cancelling it before admission withdraws that offer and lets the next live producer proceed. Cancellation after a commit does not roll it back. This follows the intent of Effect's [readiness wait and same-step dequeue](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Queue.ts#L2058-L2085) and [interruption tests](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Queue.test.ts#L503-L569). One timing difference: Effna's woken producer admits its own value only after its cancellation checkpoint; Effect [can admit a suspended offer while freeing capacity](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Queue.ts#L2126-L2164).

In Zena `0.0.2-preview.1`, a committed dequeue settles the public `take` future in the same uninterrupted step as removal. **That is not atomic with the caller reading the future.** An unshielded `await take(...)(env)` can be cancelled after the take succeeded but before the caller observed its value. The queue must not put the item back: an independent observer of that same future can already see the success. The same observation gap applies to an accepted offer; do not re-offer solely because the awaiting caller was cancelled.

To make receipt safe at a worker boundary, start the take in the worker's cancellable scope, then shield only the `await` and a synchronous record of the result in state a supervisor can still access:

```zena
let receiving = take<String, null>(queue)(null);
shielded {
  let received = await receiving;
  if (let (true, account) = received) { worker.inFlight = account; }
  // Handle the TakeStop branch for this application.
}
checkCancellation(); // from zena:async; before starting more work
```

Do **not** start the take inside the shield: a take waiting on an open, empty queue must stay cancellable. If the already-started take is cancelled before commit, its cancelled future still unwinds the shield and nothing is recorded. If it commits, its result can be recorded despite cancellation of the awaiting worker. Use this at the raw operation boundary, before adding cancellable `map`/`flatMap` continuations that might miss the result themselves. The pattern protects the handoff to application state, not an asynchronous mailer call, a process crash, or retrying an external side effect. Those need their own acknowledgement or idempotency policy.

The worker uses a separate [resource scope](scope.md) to close its session and connection. Closing those resources does not acknowledge an in-flight notice or resolve a queue item already handed to the worker.

The [queue tests](../packages/effna/test/queue_test.zena) inspect the actual operation future from outside its owner. They cancel both a signalled receiver and a signalled producer before commit, then drain to `Done` to rule out a duplicate. They also put cancellation between a committed take and its caller reading it, with and without the shield. Run `zena test --single packages/effna/test/queue_test.zena` and `zena run examples/notice-queue.zena` from the repository root.
