---
type: ArchitectureInventory
title: "Time, repetition and retry policy"
description: "Clock supplies instants and cancellable sleep; calendar operations interpret instants; Schedule supplies fresh per-run stepping policy. None owns fiber dispatch."
resource: /design/port/atlas/strata/time.md
status: draft
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e08bcc178ffedVnH9dAJj9hwEj", title: Pinned source audit and Beads decomposition }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md", title: Upstream guide at the audited revision }
---

# Time, repetition and retry policy

`effna-time` · [Atlas](../README.md)

Clock supplies instants and cancellable sleep; calendar operations interpret instants; Schedule supplies fresh per-run stepping policy. None owns fiber dispatch.

**Open Zena question:** Which monotonic, calendar-zone and virtual-clock facilities does the target actually have?

## effna-time-clock

**Represent elapsed time and sleep against an injectable clock.**

4.1.4 operation boundary: [Clock](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Clock.ts), [Duration](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Duration.ts).

Upstream witness: [Clock.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Clock.test.ts).

Effna: Partial/adapted. Manual and live sleeps and unlinking a cancelled timer; not Duration unit coverage. Evidence: [test/clock_test.zena](https://github.com/rektide/effna/blob/9db1d51a7e7be75519a1dbfa5af8950fd2392584/test/clock_test.zena).

**Acceptance:** Sleep until two separate deadlines, cancel the earlier wait, advance virtual time; only the later wait resumes. Converting a sub-millisecond duration must preserve its finer unit when available.

## effna-time-calendar

**Compute zoned calendar instants and next cron occurrences.**

4.1.4 operation boundary: [DateTime](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/DateTime.ts), [Cron](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Cron.ts).

Upstream witness: [Cron.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Cron.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Represent a single instant in two named zones; epoch stays fixed. Compute the next wall-time occurrence over a DST boundary rather than adding a fixed day.

## effna-time-steps

**Compose recurrence limits, delays and stateful step output.**

4.1.4 operation boundary: [Schedule](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Schedule.ts), [internal/schedule](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/schedule.ts).

Upstream witness: [Schedule.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Schedule.test.ts).

Effna: Partial/adapted. Count cap and spacing with a manual clock; no general stepping DSL. Evidence: [test/schedule_test.zena](https://github.com/rektide/effna/blob/9db1d51a7e7be75519a1dbfa5af8950fd2392584/test/schedule_test.zena).

**Acceptance:** Build recurs(2) once and drive it twice from fresh state: two recurrences each. Compose with spacing and verify both stop decision and requested delay.

## effna-time-retry

**Drive retry, repeat and fallback plans from outcomes.**

4.1.4 operation boundary: [Effect](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts), [Schedule](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Schedule.ts), [ExecutionPlan](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ExecutionPlan.ts).

Upstream witness: [Effect.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Effect.test.ts).

Effna: Partial/adapted. Fresh attempts after typed failure and teardown between scoped attempts; not provider plans. Evidence: [test/retry_test.zena](https://github.com/rektide/effna/blob/9db1d51a7e7be75519a1dbfa5af8950fd2392584/test/retry_test.zena), [test/scoped-retry_test.zena](https://github.com/rektide/effna/blob/9db1d51a7e7be75519a1dbfa5af8950fd2392584/test/scoped-retry_test.zena).

**Acceptance:** Retry a typed transient failure twice under a capped plan, then switch provider; a defect must not consume ordinary retry attempts. Repeat runs on success instead.

## effna-time-deadline

**Race work against a deadline and settle loser cleanup.**

4.1.4 operation boundary: [Effect](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts), [Clock](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Clock.ts).

Upstream witness: [Effect.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Effect.test.ts).

Effna: Partial/adapted. Timer unlinked on work success, timeout waits for worker cleanup; host cancellation stays native. Evidence: [test/timeout_test.zena](https://github.com/rektide/effna/blob/9db1d51a7e7be75519a1dbfa5af8950fd2392584/test/timeout_test.zena).

**Acceptance:** Let the timer win against masked work; wait for its cleanup and discard a late success. If work wins, no timer callback may change the result.

## effna-time-random

**Provide replaceable randomness and deterministic seeded draws.**

4.1.4 operation boundary: [Random](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Random.ts).

Upstream witness: [Random.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Random.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Compare sequences from independently installed copies of the same seed; consuming one sequence must not advance the other.

## effna-time-plan

**Observe attempt metadata and apply provider fallback limits.**

4.1.4 operation boundary: [ExecutionPlan](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ExecutionPlan.ts), [internal/executionPlan](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/executionPlan.ts).

Upstream witness: [ExecutionPlan.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/ExecutionPlan.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Fail the first provider, succeed on the second, and inspect attempt events; provider and attempt metadata must identify the actual attempt, not the final successful provider throughout.
