---
type: Guide
title: Observing worker exits in Effna
description: Inspect how already-started work settled without mistaking cancellation of the observer for interruption of the worker.
resource: /doc/exit.md
status: exploratory
generated:
  by: model:openai/gpt-6.2-sol#high
  at: 2026-11-19
sources:
  - resource: "opencode://ses_e07eeef43ffe7Pq54HADElYJiS"
    title: Distinguished this native worker observer from the opt-in interpreted Program exit
  - resource: "opencode://ses_e0b30497effedgogm7EyD8qOGZ"
    title: Tested worker versus observer cancellation and replaced the dispatch supervisor's cancellation flag with Exit
  - resource: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Fiber.ts#L198-L230
    title: Fiber.await observes an existing fiber without propagating its outcome or interrupting it
  - resource: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts#L2463-L2506
    title: Effect.exit transforms a description but does not reify interruption of its own running fiber
  - resource: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Cause.ts#L52-L81
    title: Upstream Cause supports multiple reasons, unlike this single-outcome observer
  - resource: https://github.com/elematic/zena/blob/7e040feb3c2d78aa2479640be43fb4dfecd51946/docs/design/cancellation.md#observation-at-the-boundary
    title: Awaiting a cancelled Zena future uses the native cancellation channel
---

# Observing worker exits in Effna

`awaitExit<A, E>(worker)` from `rektide:effna/exit` takes an **already-started** `Future<Result<A, E>>`. It returns `Future<Exit<A, E>>` with four cases: `Success<A>.value`, `Failure<E>.error`, `Defect.error` (a thrown Zena `Error`), or `Interrupted` (native cancellation, no payload). Values and errors are the original payloads. This is an observer like Effect 4.1.4's `Fiber.await`, not an `Effect.exit` combinator, a worker launcher, or a replacement for joining its task group.

For an [interpreted `Program`](program.md), use `rektide:effna/program` instead. Its separate two-way `Exit` has `Success.value` or `Failure.cause`, which can retain multiple reasons from the same run, including release defects. Do not interchange these types or use the native worker observer to inspect a `Future<program.Exit>`.

Run the observer outside the group you plan to cancel. Cancelling only the observer stops its wait natively and does not report `Interrupted` or cancel the independent worker. A peer observer can still read the worker's eventual exit. Zena delivers both kinds of cancellation through `cancel`, so the helper checks its own scope before publishing `Interrupted` to a separate future. The helper still unwinds natively and does not outlive the observer as detached work.

Give `awaitExit` the actual worker future. It can report interruption after cleanup only if that future waits for its cleanup, as [scoped](scope.md) does. It does not join unrelated tasks or supervise detached work. This is one terminal outcome, not a combined `Cause`: a cancelled scope's cleanup failures remain in its caller-owned `cancelledReleases` sink. A [journal deadline](timeout.md) returned as a typed failure still reports `Failure`, not `Interrupted`.

Run `zena run examples/dispatch-permits.zena` to see the supervisor distinguish a cancelled waiter from a timed-out active dispatch. The [public tests](../packages/effna/test/exit_test.zena) also cancel only the observer, check payload identity, and hold a release gate to prove an interrupted worker isn't reported early.
