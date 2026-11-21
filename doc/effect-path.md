---
type: Experiment
title: Sending notices with Effect-style programs in Zena
description: Runnable probes of sequencing, selective recovery, batch reporting, scoped queue workers, and shared dependency graphs.
resource: /doc/effect-path.md
status: exploratory
generated:
  by: model:openai/gpt-6.2-astra#medium
  at: 2026-11-19
updated:
  by: model:openai/gpt-6.2-sol#high
  at: 2026-11-21
sources:
  - resource: "opencode://ses_e048991dfffeXdTQ55eQ1ruNkG"
    title: Compared end and shutdown of a full one-slot notice queue against pinned Effect
  - resource: "opencode://ses_e04ef9b56ffeT48CT5h0Xdd4z7"
    title: Reproduced early interruption through the receipt mapper after repairing bind and recovery, then qualified optionalNotice end to end
  - resource: "opencode://ses_e05499a46ffeh9thlPHDvm13vP"
    title: Compared early interruption before the repairs and ran a gated batch of optional notices against both Effna and pinned Effect
  - resource: "opencode://ses_e08e85471ffeMm1pr7weMKb57a"
    title: Wired the dispatch clients through a shared Layer and verified split connections and constructor failure
  - resource: "opencode://ses_e0c604042ffeAkP503ZU3oKuTP"
    title: Applied a one-slot queue and scoped session to the notice worker, then checked the handoff and teardown boundaries
  - resource: "opencode://ses_e0c627795ffeN2NF3gUOWzDCqQ"
    title: Mapped delivery receipts to counts and verified separate batch attempt logs created with sync
  - resource: opencode://ses_e0d605ce5ffejkrk9Bh5BN4qZ0
    title: Packaged sequencing and partition; provided an owned mailer to the senders and tested scheduled retry across disconnect
  - resource: opencode://ses_e0ce855b8ffe8W9EPW4UfbQal6
    title: Ran the notice, recovery and batch examples and checked mailer identity across builds
  - resource: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts
    title: Effect 4.1.4 contracts for sync, map, sequencing, service provision, tagged recovery and partitioning
  - resource: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Layer.ts
    title: Effect 4.1.4 layer construction with a memo map
---

# Sending notices

The [application](../examples/notice-app.zena) imports `flatMap`, `map`, and `catchIf` from [`rektide:effna/effect`](../packages/effna/src/effect.zena). The batch opens each delivery run with `sync` and uses [`partition`](../packages/effna/src/collection.zena) to collect its results. The application defines how to open and close a mailer; `provideScoped` owns its lifetime across the senders.

A full mailbox needn't stop Ada's notice. The first three runs build up to a batch sender that distinguishes an accepted skip, a rejected delivery and a broken mailer. The fourth checks whether two senders can share the mailer itself, and the fifth makes a second producer wait for the first take. From the `examples/` workspace package with Zena `0.0.2-preview.1`:

```sh
zena run notice.zena
zena run notice-recovery.zena
zena run notice-batch.zena
zena run notice-build.zena
zena run notice-queue.zena
```

