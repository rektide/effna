---
type: Guide
title: Using Effect in Effna
description: Compose lazy typed programs, own their runs, and observe complete failure causes.
resource: /doc/effect.md
status: exploratory
generated: { by: "model:openai/gpt-6.2-sol#high", at: 2026-11-20 }
updated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-30 }
sources:
  - { resource: "opencode://ses_dd5fbadfeffe4wdIC6RZwr3hd6", title: Migrated the runner, bracket and native examples to typed services }
  - { resource: "opencode://ses_dd62f7325ffe2qAA1RoXHITxbG", title: Verified fresh self-stop and changed-channel matchers against pinned Effect and the staged Effna package }
  - { resource: "opencode://ses_ddbb6d889ffeupTiGZIDa0f2E9", title: Compared direct mask and restore operations and used them to derive the resource bracket }
  - resource: "opencode://ses_dde9ce34affeSRMhAPF0x9FgZc"
    title: Ported the lexical bracket and verified use construction, release and caller observation at gated cuts
  - resource: "opencode://ses_ddecdebc9ffeNo3QZnoQ3mREzX"
    title: Verified post-slice signal order and the synchronous hook-throw boundary against pinned Effect
  - resource: "opencode://ses_df55df372ffe0n4y1lkV3vMbc2"
    title: Compared external stop with pinned Effect and added global and per-run policies for start hook errors
  - resource: "opencode://ses_e07eeef43ffe7Pq54HADElYJiS"
    title: Exposed the final Program facade and verified it through the public retry example and tests
  - resource: /design/execution/program-core0.gpt62a.md
    title: Shared interpreter rules for typed recovery, complete causes, widening, capture, and replay
---

# Using Effect in Effna

Import `Effect<A,E,R>` from `rektide:effna`. It describes a success type `A`, typed error `E`, and required services `R`. A runner takes a [Context](context.md) containing those services. Building and composing a description does not start it. Use `sync` for synchronous work, `suspend` for lazy construction, and `fromFutureResult(() => …)` for a native operation. Give `fromFutureResult` a factory that starts the operation when called and returns the actual future through cleanup; it does not supervise detached work.

Run [the one-retry example](../examples/retry.zena) with `zena run examples/retry.zena`. `catchIf` checks the first `Fail` and, on `busy`, resumes with the original description once. A predicate miss keeps the whole cause intact; a `Die` skips typed recovery and retags any `Fail` reasons as defects. `mapError` instead maps every `Fail`, and `flatMapWiden` takes explicit injections from each branch's error type into one common type.

The root entry and `/effect` export the same type. Both `sync` and `suspend` take zero-argument thunks.

## Handle or replace typed failures

Use `matchEffect(p, {onSuccess, onFailure})` when both branches return effects. The success callback sees `A`, and the failure callback sees the first `Fail<E>`. Both return `Effect<B,F,R>`, so you can discharge `E` to `never` or replace it with an unrelated `F`. A defect bypasses the typed handler and retags any `Fail` reasons as defects; a recorded `Interrupt` does not block recovery of a `Fail`. `never` rules out typed failure, not defects or interruption. `catchIf` keeps `E` because a predicate miss can still return the original cause.

```zena
import {Effect, matchEffect, succeed} from 'rektide:effna';

function defaultCount(p: Effect<i32, String, never>): Effect<i32, never, never> {
  return matchEffect<i32, i32, String, never, never>(p, {
    onSuccess: (n: i32): Effect<i32, never, never> => succeed<i32, never, never>(n),
    onFailure: (_: String): Effect<i32, never, never> => succeed<i32, never, never>(0),
  });
}
```

`matchCauseEffect` uses the same named fields, but its `onFailure` receives the complete `Cause<E>`. Neither matcher handles an active interrupt while interruptible. These are the data-first replacements for `fold` and `foldCause`; the old exports are removed. Unlike upstream's overloads, Effna exposes only the data-first call and requires both branches to agree on `B`, `F` and `R`. On Zena preview.1, write the type arguments for an inline handler record as above. A separately bound record with annotated callbacks can infer them, as in the [staged caller](../conformance/base-probe.zena).

## Close one handle before returning

For lower-level ownership code, use `uninterruptibleMask(restore => …)` to protect registration and `restore.apply(p)` for work that should inherit the caller’s interruptibility. This is the Zena spelling of upstream `restore(p)`: inside an already protected caller it leaves `p` protected. `interruptible(p)` explicitly enables delivery, `uninterruptible(p)` postpones it, and `interruptibleMask` provides the reverse region with a restore handle. Restoration also runs on failure. A pending stop can survive successful local recovery in cleanup; see the [paired mask traces](../conformance/mask-reference.ts). The bracket below is derived from these controls.

