---
type: Guide
title: Effna first-slice contract cases
description: Prioritized public-API tests with concrete witnesses and pinned upstream evidence.
resource: /packages/effna/test/contract-cases.md
status: draft
generated: { by: "model:openai/gpt-6.2-sol#medium", at: 2026-11-19 }
sources:
  - { resource: "opencode://ses_e0c68795cffeXhoIS1YoTUkl29", title: Compared pinned Effect source and tests and designed adversarial Effna cases }
  - { resource: /design/port/luffect0.gpt61t.md, title: First-slice port acceptance and limits }
  - { resource: "https://github.com/Effect-TS/effect/tree/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect", title: Effect 4.1.4 source and tests at the port pin }
  - { resource: /packages/effna/src/effect.zena, title: Effna effect representation and existing combinators }
  - { resource: /packages/effna/src/collection.zena, title: Effna sequential partition and report }
  - { resource: /packages/effna/test/effect_test.zena, title: Existing public API coverage }
  - { resource: /examples/owned-teardown.zena, title: Independent Zena future observer and task ownership probe }
  - { resource: /examples/retry-clock.zena, title: Gated Zena cancellation and late-release probe }
---

# Effna first-slice contract cases

Use public imports (`rektide:effna/effect`, `rektide:effna/collection`) and the shared test fixtures. Below, `ok(v)` and `err(e)` mean **returned** `(true, v)` and `(false, e)`. Constructing a description is not calling it with `env`; the call starts the run. Effna's fixed `E` and shared `R`, native throw/cancel channels, and `Report` are local contracts, not a port of `Cause`, `Context`, or fiber policy. Cases are proposals, not test results.

## Assignments

One test change per numbered assignment; do P0 rows first. Keep the cases independent where possible: use raw test effects for counter/gate probes rather than having `sync`, `map`, or another combinator under test supply the oracle. Extend existing coverage rather than duplicating it.

### 1. Sync, map, and sequencing

| Priority | Input → required observation | Wrong implementation caught |
|---|---|---|
| P0 | `sync` thunk logs `thunk` and increments `n` from 0; `map` logs `map:<n>` and returns `"v" + n`. Build `map(sync(...), ...)`: trace empty. First call → `ok("v1")`, trace `thunk,map:1`; second call on the same description → `ok("v2")`, trace adds `thunk,map:2`. | Eager thunk/map, cached future or value, skipped or repeated callback, wrong order. |
| P0 | Feed `fail("upstream")` separately to `map` and `flatMap`, with counting callbacks that would produce a success if called. Both return `err("upstream")`; each callback count is 0. On `flatMap(succeed(5), next)` where `next(5)` produces `err("downstream")`, assert callback input `5`, one invocation and the exact downstream error. | Calling success continuations on E, swallowing a downstream failure, returning the first result instead. |
| P0 | Strengthen the existing two-run sequencing test: source receives `env` 4 then 7 and returns `env+1`; continuation logs its value and returns an action that also reads `env` and computes `10*value+env`. Results `54`, `87`; exact trace `first:4,then:5,second:4,first:7,then:8,second:7`, empty at construction. | Reusing the first environment/future, passing the value as environment, or skipping the second action. |
| P0 | Two separate cases: `sync` thunk throws `Error("sync-boom")`, and a mapper over `succeed(5)` throws `Error("map-boom")`. Wrap each in `catchIf` with a counting always-true predicate and a successful fallback. Construction succeeds without invoking the callback; run observes the exact native throw, one callback invocation and zero recovery calls (predicate **and** handler). | Eager throw, conversion to E, swallow-and-return, recovery from native exceptions. |