1. [Send one notice](../examples/notice.zena). With the same program and different services, a missing account skipped delivery, a full mailbox returned a rejection, and a working mailer received Ada's address exactly once. The [shared application](../examples/notice-app.zena) passes the lookup result to delivery only on success. Effect's [`flatMap`](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts#L2154-L2163) combines different error and requirement types across steps; these Zena steps share one enum and one service record. Passing the record gives substitution, whereas [`provideService`](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts#L6802-L6816) satisfies a keyed requirement and removes it from the required environment type.

   The mailer returns the addresses it accepted, not an integer. The application uses [`map`](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts#L2564-L2574) to count those addresses only on success, without changing the `Problem` or `Services` type. If the mapper throws, the exception still reaches the caller; it is not a `Problem`.

   A separate in-memory probe against Effect 4.1.4 at `82904fe2` interrupted first the source, then the continuation of a scoped `flatMap`. In both runs, gated `onInterrupt` work finished before scope release and an independent observer saw only `Interrupt`. This checks the ordering on the reference runtime, not its file-descriptor behavior or general parity with Effna's callable futures.

2. [Make the notice optional](../examples/notice-recovery.zena). Now that lookup and delivery have distinct failures, `optionalNotice()` turns just `MissingAccount` into success with zero sent. `MailboxFull` remained a typed failure; a mailer that threw `broken mailer` still reached the caller's exception handler. This matches the selection in [`catchTag`](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts#L2908-L2932). Effect can exclude the handled tag from the remaining error type. Our enum test leaves the declared `Problem` type unchanged; the native exception is the probe's analogue of a defect.

   **Cancellation is not an optional skip.** The [caller test](../examples/test/notice-settlement_test.zena) suspends lookup, then lets delivery start and cancels its owner. Even after `flatMap` and `catchIf` were repaired, the receipt `map` could still publish interruption while delivery cleanup was gated. Now the independent observer stays pending until delivery finishes cleaning up and then sees native interruption, not a receipt count or an optional skip. The [map tests](../packages/effna/test/map_test.zena) also check that a source which finishes successfully after cancellation cannot invoke the mapper. This evidence is for one optional delivery, not a guarantee about the batch/`partition` boundary.

3. [Collect a whole batch](../examples/notice-batch.zena). Given a full mailbox, an absent account and Ada, the caller received success counts `[0, 1]` and failures `[MailboxFull]`. Only the full mailbox and Ada reached delivery. The report uses the optional-notice policy unchanged: a skip belongs among successes. In a second batch, a broken mailer threw and Ada's delivery was never attempted. Effect 4.1.4's [`partition`](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts#L555-L592) returns `[passes, fails]` with no typed failure left; the [implementation](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4812-L4833) collects each element's result. The Zena function returns a lazy runner producing a generic `Report<A,E>`; it processes one item at a time.

   The two batches run the same [`sync`](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts#L1236-L1264) effect to open their service directories. Each call allocates a fresh attempt log, so after the second batch throws its caller can inspect `broken;` without changing the first log, `full;ada;`. Like Effect's constructor, effna's `sync` defers the synchronous thunk and does not turn throws into expected failures.

4. [Share one mailer per application run](../examples/notice-build.zena). `provideScoped(program, acquire, release, faults)` supplies the same open connection to Ada and Ben. Running the program twice yields two distinct outboxes, each containing both notices; each disconnects once. Acquisition happens on run even if the consumer never uses the service. This is single-service provision; use a [Layer graph](#share-a-transport-between-independently-built-clients) when separate service constructors need to share a dependency.

   **Where to put retry:** when a retry needs a fresh connection, wrap the entire scoped attempt in [`retry`](retry.md). The [integration test](../packages/effna/test/scoped-retry_test.zena) advances time while disconnect is held: the backoff starts only after disconnect finishes. A disconnect fault preserves both the original refusal and the cleanup error and stops retry. At the delivery boundary, the [notice policy](../examples/notice-retry.zena) retries a pre-acceptance refusal but leaves a lost receipt for reconciliation rather than sending twice.

5. [Queue delivery requests](../examples/notice-queue.zena). Ada fills the only slot and Ben's producer parks. The worker takes Ada and starts the existing `sendNotice` program, but Ada's mailer call waits on a gate. Ben then fills the slot, and Cy's offer waits for room. The driver makes a fresh run for `end` (deliver Ada, Ben, and Cy) and `shutdown` (deliver in-flight Ada only, discard Ben, refuse Cy). The worker records each take in `inFlight` before starting delivery. See the [queue contract](queue.md) for closure outcomes and why the worker starts the take outside its shield.

   The worker uses [`acquireRelease` inside `scoped`](scope.md) to hold a session over a connection. The driver holds disconnect on a second gate: the worker cannot report completion before it logs out and disconnect finishes. A rejected delivery for Ben stays a typed `MailboxFull` after teardown. In a third run the driver cancels while Ada's delivery is parked; disconnect still finishes before native cancellation, and `inFlight` still identifies Ada. The example then explicitly discards the buffered Ben rather than claiming cancellation drained the queue.

## Cancellation of a batch that borrows a mailer

We ran a separate in-memory check
on both Effna and Effect 4.1.4: scope one mailer, sequence lookup and delivery,
map the receipt, wrap the send in recovery, and run two items with sequential
`partition`. We cancelled the first delivery and held its cleanup at a gate.
On both runtimes the observer stayed pending. Opening the gate let delivery
make its last use of the open mailer, then the scope disconnected it, then
the observer saw interruption. The second item never started.

## Share a transport between independently built clients

The [dispatch program](../examples/dispatch/program.zena) requires an `Outbox` and a `Journal`. It sends once, then records the returned receipt. Neither step knows how the clients get their connection. The [dispatch wiring](../examples/dispatch-build.zena) uses [`rektide:effna/layer`](../packages/effna/src/layer.zena) to supply it:

1. `resource` pairs opening the transport with disconnecting it. Separate `effect` recipes build the Outbox and Journal clients from an open transport.
2. `provide` feeds the **same transport recipe object** to both client recipes. `merge` builds Outbox first and Journal second, keeping their outputs in a pair. `provideFrom` adapts that pair to the program's ports record.
3. `runScoped` starts a fresh build each time and runs the program only if both constructors succeed. Within a run it reuses the result of the shared recipe by identity; it releases the transport before returning.

From `examples/`, run `zena run dispatch-build.zena`. Running the same shared graph twice opens two distinct transports in total: each run records one accepted delivery on its own transport and closes it once. If the Journal constructor returns `JournalUnavailable` after the Outbox is built, the program never sends and the scope still closes the one transport. If the branches deliberately receive **different** transport recipe objects, both constructors succeed and the Outbox accepts the delivery, but the Journal returns `Unrecorded` and both transports close. That last case is a recording failure, not a refusal to send; retrying the whole program could send twice.

To check the transport model without Layer, run `zena run dispatch/transport-check.zena`. A fresh journal connection rejects the receipt issued by a separate delivery connection.
