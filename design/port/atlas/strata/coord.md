---
type: ArchitectureInventory
title: "Shared state and fiber coordination"
description: "Refs hold state; waiting primitives park fibers rather than spin. Ownership of a value, permit or notification changes at admission, not just at wakeup. This stratum does not provide multi-object transactions."
resource: /design/port/atlas/strata/coord.md
status: draft
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e08bcc178ffedVnH9dAJj9hwEj", title: Pinned source audit and Beads decomposition }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md", title: Upstream guide at the audited revision }
---

# Shared state and fiber coordination

`effna-coord` · [Atlas](../README.md)

Refs hold state; waiting primitives park fibers rather than spin. Ownership of a value, permit or notification changes at admission, not just at wakeup. This stratum does not provide multi-object transactions.

**Open Zena question:** Which native wakeups transfer ownership and which merely signal readiness?

## effna-coord-refs

**Commit atomic modifications, serializing effectful writers.**

4.1.4 operation boundary: [Ref](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Ref.ts), [SynchronizedRef](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SynchronizedRef.ts).

Upstream witness: [SynchronizedRef.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/SynchronizedRef.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Block the first effectful modification and start a second; failing the first must leave the second looking at the original value.

## effna-coord-publish-state

**Publish committed state updates alongside a consistent initial snapshot.**

4.1.4 operation boundary: [SubscriptionRef](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/SubscriptionRef.ts).

Upstream witness: [SubscriptionRef.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/SubscriptionRef.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Subscribe while a writer updates; see either the previous value then update or the new initial value, never miss the transition after the initial read.

## effna-coord-deferred

**Let multiple fibers await one completion.**

4.1.4 operation boundary: [Deferred](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Deferred.ts).

Upstream witness: [Deferred.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Deferred.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Park two waiters, cancel one, complete with failure then attempt success; surviving and future waiters see the first failure.

## effna-coord-latch

**Open, close or release current latch waiters.**

4.1.4 operation boundary: [Latch](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Latch.ts).

Upstream witness: [Latch.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Latch.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Release already parked waiters without permanently opening a closed latch; a newcomer must still wait for open.

## effna-coord-permits

**Bound work by permits and return permits on all exits.**

4.1.4 operation boundary: [Semaphore](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Semaphore.ts), [PartitionedSemaphore](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/PartitionedSemaphore.ts).

Upstream witness: [Semaphore.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Semaphore.test.ts).

Effna: Partial/adapted. Single-permit cancellation handoff and release after actual cleanup; not arbitrary weighted permits. Evidence: [test/semaphore_test.zena](https://github.com/rektide/effna/blob/9db1d51a7e7be75519a1dbfa5af8950fd2392584/test/semaphore_test.zena).

**Acceptance:** At capacity one cancel a queued acquirer, then fail the active holder; the next live waiter enters once and no permit is inflated.

## effna-coord-queue

**Offer and take with bounded admission, overflow strategies and cancellable waiters.**

4.1.4 operation boundary: [Queue](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Queue.ts).

Upstream witness: [Queue.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Queue.test.ts).

Effna: Partial/adapted. Bounded backpressure and cancellation before admission or dequeue; not bulk, sliding or dropping parity. Evidence: [test/queue_test.zena](https://github.com/rektide/effna/blob/9db1d51a7e7be75519a1dbfa5af8950fd2392584/test/queue_test.zena).

**Acceptance:** Fill a capacity-one queue then park two offers. Cancel the first and take once; only the second is admitted. Compare sliding and dropping at the same capacity.

## effna-coord-end

**Distinguish closing, draining and abrupt queue termination.**

4.1.4 operation boundary: [Queue](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Queue.ts).

Upstream witness: [Queue.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Queue.test.ts).

Effna: Partial/adapted. End drains, shutdown discards and wakes waiters; partial-batch contracts still open. Evidence: [test/queue_test.zena](https://github.com/rektide/effna/blob/9db1d51a7e7be75519a1dbfa5af8950fd2392584/test/queue_test.zena).

**Acceptance:** End with a partial batch still buffered; the batch waiter gets the remainder before Done. Shutdown must discard unread values and release waiting producers.

## effna-coord-fanout

**Broadcast to independent subscribers with bounded lag and replay.**

4.1.4 operation boundary: [PubSub](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/PubSub.ts).

Upstream witness: [PubSub.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/PubSub.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Fill the slower of two subscriptions; faster consumption alone must not unblock a bounded publisher. Unsubscribe the slow reader and verify progress without losing the fast reader's copy.

## effna-coord-partitions

**Restore partially acquired permits and preserve partition progress.**

4.1.4 operation boundary: [PartitionedSemaphore](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/PartitionedSemaphore.ts).

Upstream witness: [PartitionedSemaphore.test.ts — interrupting a partially satisfied waiter releases all acquired permits](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/PartitionedSemaphore.test.ts#L136).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Request multiple permits in two partitions, interrupt the partly satisfied request, then acquire the full capacity from live work without deadlock or double count.
