---
type: Guide
title: Semaphore permits in Effna
description: Limit concurrent transport use without releasing a permit before cancellation cleanup finishes.
resource: /doc/semaphore.md
status: exploratory
generated:
  by: model:openai/gpt-6.2-sol#high
  at: 2026-11-19
sources:
  - resource: "opencode://ses_e0b30497effedgogm7EyD8qOGZ"
    title: Implemented semaphore admission and verified the wake-to-start cancellation cut and dispatch cleanup
  - resource: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Semaphore.ts#L250-L269
    title: Effect 4.1.4 wakes waiters without reserving permits
  - resource: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Semaphore.ts#L373-L438
    title: Effect 4.1.4 brackets each use of a permit and creates semaphores lazily
---

# Semaphore permits in Effna

Import `make<E, R>(capacity)` and `withPermit<A, E, R>(semaphore, program)` from `rektide:effna/semaphore`. Running `make` allocates a fresh semaphore with a fixed positive `i32` capacity; invalid capacity throws on run. Share the resulting semaphore among the operations you want to limit. A [queue](queue.md) bounds buffered messages; a semaphore bounds **active** operations, not how many callers can wait.

Each run of `withPermit` takes one permit before starting the effect. Waiters are admitted in order. A wake only signals that space is available; if the owner cancels before the waiter resumes, that waiter is removed without running the effect. Taking the permit and starting work have no intervening await. Success, typed failure, native throw and cancellation all return the permit exactly once. `withPermit` starts the effect cancellably and waits for its actual future to settle before releasing, including shielded cleanup. The original typed error or throw is not wrapped.

To preserve that lifetime with an [owned timeout](timeout.md), put `withPermit` around the timed operation. Neither operation can account for work detached from the effect future. There are no weighted permits, resizing, try-acquire or manual release. Admission is not reentrant: reacquiring from the same semaphore while holding a permit can deadlock when capacity is exhausted.

Run `zena run examples/dispatch-permits.zena`: two dispatches use the transport, C is cancelled before it can send, and D waits until A's journal timeout has actually finished cleanup. The [public tests](../packages/effna/test/semaphore_test.zena) also cancel a waiter after its wake but before it takes a permit.
