---
type: Guide
title: Owned timeouts in Effna
description: Interrupt on an injected clock deadline, then wait for the work and its cleanup to settle.
resource: /doc/timeout.md
status: exploratory
generated:
  by: model:openai/gpt-6.2-sol#high
  at: 2026-11-19
sources:
  - resource: "opencode://ses_e0b30497effedgogm7EyD8qOGZ"
    title: Implemented owned timeout and verified dispatch recovery without resending
  - resource: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts#L4833-L4889
    title: Effect 4.1.4 timeout interrupts, then waits for source cleanup
  - resource: /examples/race-teardown.zena
    title: Native TaskGroup.race can expose the winner before the loser finishes asynchronous cleanup
---

# Owned timeouts in Effna

`timeout(program, delayMs, clockFor)` from `rektide:effna/effect` returns a lazy `Effect<A, E | TimeoutError, R>` for reference-valued `E`. The optional `clockFor` selects a [clock](clock.md) from the run's environment; omit it for `liveClock`. The non-negative `i32` delay is in milliseconds. Zero makes the timer immediately eligible; don't depend on a tie breaking in either direction.

If work wins, the original success, typed error, or native throw is preserved, and the timer is cancelled and joined before the result is visible. If the timer wins, it requests native cancellation of the work and waits through settlement before returning a typed `TimeoutError` with `delayMs`. Shielded work and [scope finalizers](scope.md) can delay settlement past the deadline; a late work result does not replace the timeout. Cancelling the timeout's owner remains native cancellation and also waits for both contenders. A custom timer's own throw or cancellation is not a typed timeout.

The guarantee covers the actual effect future started by `timeout`. If that effect starts helpers, it must keep its future pending until those helpers finish using owned resources. This is not a supervisor for detached tasks, a way to preempt synchronous code, or a guarantee of rollback or external cancellation. Contenders start cooperatively (work first); the first observed settlement selects the outcome. Unlike upstream, there is no general `Cause` result combining a timeout with loser failures. For release faults from cancelled `scoped` work, retain the caller-owned `cancelledReleases` sink. A caller wrapping the timeout in its own async function must also await the actual timeout through settlement if that wrapper promises the same cleanup boundary.

[Dispatch](../examples/dispatch/program.zena) times only the journal step, after acceptance. `JournalTimedOut` carries the accepted receipt for repair. The [example](../examples/dispatch-timeout.zena) stalls the append and holds cleanup on another gate, proves a late signal does not resume the cancelled append, then repairs the record without sending again. Real journals with ambiguous commits need reconciliation or idempotent writes by receipt before repair; a timeout alone does not prove the write never happened.

```sh
zena test --single packages/effna/test/timeout_test.zena
zena run examples/dispatch-timeout.zena
```
