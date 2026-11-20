---
type: Guide
title: Interpreted programs in Effna
description: Compose lazy typed programs, own their runs, and observe complete failure causes.
resource: /doc/program.md
status: exploratory
generated: { by: "model:openai/gpt-6.2-sol#high", at: 2026-11-20 }
sources:
  - resource: "opencode://ses_e07eeef43ffe7Pq54HADElYJiS"
    title: Exposed the final Program facade and verified it through the public retry example and tests
  - resource: /design/execution/program-core0.gpt62a.md
    title: Shared interpreter rules for typed recovery, complete causes, widening, capture, and replay
---

# Interpreted programs in Effna

Import `Program<A,E,R>` from `rektide:effna/program`. It describes a success type `A`, typed error `E`, and explicit environment `R`. Building and composing a description does not start it. Use `sync` for synchronous work, `suspend` for lazy construction, and `fromFutureResult(env => …)` for a native operation. Give `fromFutureResult` a factory that starts the operation when called and returns the actual future through cleanup; it does not supervise detached work.

Run [the one-retry example](../examples/retry.zena) with `zena run examples/retry.zena`. `catchIf` checks the first `Fail` and, on `busy`, resumes with the original description once. A predicate miss keeps the whole cause intact; a `Die` skips typed recovery and retags any `Fail` reasons as defects. `mapError` instead maps every `Fail`, and `flatMapWiden` takes explicit injections from each branch's error type into one common type.

This is an opt-in entry, not a default switch. `rektide:effna` and `rektide:effna/effect` still export callable `Effect<A,E,R>`; existing Scope, Layer, and scheduled retry consumers have not moved to `Program`.

## Observe the whole cause

`await runFutureExit(p, env)` returns the two-way `Exit<A,E>`: `Success<A>.value` or `Failure<E>.cause`. Iterate `cause.length` and `cause.reason(i)` in order. `Fail<E>.error` is typed; `Die.defect.read<T>()` tries to read the payload at the **exact declared type** used when it was stored. Thrown Zena errors are stored as `Error`; `dieReason<Base>(value)` must be read as `Base`, not the runtime subclass. A failure retagged as `Die` retains its payload at its declared error type. A wrong type returns `(false, null)`, not a cast. `Interrupt` records interruption.

```zena
import {Die, Fail, Failure, Interrupt, Program, runFutureExit} from 'rektide:effna/program';

async function report(p: Program<i32, String, null>): Future<void> {
  let answer = await runFutureExit(p, null);
  if (answer is Failure<String>) {
    for (var i = 0; i < answer.cause.length; i += 1) {
      let reason = answer.cause.reason(i);
      if (reason is Fail<String>) { console.log(reason.error); }
      else if (reason is Die) {
        if (let (true, defect) = reason.defect.read<Error>()) { console.log(defect.message); }
        else if (let (true, text) = reason.defect.read<String>()) { console.log(text); }
        else { console.log('defect of an unknown declared type'); }
      } else if (reason is Interrupt) { console.log('interrupted'); }
    }
  }
}
```

Inside a program, use `foldCause` for the complete cause or `exit(p)` to capture the outcome as a value. `fromExit` replays that value without rerunning the original body or its release. `onExit` runs release before publication; a failed body and a dying release can both be retained, with typed failures retagged as defects. The separate [`rektide:effna/exit`](exit.md) observer takes an already-started native worker future and reports one of four outcomes (`Success`, `Failure`, `Defect`, `Interrupted`), not a combined cause.

`combine` is the ordered union of two nonempty causes: it keeps the first equal reason; an empty cause is an identity. It does not elect defects. `mapFail` maps all typed reasons without deduplication. Equality uses reason tags and Zena equality at the payload's construction type (primitives and strings by value, ordinary objects by identity unless they define equality), and interrupt IDs if present. It is not general deep equality. There are no cause annotations or upstream `Done` exemption yet.

## Own the run, or just observe it

`runFutureExit` owns one run in the task that starts it. Cancelling that task interrupts the run, drains the native operation and its releases, and then propagates **native cancellation**, not an `Exit` value. Cancelling another task that merely awaits the returned future doesn't stop the owner. An active interrupt bypasses in-program recovery and capture while releases still run; an `Interrupt` reason in a captured or replayed cause is data, not a new interrupt request.

When you need to request interruption and then read the completed cause, use `runSyncAttempt`. It returns `SyncExit` inline or an `AsyncHandoff` carrying the same live run, not a restart. The caller owns that handoff: await `fiber.awaitExit()` to completion, or call `fiber.interrupt()` and await it from a non-cancelled observer to drain and read the exit. Cancelling only an `awaitExit()` observer does not interrupt the fiber.