Upstream evidence: [`succeed`, `fail`, `sync`](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L1025-L1045), [`map` / `mapEager`](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L1961-L1992), [`flatMap`](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L1876-L1890) and its [value-only callback test](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Effect.test.ts#L3966-L3974). Laziness and short circuit follow the continuations, not that callback test. The shared `env` witness and native-throw oracle are Effna adaptations: upstream's [fiber run loop turns throws into `Die`](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L726-L730).

### 2. Selective recovery (`catchIf`)

| Priority | Input → required observation | Wrong implementation caught |
|---|---|---|
| P0 | Run three fresh scenarios with predicate `e == "stale"`: `ok("original")` passes unchanged with no predicate or handler call; `err("denied")` passes unchanged with trace `predicate:denied`; `err("stale")` at env `"cache7"` yields `ok("stale:cache7")` with trace `predicate:stale,handler:stale,fallback:cache7`. Assert empty trace before each run. | Predicate on success, eager/always-run handler, wrong error forwarded, wrong environment, skipped fallback action. |
| P0 | Matched `err("stale")`; fallback returns a different **also-matching** error, e.g. predicate accepts both `"stale"` and `"still-stale"`, handler returns `err("still-stale")`. Predicate and handler each run once, observed error is `"still-stale"`. Extend the existing handler-failure test. | Re-catching handler failure, replacing it with the original E. |
| P1 | Throw `Error("predicate-boom")` in predicate on typed failure (handler untouched); separately match, then throw `Error("handler-boom")` from handler factory. Each takes the native throw channel, with exact origin trace. | Treating callbacks' bugs as typed errors or predicate misses. |

Upstream: [`catchIf`](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L2993-L3009) uses [`findRecoverableError`](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L193-L200); [matched/unmatched predicate tests](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Effect.test.ts#L4110-L4131). Success bypass and nonrecursive recovery follow source; the pinned predicate block does **not** directly test them. The shared `env` and native channel observations are Effna adaptations. No `orElse`, refinement, or mixed-Cause contract here.

### 3. Retry budget (`retryOnce`)

| Priority | Input → required observation | Wrong implementation caught |
|---|---|---|
| P0 | Raw source logs env and selects a scripted outcome per invocation. Run at env `7`: `[ok(70)]` → `ok(70)`, trace `[7]`; `[err("busy"), ok(72)]` → `ok(72)`, trace `[7,7]`; `[err("first"),err("second"),ok(999)]` → `err("second")`, trace `[7,7]`. Empty traces at construction. Optionally reuse the wrapped failure/success script with independent source counters keyed by env `7` and `9` to detect a shared retry budget. | Extra run on success, re-awaiting same future instead of invoking source, wrong env/error, third attempt. |
| P0 | Attempt 1 logs entry, throws native `Error("retry-boom")`; attempt 2 would succeed. Observe exact native throw and attempts `1`. | Retrying on rejection instead of only a returned E. |
| P0 | Attempt 1 signals entry then waits on a gate; late release would make it return `err("busy")`. Cancel its owner while parked; independent observer sees **cancel**, never a `Result` nor `catch` path. Drain owned work and release the gate; attempts remain `1`. A non-cancelled control with the same gated source yields the scripted second-attempt success. | Cancellation translated to E or retried; cancelled owner's continuation resurrected by late completion; fixture never entered the source. |

Upstream: [`retry` / `retryOrElse`](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/schedule.ts#L48-L79) uses recoverable errors and re-enters the source; `retry` [hands exhaustion to `fail`](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/schedule.ts#L169-L176). Tests: [no retries on success and nonrecoverable defect](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Effect.test.ts#L1894-L1914) and [`recurs(3)` makes four attempts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Effect.test.ts#L2002-L2011). `retry(..., Schedule.recurs(1))` is a behavioral analogue, not a claim that `retryOnce` implements schedules. The cancellation probe adapts the **observer** pattern from the [clock example](../../../examples/retry-clock.zena), not its local retry implementation or injected clock.

### 4. Sequential partition

| Priority | Input → required observation | Wrong implementation caught |
|---|---|---|
| P0 | `[3,8,1,8,4]` at env `20`: odds return `ok(env+n)`, evens `err("bad:" + n)`. Trace separate `each:n`, `start:n:20`, `end:n`; before running it is empty. Hold the first item on a deterministic gate after `start:3:20`; at the parked checkpoint no later `each` or `start`, report pending. After release, exact per-item triples in input order; `passes=[23,21]`, `fails=["bad:8","bad:8","bad:4"]`. | Eager mapper construction, launching all actions and merely ordering final outputs, fail-fast on E, sorting, deduplicating or dropping outcomes. |
| P0 | `[1,2,3]` where 1 returns `err("ordinary")`, 2 throws `Error("item-2-boom")` **after** an await, and 3 would succeed. Observe exact native throw, no report, no factory or action for 3 even after draining. Use a separate case for a throw in `each(2)` itself if practical. | Treating thrown error as another row in `fails`, returning partial report, using an eager factory pass, or testing only synchronous throws. |
| P1 | `[]` → two empty buckets, no mapper calls. All-pass `[4,1]` and all-fail `[4,1]` → exact transformed entries in the correct bucket, other bucket empty. Re-run a nonempty description with different env; retained first report remains unchanged, second has only its own entries. | Empty-input special-case error, wrong buckets, report/bucket reuse across runs. |

Upstream: [`partition` = `forEach` of `result`, followed by array partition](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4812-L4833); [`forEachSequential` and default concurrency](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L5090-L5117). [Pinned tests](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Effect.test.ts#L1275-L1311) cover all-pass, all-fail, mixed and a concurrency option, **not** emptiness, gated sequencing or thrown abort in this block. The latter are source-derived cases with Effna's native-channel and `Report` assertions. No upstream tuple shape, index argument, arbitrary iterable, or concurrency option expected.

## False-green checks

- Require **exact** payload, branch and trace/count; an `if (let ...)` assertion without an `else` failure can silently accept the wrong branch. Put assertions *outside* the native observer's `try`; otherwise an assertion's own `Error` can stand in for the expected exception. Record `returned`, `threw` (unique error message), or `cancelled` separately; a resolved `(false, e)` is still `returned`. Do not use a string with the word “cancel” as a cancellation witness.
- Use a `Completer`/fixture gate and an entered signal, plus a scheduler checkpoint that gives premature work an opportunity to run, not sleeps. Handle cancellation from a sibling/uninterrupted observer with `cancel` separate from `catch` (see [owned teardown](../../../examples/owned-teardown.zena)). Observe the API future itself where possible: cancelling only a wrapper waiting on it can cancel the waiter while the API still runs. `isCompleted`, a task group's cancelled status, and a thrown message alone do not identify the API channel. Mark before/after release and join/drain test-owned work; no claim about arbitrary child teardown. If the fixture cannot distinguish the API future from a cancelled waiter, report the case unproven.
- For each change, run `zena test` and verify the new named tests ran. In a private run, flip one assertion after an awaited outcome and confirm a failure; for gate tests, check that a deliberately eager launcher (or early `each(2)` in a test-local stand-in) breaks the parked checkpoint, not just a timeout. Treat hangs, no discovered cases, or cancelled tests without the final assertions as failures to verify. Do not count a smoke example as an asserted test.