Use `acquireUseRelease` when one effect owns the handle for exactly one use. For example, give a file check lazy open, count and close operations. The caller gets the count only after close finishes. The [one-file checker](../integration/ndjson/check.zena) reads a path service at both open and release; a caller that already has the path can capture it directly:

```zena
import {Result} from 'zena:core';
import {Exit} from 'rektide:effna/exit';
import {Effect, acquireUseRelease, fromFutureResult} from 'rektide:effna/effect';

function checkFile(path: String, open: (path: String) => Future<Result<i32, String>>,
    count: (fd: i32) => Future<Result<i32, String>>,
    close: (fd: i32) => Future<Result<null, String>>): Effect<i32, String, never> {
  return acquireUseRelease<i32, i32, String, never>(fromFutureResult<i32, String, never>(() => open(path)),
    (fd: i32) => fromFutureResult<i32, String, never>(() => count(fd)),
    (fd: i32, used: Exit<i32, String>) => fromFutureResult<null, String, never>(() => close(fd)));
}
```

Failed acquisition calls neither callback. Once acquired, the handle is released exactly once, even if constructing the use effect throws. **Start work inside the returned effect:** a stop requested during open still allows the use factory to be called, but can prevent `count(fd)` from running. An enclosing masked finalizer keeps use masked as well. Release sees the use `Exit` and runs protected; stop can wait indefinitely for a close that does not finish.

