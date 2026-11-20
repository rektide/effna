---
type: Guide
title: Injectable clocks in Effna
description: Run cancellable monotonic sleeps on a host timer or drive them with explicit virtual time.
resource: /doc/clock.md
status: exploratory
generated:
  by: model:openai/gpt-6.2-sol#high
  at: 2026-11-19
sources:
  - resource: "opencode://ses_e0b30497effedgogm7EyD8qOGZ"
    title: Implemented live and virtual clocks and checked cancellation before and after readiness
  - resource: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L6479-L6483
    title: Effect selects the current clock when running sleep
  - resource: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/testing/TestClock.ts#L329-L364
    title: Effect TestClock registers timestamped sleeps and unregisters them on release
  - resource: https://github.com/elematic/zena/blob/7e040feb3c2d78aa2479640be43fb4dfecd51946/packages/stdlib/zena/time/component.zena
    title: Zena host timer and cancellation of its WASI wait
---

# Injectable clocks in Effna

`rektide:effna/clock` exports `sleep<E>(delayMs)`, a lazy `Effect<null, E, Clock>`. It succeeds with `null` and never returns a typed failure. Pass `liveClock` for a monotonic host timer, or pass `new TestClock().clock()` and retain the driver to advance time. Programs that already have a service record can carry a `Clock` field; the clock's only operation, `clock.sleep(delayMs)`, starts a `Future<void>` in the calling task. A custom implementation must tie the wait to that task's native cancellation, not start an independently owned worker that outlives it.

Delays are non-negative `i32` milliseconds; zero is immediately eligible, not a promise to yield. Negative delay, virtual deadline overflow and backwards advancement throw; none is a typed failure. Cancel the task that **starts** the sleep, not just an observer. The effect waits for its underlying sleep's settlement under a shield without starting it under that shield. Cancellation stays native and the test sleeper has been unlinked by the time the effect settles. A ready signal is not a successful sleep if the owner cancels before the wait resumes.

Tests keep the `TestClock` driver separate. `now()` starts at zero (`i64` milliseconds); `pending()` counts registered sleepers that have not been signalled or unlinked. `advanceTo(timeMs)` jumps directly to an absolute time and returns the number of existing sleepers signalled, in deadline order and then in registration order. Continuations run later. A sleeper registered by one of those continuations measures its delay from the new time, not from the signalled deadline. To drive a chain, wait for the next registration and advance again. This intentionally does not run Effect's recursive adjustment, offer wall time, or warn when a driver forgets to advance.

Run `zena test --single packages/effna/test/clock_test.zena` for ordering, cancellation at both wait cuts and a live-host cancellation smoke test that cancels the timer without waiting for its delay.
