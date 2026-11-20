---
type: Guide
title: Scheduled retry in Effna
description: Retry only selected typed failures with an independent recurrence budget and injectable spacing.
resource: /doc/retry.md
status: exploratory
generated:
  by: model:openai/gpt-6.2-sol#high
  at: 2026-11-19
updated: { by: "model:openai/gpt-6.2-sol#xhigh", at: 2026-11-20 }
sources:
  - resource: "opencode://ses_e04ef9b56ffeT48CT5h0Xdd4z7"
    title: Compared scheduled retry with retryOnce and repaired callable recovery’s cancellation boundary
  - resource: "opencode://ses_e07eeef43ffe7Pq54HADElYJiS"
    title: Clarified that scheduled retry remains callable while the one-retry example exercises Program recovery
  - resource: "opencode://ses_e0b30497effedgogm7EyD8qOGZ"
    title: Implemented recurrence and spacing and drove two notice runs on separate virtual clocks
  - resource: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Schedule.ts#L617-L655
    title: Schedule.max recurs while all policies recur and uses the maximum delay
  - resource: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Schedule.ts#L1190-L1245
    title: Schedule.recurs and Schedule.spaced at the upstream pin
  - resource: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/schedule.ts
    title: Effect retry drives a schedule with recoverable errors and keeps the last typed error on exhaustion
---

# Scheduled retry in Effna

For a callable `Effect`, use `retry(program, policy, whileError, clockFor)` from `rektide:effna/effect`. `whileError` defaults to allowing every typed error; `clockFor` defaults to the [live monotonic clock](clock.md). The latter can select an injected `Clock` from the same environment the attempts use. Neither callback is needed on success, and the clock is not consulted for zero spacing or a rejected retry. The failure predicate is synchronous and is not called if no recurrence remains.

| `rektide:effna/schedule` | Meaning |
|---|---|
| `recurs(n)` | At most `n` retries **after** the initial attempt. `recurs(0)` still runs once. |
| `spaced(ms)` | No count limit; wait this long after each retryable failure. This is not a fixed-rate cadence. |
| `max(left, right)` | Continue only if both allow another try, using the longer spacing. Combine `recurs` and `spaced` for bounded retry. |

Counts and delays are non-negative `i32` values. Each effect run takes its own budget from the immutable policy, even when runs overlap. The loop returns the first success or the last typed failure if its predicate says stop or its budget runs out. A throw from the attempt, filter, or clock is not a typed failure. Cancellation is native, including when the owner cancels after a sleep is signalled but before another attempt starts. The direct retry future observes the actual attempt and timer through settlement; arbitrary wrappers around it are not a join for detached work.

This is the retry-relevant fragment of Effect 4.1.4, not a general `Schedule` driver: no schedule output, metadata, failure/requirement types for policy, effectful filters, or mixed `Cause` values. `max` combines exactly two static policies. Zero spacing doesn't use a timer. `retryOnce` remains a callable helper without a schedule. The [interpreted `Program` example](program.md) instead builds one retry with `catchIf`; it does not use this scheduler.

Callable `retryOnce` uses callable `catchIf`. In the [gated recovery tests](../packages/effna/test/recovery_test.zena), scheduled retry already waited for the interrupted second attempt, but `retryOnce` published interruption with that attempt still unwinding. `catchIf` had the same gap when interrupted in its original source. It now waits for whichever operation it started before publishing native interruption. If cancellation wins before selection, the predicate and handler do not run. This changes neither the retry budget nor scheduled retry.

[The notice sender](../examples/notice-app.zena) retries delivery, not account lookup. Only `TransportBusy` is retryable: the mailer refused the request *before* accepting it. A permanent mailbox rejection returns immediately. So does `UnknownReceipt`: the mailer might already have delivered the notice (in the demo, the outbox proves it did). Automatically retrying that outcome could duplicate delivery; an idempotency mechanism or a way to reconcile the receipt would be needed. Run `zena run examples/notice-retry.zena` for success and exhaustion at virtual 0, 10 and 20 ms on independent clocks, plus permanent rejection, unknown receipt, a native throw and cancellation during the wait. The [schedule tests](../packages/effna/test/schedule_test.zena) also hold the first response until virtual 100 ms to show that spacing starts at failure, not attempt start.