Choose one `E` and one `R` for all three Programs; use `mapError` to inject distinct typed errors into a common type. A close failure can fail the check even after a successful count. If both use and release fail, inspect the resulting reasons as below. [Gated examples and exact exits](../design/execution/scope-bracket0.gpt62a.md#acceptance-and-evidence).

## Observe the whole cause

`await runFutureExit(p, env)` returns the two-way `Exit<A,E>`: `Success<A>.value` or `Failure<E>.cause`. Iterate `cause.length` and `cause.reason(i)` in order. `Fail<E>.error` is typed; `Die.defect.read<T>()` tries to read the payload at the **exact declared type** used when it was stored. Thrown Zena errors are stored as `Error`; `dieReason<Base>(value)` must be read as `Base`, not the runtime subclass. A failure retagged as `Die` retains its payload at its declared error type. A wrong type returns `(false, null)`, not a cast. `Interrupt` records interruption.

```zena
import {Die, Fail, Interrupt} from 'rektide:effna/cause';
import {Failure} from 'rektide:effna/exit';
import {Effect, runFutureExit} from 'rektide:effna/effect';
import {empty} from 'rektide:effna/context';

async function report(p: Effect<i32, String, never>): Future<void> {
  let answer = await runFutureExit(p, empty());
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

Inside a program, use `matchCauseEffect` for the complete cause or `exit(p)` to capture the outcome as a value. `fromExit` replays that value without rerunning the original body or its release. `onExit` runs release before publication; a failed body and a dying release can both be retained, with typed failures retagged as defects. Import `Exit`, `Success`, and `Failure` from `rektide:effna/exit`; import reason types from `rektide:effna/cause`.

`combine` is the ordered union of two nonempty causes: it keeps the first equal reason; an empty cause is an identity. It does not elect defects. `mapFail` maps all typed reasons without deduplication. Equality uses reason tags and Zena equality at the payload's construction type (primitives and strings by value, ordinary objects by identity unless they define equality), and interrupt IDs if present. It is not general deep equality. There are no cause annotations or upstream `Done` exemption yet.

## Own the run, or just observe it

For the implementation, see the [runner and stop-registration diagram](architecture/README.md#external-stop-start-attach-finish).

**The future returned by `runFutureExit` is the drain boundary.** On native cancellation the runner interrupts its fiber and keeps that future pending through the native operation and its releases. The future then settles **natively cancelled**, so even an independent waiter on it does not receive an `Exit` value. Cancelling only an independent waiter leaves the runner alone. An active interrupt bypasses in-program recovery and capture while releases still run; an `Interrupt` reason in a captured or replayed cause is data, not a new interrupt request.

If a `TaskGroup` must wait for cleanup, register the actual future: `group.spawn(() => runFutureExit(p, env))`. In `group.spawn(async () => await runFutureExit(p, env))`, the extra async frame can unwind first: `group.join()` can finish while a release still uses a borrowed resource. An adapter that needs its own resource-dependent `finally` should retain `running = runFutureExit(...)`, and in its `cancel` clause shield-await **that same `running` future** before teardown. The [adapter tests](../packages/effna/test/effect-future-adapter_test.zena) show both forms with release held open.

For a synchronous attempt with an explicit handle on suspension, use `runSyncAttempt`. It returns `SyncExit` inline or an `AsyncHandoff` carrying the same live run, not a restart. The caller owns that handoff: await `fiber.awaitExit()` to completion, or call `fiber.interrupt()` and await it from a non-cancelled observer to drain and read the exit. Cancelling only an `awaitExit()` observer does not interrupt the fiber.

### Stop work and read its exit

Keep a `StopController` with the code that decides when work should stop. Pass its read-only `signal` as the fourth argument to `runFutureExit`. One controller can stop several runs. The call to `stop()` requests interruption; await each run's future to wait for release and read the outcome.

```zena
import {Exit} from 'rektide:effna/exit';
import {Effect, StopController, runFutureExit} from 'rektide:effna/effect';
import {empty} from 'rektide:effna/context';

function stopAfterStart(p: Effect<i32, String, never>): Future<Exit<i32, String>> {
  let controller = new StopController();
  let running = runFutureExit(p, empty(), 256, controller.signal);
  controller.stop();
  return running; // Preserve the runner's drain boundary for the caller.
}
```

Like [Effect's external abort signal](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L5778-L5802), the signal is consulted **after the first budgeted slice**. A run that finishes within that slice keeps its exit, even if `stop()` was called before the run started. If work is still live, a stopped signal interrupts it. A small budget can yield before any user callback runs. The stop is sticky; use a new controller for a fresh group. A live caller receives the terminal `Exit`, including any release defect, only after teardown. A late stop cannot change a completed exit.

**Live means the driver has not committed its terminal outcome.** An accepted native result may still be waiting for the operation to settle and the driver to consume it. Stopping in that window can interrupt the run. For the upstream comparison, [the same-turn witness](../design/execution/witness/host-interrupt-reference.ts) distinguishes an immediate `Effect.callback` resume from resolving a native Promise wrapped by `Effect.promise`. One run takes one signal. A pre-stopped signal does not refuse admission before work starts.

If a running interruptible callback makes the first stop request synchronously, the driver discards its return or throw before continuing. The callback itself still runs to completion or throws; interruption does not roll back its side effects. This is distinct from a stop pending through a masked callback, or a fault while draining native work or release. Those faults can survive in the ordered cause. See the [paired self-stop cases](../conformance/README.md#what-is-compared).

An already-cancelled native owner starts no work. If native cancellation arrives during external-stop cleanup, the actual runner future still drains and exits by native cancellation. The [paired runner checks](../conformance/README.md#what-is-compared) exercise external stop with a live owner.

### Keep a handle to one check

Pass a synchronous `onFiberStart` as the optional fifth argument when the host needs to address a single run. For example, give each file check its own stop button even if several checks share the same signal:

```zena
import {Exit} from 'rektide:effna/exit';
import {Fiber} from 'rektide:effna/fiber';
import {Effect, StopSignal, runFutureExit} from 'rektide:effna/effect';
import {empty} from 'rektide:effna/context';

final class CheckButton {
  var handle: Fiber<i32, String>? = null;

  start(p: Effect<i32, String, never>, signal: StopSignal?): Future<Exit<i32, String>> {
    return runFutureExit(p, empty(), 256, signal, (fiber: Fiber<i32, String>): void => {
      this.handle = fiber;
    });
  }

  stop(): void {
    let fiber = this.handle;
    if (fiber != null) { fiber.interrupt(); }
  }
}
```

Use a fresh button per run. A check that finishes in its first slice installs no listener and leaves `handle` null. If the first slice parks or exhausts its budget, the runner calls the hook **once**, after attaching the live signal or delivering an already-requested stop. The hook receives the running fiber; it can be unwinding already. Pass `null` for the signal to use just the hook. If the hook returns normally, the returned future owns the drain even if you keep the handle to observe or interrupt the same run later.

### Choose what happens if the start hook throws

**`HookErrorPolicy.Propagate` is the built-in default**, matching [Effect's `runPromiseExit`](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L5859-L5873). Catch the original host error around the call itself: no future is returned and the fiber stays live. Save the handle before fallible hook code if you need to observe or interrupt that run later.

With **`HookErrorPolicy.InterruptAndDrain`**, the same call returns a future. The runner requests interruption and the future fails with the original hook error after cleanup finishes. The saved fiber still reports its own exit. If the native owner is cancelled during cleanup, the runner drains and propagates native cancellation as usual.

```zena
import {HookErrorPolicy, runFutureExit, setDefaultHookErrorPolicy} from 'rektide:effna/effect';

// At application startup, choose the default for this instance of the package.
setDefaultHookErrorPolicy(HookErrorPolicy.InterruptAndDrain);

// Use the configured default, or override it for a particular run.
let a = runFutureExit(p, env, 256, signal, onStart);
let b = runFutureExit(p, env, 256, signal, onStart, HookErrorPolicy.Propagate);
```

The sixth argument takes precedence. Omitting it captures the current default at call entry; even a change made inside the hook affects only later calls. `setDefaultHookErrorPolicy` returns the previous value for restoration. Prefer the per-run setting for concurrent callers that want different behavior.
