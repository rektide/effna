---
type: ArchitectureReview
title: Antigravity review of Effna’s Effect 4 parity
description: The complete Antigravity parity review, introduced with a worked example of why its callable-versus-interpreted distinction matters.
resource: /design/execution/reviews/effect-parity0.gpt62s.md
status: proposed
generated: { by: "model:openai/gpt-6.2-sol", at: 2026-11-28 }
updated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-28 }
sources:
  - resource: "urn:antigravity:session:d9e7df4f-afec-4588-b802-6a117cc7d387"
    title: November 28 Antigravity review — scope in txcript message 1, findings and recommendations in message 62
  - resource: "opencode://ses_ddbb6d889ffeupTiGZIDa0f2E9"
    title: Retrieved the complete final answer with txcript and contrasted the two Zena file checkers with upstream Effect usage
  - resource: /design/execution/layout0.gpt62a.md
    title: Existing Effna-to-Effect module crosswalk and proposed package switch
  - resource: /doc/scope.md
    title: Where callers find release errors after native cancellation
  - resource: /doc/consumer/ndjson.md
    title: Callable batch and interpreted one-file checks with real descriptor teardown
---

# Antigravity review of Effna’s Effect 4 parity

**Antigravity recommends making the interpreter the public `Effect`.** The reason is easiest to see when two things happen to the same file check: the caller stops the read, then cleanup reports a fault after closing the descriptor. Both implementations can preserve both facts. They differ in where a caller has to look.

## What “callable” means here

In the default `rektide:effna/effect` module, an effect **is a function**. Its [type definition](../../../packages/effna/src/internal/effect-type.zena) is `(env: R) => Future<Result<A, E>>`. Calling `check(env)` starts a run and gives you a native Zena future. If it returns normally, you get a value `A` or an expected error `E`. The future can also throw or be cancelled. In the file example, the observer sees native cancellation; the cleanup fault is in a [separate array](../../../doc/scope.md#what-the-caller-observes) the caller supplied when building the scoped check.

In `rektide:effna/program`, an effect **is a description that a runner executes**. You pass it to `runFutureExit(check, env)` instead of invoking it. The runner knows which cleanup is still owed and records what happened to the run. In the [one-file check](../../../doc/consumer/ndjson.md#one-file-program-with-a-real-descriptor), a live caller asks the program to stop. It gets one `Failure` *after close*, with two ordered reasons: `Interrupt` and `Die(closeError)`. No second place to check. Both APIs are lazy and both can use native futures for I/O. The distinction is who owns the run and reports its outcome.

**Why retire or isolate the callable API?** The two representations don’t compose directly, and they give different meanings to public names like `Effect` and `Exit`. The review argues that the names should have the upstream meanings while the package is still small. *Retire* means port its callers and remove the old representation. *Isolate* means keep working callable code available through an explicit legacy import while the main modules use the interpreter. There’s a practical reason for that option: the bounded NDJSON checker still uses callable effects; the interpreted proof covers one file. Replacing the default and deleting that working coverage are separate decisions.

## One application in upstream Effect and both Effna APIs

**`Program` occupies exactly the place that upstream calls `Effect`.** The [public module](../../../packages/effna/src/program.zena) literally exports `Effect as Program` from the interpreter. It doesn't import the callable `Effect`. Think of “program” as an ordinary noun upstream: a one-step read is an Effect; a whole application built from reads is also an Effect. There is no point where you promote an `Effect` into a higher-level `Program` in order to run it.

Take the job “open a file, count valid records, close the file.” Here are the call sites, with the I/O helpers abbreviated. In the TypeScript sketch `path` is an ordinary argument; both current Zena checkers instead use the path as their explicit environment.

```ts
// Upstream Effect 4: open, count and close each return an Effect.
const check = (path: string) => Effect.acquireUseRelease(
  open(path), file => count(file), (file, useExit) => close(file, useExit)
)
const one = check(path)                       // builds the description; no open yet
const exit = await Effect.runPromiseExit(one) // starts it and waits through close
```

| In the Zena application | Callable `effect` (default today) | Interpreted `program` (available today) |
| --- | --- | --- |
| Build a one-file check | `let one = checkFile(faults);` returns a function. `provideScoped` pairs the native scanner with acquisition and release. | `let one = checkOneFile();` returns a program value. `acquireUseRelease` pairs the same scanner with acquisition and release; `fromFutureResult` brings the native operations into the program. |
| Start it at the CLI | `let result = await one(path);` Calling the function starts the run. | `let exit = await runFutureExit(one, path);` As with upstream `runPromiseExit`, the runner starts the work. |
| Follow a successful check with another operation | Callable `flatMap` builds a function. When invoked, it calls the first function with `env`, awaits it, and calls the second on success. | Interpreted `flatMap` builds a `Bind` instruction. The fiber runs the first step and proceeds to the second on success. It retains the rest of the work and any cleanup on the same run. |

The [two file checkers](../../../integration/ndjson/check.zena) live ten lines apart. Both call `checkInput`, so the UTF-8 and line validation logic stays exactly where it was. What changes is the code around it: which type `checkOneFile` returns, who owns the open/use/close sequence, and what the caller awaits. The [upstream bracket comparison](../../../conformance/bracket-reference.ts) shows the corresponding use of `acquireUseRelease` and `runPromiseExit` at the pin.

**Where the split starts costing application authors:** suppose tomorrow's request is “check these files two at a time and report a bad file without skipping later files.” In [upstream Effect](../../../conformance/bounded-files-reference.ts), `Effect.forEach(paths, path => Effect.result(check(path)), { concurrency: 2 })` is itself an Effect. Returning an expected per-file error as a result lets the batch continue; defects and interruption still affect the batch. The CLI runs the batch once. Today's [Zena CLI](../../../integration/ndjson/main.zena) has a working `traverseBounded` that expects *callable* checks. You cannot hand it `checkOneFile()` and compose the two directly. Calling `runFutureExit` per file would start separate runs and give the batch `Exit` values instead of its expected `Result`s; that alone does not make the batch own those fibers or their cleanup.

The [proposed destination](../migration0.gpt62a.md#serial-slices-and-the-first-public-gate) is for a read, a check, and a batch to share one interpreted `Effect` type. Native futures still do the actual file I/O, and a runner still returns a native future to the CLI. Those are useful layers. Maintaining two incompatible answers to “what does `check(path)` return so I can compose it?” is the duplication. The one-file interpreted check works today; the interpreted bounded batch is the illustration of the destination.

## Full review from Antigravity

The text below is the complete final answer from `txcript view --from antigravity 'd9e7df4f-afec-4588-b802-6a117cc7d387#62'`. Only link destinations have been made portable. The priorities and bug diagnoses are the reviewer’s, not accepted changes or independently reproduced failures.

## Where You Are Today

The library core is ~2,370 LOC across 17 files in [packages/effna/src/](https://github.com/rektide/effna/tree/deca2fac7944bc9670bf93b2ce33512ab9be3bb1/packages/effna/src), and two things stand out immediately:

**What is genuinely strong (keep this):**
- **Verification discipline.** Live differential testing against pinned Effect 4.1.4 with a negative control ([conformance/runner.ts](https://github.com/rektide/effna/blob/deca2fac7944bc9670bf93b2ce33512ab9be3bb1/conformance/runner.ts)), compile-time negative typetests ([kernel-negative.ts](https://github.com/rektide/effna/blob/deca2fac7944bc9670bf93b2ce33512ab9be3bb1/packages/effna/typetest/kernel-negative.ts)), gated deterministic concurrency tests, and real descriptor tracing (`integration/ndjson`) give you a far stronger parity harness than most ports ever build.
- **The interpreted core ([kernel.zena](https://github.com/rektide/effna/blob/deca2fac7944bc9670bf93b2ce33512ab9be3bb1/packages/effna/src/internal/kernel.zena) + [outcome.zena](https://github.com/rektide/effna/blob/deca2fac7944bc9670bf93b2ce33512ab9be3bb1/packages/effna/src/internal/outcome.zena)) is the right foundation.** It closely mirrors Effect 4's actual runtime model: flat ordered `Cause<E>` with `Fail | Die | Interrupt`, two-way `Exit<A, E>`, a heap continuation stack (100k binds stack-safe), nominal `Effect<A, E, R>` with symbol-private constructors, `TypedSlot<T>` checked payload erasure for WasmGC, defect election in finalizers, and same-run sync-to-async handoff.

**The core structural issue: a split-brain package.**
Right now `rektide:effna` ships **two incompatible effect systems side by side**, and the *older, non-Effect* one owns 9 of 10 public exports (including `main: "effect"`):
- **Callable surface (~1,360 LOC):** `effect`, `collection`, `scope`, `layer`, `queue`, `semaphore`, `clock`, `schedule`, `exit` — built on `type Effect<A, E, R> = (env: R) => Future<Result<A, E>>`, a 4-way `Exit`, `ScopeCleanupError`, and mandatory caller-owned `cancelledReleases` fault sinks.
- **Interpreted surface (~1,010 LOC):** `program` — re-exports internal `Effect` as `Program` alongside its own 2-way `Exit`, `Cause`, `Fiber`, `StopController`, and runner in a single barrel.

Because you have been hardening *both* surfaces simultaneously, the repo is paying a heavy dual-contract tax (two incompatible `Exit` types, two error-widening names, `ADAPTED` conformance contracts specifically for callable workarounds, and ~15 design/architecture docs explaining which surface does what). If close upstream parity and structure is the goal, **tightening what you already have means resolving that split and fixing several foundational mismatches in the existing code before building anything else on top.**

---

## Suggested Changes to What You Already Have

### 1. Fix Foundational Mismatches Inside the Interpreted Kernel (`internal/kernel.zena`, `internal/outcome.zena`, `internal/run-future.zena`)

These are in the *good* core, so fixing them now prevents every future module from inheriting awkward signatures or subtle bugs:

1. **Stop baking `env: R` into `sync` and `suspend`.**
   - In [kernel.zena](https://github.com/rektide/effna/blob/deca2fac7944bc9670bf93b2ce33512ab9be3bb1/packages/effna/src/internal/kernel.zena#L147-L153), `sync` takes `(env: R) => A` and `suspend` takes `(env: R) => Effect<A, E, R>`.
   - Upstream ([Effect.ts](https://github.com/Effect-TS/effect/blob/584c9e090c744210543fae05d03ef1082a0f5489/packages/effect/src/Effect.ts#L1222-L1266)) — and even your own callable [effect.zena](https://github.com/rektide/effna/blob/deca2fac7944bc9670bf93b2ce33512ab9be3bb1/packages/effna/src/effect.zena#L22) — take zero-arg thunks `() => A` and `() => Effect<A, E, R>`.
   - This happened because `Run.env` ([kernel.zena](https://github.com/rektide/effna/blob/deca2fac7944bc9670bf93b2ce33512ab9be3bb1/packages/effna/src/internal/kernel.zena#L355)) is currently a fixed immutable field with no environment-reading or `Provide` instruction. Separate env access into an explicit primitive (e.g., `service`/`context` + a `Provide` frame that saves/restores `Run.env`) and restore zero-arg `sync` and `suspend`.

2. **Replace the bespoke `Bracket` + `EnterUse` instructions with `uninterruptibleMask`.**
   - [kernel.zena](https://github.com/rektide/effna/blob/deca2fac7944bc9670bf93b2ce33512ab9be3bb1/packages/effna/src/internal/kernel.zena#L85-L94) and [L415-L428](https://github.com/rektide/effna/blob/deca2fac7944bc9670bf93b2ce33512ab9be3bb1/packages/effna/src/internal/kernel.zena#L415-L428) hardwire two VM opcodes specifically for `acquireUseRelease`.
   - In upstream Effect ([internal/effect.ts](https://github.com/Effect-TS/effect/blob/584c9e090c744210543fae05d03ef1082a0f5489/packages/effect/src/internal/effect.ts#L4484-L4496)), `acquireUseRelease` is a 6-line derived combinator over `uninterruptibleMask`, `flatMap`, `onExit`, and `suspend`.
   - You already have `mask` and `RestoreMask` in `Run`. Promoting `uninterruptibleMask` (and `uninterruptible` / `interruptible`) to the kernel primitive shrinks the VM instruction set while giving you the exact upstream primitive that `Scope`, `Queue`, `Semaphore`, and `onExit` all share.

3. **Replace the two-boolean interrupt state (`#requested` / `#pending`) with an accumulated `_interruptedCause` + fix two unwind bugs.**
   - **Bug in `RestoreExit` ([kernel.zena](https://github.com/rektide/effna/blob/deca2fac7944bc9670bf93b2ce33512ab9be3bb1/packages/effna/src/internal/kernel.zena#L480-L484)):** Unlike `RestoreMask` ([L474-L479](https://github.com/rektide/effna/blob/deca2fac7944bc9670bf93b2ce33512ab9be3bb1/packages/effna/src/internal/kernel.zena#L474-L479)), `RestoreExit` restores `this.mask = frame.mask` without checking `this.mask == 0 && this.#requested`. If `#requested` is `true` while `#pending` was already cleared earlier (e.g., an interrupt was consumed inside a nested masked region), leaving `RestoreExit` back to `mask == 0` fails to re-arm delivery.
   - **Mismatch in `ContinueCause` ([kernel.zena](https://github.com/rektide/effna/blob/deca2fac7944bc9670bf93b2ce33512ab9be3bb1/packages/effna/src/internal/kernel.zena#L458-L463)):** Dropping `Fail`s on `this.#requested && this.mask == 0` doesn't append the interrupt cause right there if `#pending` was already cleared. Compare upstream `exitFailCause` ([internal/core.ts](https://github.com/Effect-TS/effect/blob/584c9e090c744210543fae05d03ef1082a0f5489/packages/effect/src/internal/core.ts#L647-L662)): upstream stores `_interruptedCause: Cause<never>?` on the fiber ([internal/effect.ts](https://github.com/Effect-TS/effect/blob/584c9e090c744210543fae05d03ef1082a0f5489/packages/effect/src/internal/effect.ts#L612-L633)), skips recovery frames while `fiber.interruptible`, drops `Fail`s only when a handler is actually skipped, and always merges `_interruptedCause` via `causeAddInterrupts`.
   - Moving `Run` from two booleans to `_interruptedCause: Cause<never>?` (plus a monotonic fiber ID) directly eliminates the state-desync class of bugs and gets you multi-interruptor tracking for free.

4. **Fix `fold`, `foldCause`, and `die` signatures/names.**
   - **Rename `fold` / `foldCause` → `matchEffect` / `matchCauseEffect`:** Neither `Effect.fold` nor `Effect.foldCause` exists in Effect 4 ([Effect.ts](https://github.com/Effect-TS/effect/blob/584c9e090c744210543fae05d03ef1082a0f5489/packages/effect/src/Effect.ts#L6125-L6200)).
   - **Unlock `fold` (`matchEffect`)'s output error type:** [kernel.zena](https://github.com/rektide/effna/blob/deca2fac7944bc9670bf93b2ce33512ab9be3bb1/packages/effna/src/internal/kernel.zena#L192-L197) locks both branches to `Effect<B, E, R>`, making it impossible to discharge `E` to `never` or map to `F`! Because `recoverTyped` either recovers the `Fail<E>` or elects all `Fail`s to `Die`, no `Fail<E>` ever escapes — typing it as `<A, B, E, F, R>(..., success: (a: A) => Effect<B, F, R>, failed: (e: E) => Effect<B, F, R>): Effect<B, F, R>` is already sound with `ContinueCause`.
   - **Make `die` generic:** [kernel.zena](https://github.com/rektide/effna/blob/deca2fac7944bc9670bf93b2ce33512ab9be3bb1/packages/effna/src/internal/kernel.zena#L143) restricts `die` to `Error`, even though `defect<T>` ([L34](https://github.com/rektide/effna/blob/deca2fac7944bc9670bf93b2ce33512ab9be3bb1/packages/effna/src/internal/kernel.zena#L34)) and `dieReason<T>` ([outcome.zena](https://github.com/rektide/effna/blob/deca2fac7944bc9670bf93b2ce33512ab9be3bb1/packages/effna/src/internal/outcome.zena#L88)) already accept arbitrary `T`.

5. **Clean up `runFutureExit` and drop global mutable policy state.**
   - [run-future.zena](https://github.com/rektide/effna/blob/deca2fac7944bc9670bf93b2ce33512ab9be3bb1/packages/effna/src/internal/run-future.zena#L20-L22) currently takes **6 positional parameters** (`p, env, budget = 256, signal = null, onFiberStart = null, hookErrorPolicy = defaultHookErrorPolicy`), forcing callers to pass internal scheduler `budget` (`256`) just to supply a `StopSignal`, and introduces a process-global mutable `var defaultHookErrorPolicy` ([L9-L16](https://github.com/rektide/effna/blob/deca2fac7944bc9670bf93b2ce33512ab9be3bb1/packages/effna/src/internal/run-future.zena#L9-L16)).
   - Upstream ([Effect.ts](https://github.com/Effect-TS/effect/blob/584c9e090c744210543fae05d03ef1082a0f5489/packages/effect/src/Effect.ts#L9930-L9933)) passes an options record (`RunOptions`) and has no global hook-policy toggle. Switching to a `RunOptions` record (and exporting `runFork`, since `kernel.zena` already implements `fork` at [L596](https://github.com/rektide/effna/blob/deca2fac7944bc9670bf93b2ce33512ab9be3bb1/packages/effna/src/internal/kernel.zena#L596)) cleans up every call site and removes global mutable state.

---

### 2. Align Package Layout & Module Boundaries with Upstream Effect 4

Your own [layout0.gpt62a.md](https://github.com/rektide/effna/blob/deca2fac7944bc9670bf93b2ce33512ab9be3bb1/design/execution/layout0.gpt62a.md) already sketches a strong crosswalk, but the shipped package in [packages/effna/zena-package.json](https://github.com/rektide/effna/blob/deca2fac7944bc9670bf93b2ce33512ab9be3bb1/packages/effna/zena-package.json) hasn't acted on it yet:

| Current Effna export | Upstream Effect 4 home | Alignment issue to fix |
| --- | --- | --- |
| `program` ([program.zena](https://github.com/rektide/effna/blob/deca2fac7944bc9670bf93b2ce33512ab9be3bb1/packages/effna/src/program.zena)) | `Effect.ts`, `Cause.ts`, `Exit.ts`, `Fiber.ts` | Kitchen-sink barrel mixing `Program`, `Exit`, `Cause`, `Reason`, `Fiber`, `StopController`, and runners; also renames `Effect` → `Program`. Split into `cause`, `exit`, `fiber`, `effect` (or `program` only while migrating). |
| `exit` ([exit.zena](https://github.com/rektide/effna/blob/deca2fac7944bc9670bf93b2ce33512ab9be3bb1/packages/effna/src/exit.zena)) | `Exit.ts` + `Fiber.ts` | Squatted by a callable-only 4-way `Exit` + native `awaitExit`, creating a name collision with the real 2-way `Exit` in `outcome.zena`. |
| `collection` ([collection.zena](https://github.com/rektide/effna/blob/deca2fac7944bc9670bf93b2ce33512ab9be3bb1/packages/effna/src/collection.zena)) | `Effect.ts` (`partition`, `forEach`) | Not an upstream module, and its functions return raw `(env: R) => Future<...>` instead of `Effect` — breaking composability with `flatMap`/`map`/`scoped`. |
| `layer` ([layer.zena](https://github.com/rektide/effna/blob/deca2fac7944bc9670bf93b2ce33512ab9be3bb1/packages/effna/src/layer.zena#L159-L241)) | `Layer.ts` vs `ManagedRuntime.ts` | `Application` + `startIn` is an eager `ManagedRuntime` living inside `layer.zena`. Separate runtime lifecycle from `Layer` recipes. |
| `TimeoutError` ([effect.zena](https://github.com/rektide/effna/blob/deca2fac7944bc9670bf93b2ce33512ab9be3bb1/packages/effna/src/effect.zena#L179)) | `Cause.ts` ([Cause.ts](https://github.com/Effect-TS/effect/blob/584c9e090c744210543fae05d03ef1082a0f5489/packages/effect/src/Cause.ts)) | Effect 4 consolidated standard runtime errors (`TimeoutError`, `Done`, `NoSuchElementError`, `UnknownError`, `IllegalArgumentError`) into `Cause`. |
| `outcome.zena` helpers ([outcome.zena](https://github.com/rektide/effna/blob/deca2fac7944bc9670bf93b2ce33512ab9be3bb1/packages/effna/src/internal/outcome.zena)) | `Cause.ts` & `Exit.ts` | Missing `Cause.empty` (even though `combine` handles `length == 0`) and standard constructors (`Cause.fail`, `Cause.die`, `Cause.interrupt`, `Exit.succeed`, `Exit.fail`, `Exit.failCause`, `Exit.die`, `Exit.interrupt`); `mapFail` should be `Cause.map`; `causeFromReasons` → `Cause.fromReasons`; `failReason`/`dieReason` → `makeFailReason`/`makeDieReason`. |

**Recommendation on the dual-API split itself:** Because you only have ~1,360 LOC on the callable side and no external published users yet (`version: 0.1.0`, local path deps), **now is the cheapest moment you will ever have to stop treating the callable representation as the default API.** If you want to keep the callable experiments runnable as historical reference while migrating, quarantine them (e.g., under a `legacy/` subpath or a tag/branch) and let `effect`, `cause`, `exit`, and `fiber` belong cleanly to the interpreted core — rather than letting `rektide:effna/program` harden into a permanent parallel universe.

---

### 3. Structural Drift in the Existing Higher-Level Modules

Even within the small surface already implemented, four existing modules have shapes that diverge from Effect 4 in ways that will resist parity later:

1. **`schedule.zena` exposes raw fields instead of a step abstraction.**
   - [schedule.zena](https://github.com/rektide/effna/blob/deca2fac7944bc9670bf93b2ce33512ab9be3bb1/packages/effna/src/schedule.zena#L4-L9) makes `limit: i32` and `delayMs: i32` public fields on `Schedule`, and [effect.zena](https://github.com/rektide/effna/blob/deca2fac7944bc9670bf93b2ce33512ab9be3bb1/packages/effna/src/effect.zena#L149-L176) inspects them directly.
   - Upstream ([Schedule.ts](https://github.com/Effect-TS/effect/blob/584c9e090c744210543fae05d03ef1082a0f5489/packages/effect/src/Schedule.ts#L55-L85)) defines `Schedule` as a composable step machine (`fromStep` / `toStep`). Keeping `limit`/`delayMs` private behind an opaque step function now lets `recurs`, `spaced`, and `max` keep working while leaving room for `exponential`, `fixed`, `jittered`, and predicates without breaking `Schedule`.
2. **`clock.zena` and `effect.zena` use raw `i32` milliseconds and omit time-reading from `Clock`.**
   - `clock.zena` already imports `milliseconds` from `zena:time` ([clock.zena](https://github.com/rektide/effna/blob/deca2fac7944bc9670bf93b2ce33512ab9be3bb1/packages/effna/src/clock.zena#L3)), yet exposes raw `delayMs: i32` across `Clock.sleep`, `sleep`, `Schedule.spaced`, and `TimeoutError` (capping durations at ~24.8 days and diverging from both Effect's `Duration` and Zena's `zena:time`).
   - Also, upstream `Clock` ([Clock.ts](https://github.com/Effect-TS/effect/blob/584c9e090c744210543fae05d03ef1082a0f5489/packages/effect/src/Clock.ts#L55-L90)) exposes `currentTimeMillis` / `monotonicTimeNanos` in addition to `sleep` (currently `TestClock.now()` is only on the driver, not on `Clock`), and `sleep` lives on `Effect`, not `Clock`.
3. **`queue.zena` invents `TakeStop` instead of Effect 4's `Queue<A, E>` + `Cause.Done`.**
   - In Effect 4 ([Queue.ts](https://github.com/Effect-TS/effect/blob/584c9e090c744210543fae05d03ef1082a0f5489/packages/effect/src/Queue.ts#L317), [L1067](https://github.com/Effect-TS/effect/blob/584c9e090c744210543fae05d03ef1082a0f5489/packages/effect/src/Queue.ts#L1067), [L1513](https://github.com/Effect-TS/effect/blob/584c9e090c744210543fae05d03ef1082a0f5489/packages/effect/src/Queue.ts#L1513)), `Queue` is parameterized by `<A, E>`, `end` completes with `Cause.Done`, and `shutdown` interrupts takers. [queue.zena](https://github.com/rektide/effna/blob/deca2fac7944bc9670bf93b2ce33512ab9be3bb1/packages/effna/src/queue.zena#L6) hardcodes `enum TakeStop { Done, Shutdown }` into `take`'s error channel, which is already forcing an `ADAPTED` divergence in conformance.
4. **`scope.zena` and `layer.zena` leak callable-era workarounds into public types.**
   - `cancelledReleases: GrowableArray<Error>` is threaded through `scoped`, `provideScoped`, `runScoped`, and `startIn` solely because Zena native cancellation cannot carry a combined `Cause` — a limitation the interpreted kernel already solves.
   - `scope.zena` keeps `make`/`close`/`addFinalizerExit` private, rejects late acquisition instead of matching `IC-SCOPE-LATE` (run release immediately with saved close exit), and omits the closing `Exit` from its `release` callback.
   - `layer.zena` adds `Layer.resource` and `Layer.runScoped`, which don't exist in upstream `Layer.ts` (upstream composes `Layer.effect` with `Effect.acquireRelease` and builds via `Effect.provide` / `Layer.build`).
   - Minor consistency fix: unify `flatMapUnion` ([effect.zena](https://github.com/rektide/effna/blob/deca2fac7944bc9670bf93b2ce33512ab9be3bb1/packages/effna/src/effect.zena#L74)) vs `flatMapWiden` ([kernel.zena](https://github.com/rektide/effna/blob/deca2fac7944bc9670bf93b2ce33512ab9be3bb1/packages/effna/src/internal/kernel.zena#L216)) and remove non-upstream aliases like `retryOnce` / `provideFrom` once callers switch.

---

### 4. Repo Hygiene & Pin Alignment

- **Upstream pin vs local checkout:** [conformance/runner.ts](https://github.com/rektide/effna/blob/deca2fac7944bc9670bf93b2ce33512ab9be3bb1/conformance/runner.ts#L16-L17) pins Effect **4.1.4** (`82904fe2`), while [~/a/Effect-TS/effect](https://github.com/Effect-TS/effect/tree/584c9e090c744210543fae05d03ef1082a0f5489) is at **4.1.7** (`584c9e09`). Core `Cause`/`Exit`/`Effect` semantics are stable between them, but note the mismatch if you point `EFFECT_CHECKOUT` at `~/a/Effect-TS/effect`.
- **Doc-to-code ratio:** There are ~25+ markdown docs across `doc/` and `design/` carrying detailed caveats about the callable vs interpreted split. Once you collapse onto one runtime representation and split `program.zena` into `effect`/`cause`/`exit`/`fiber`, you can delete most of those dual-runtime disclaimers and keep the entry docs (`README.md`, `doc/architecture/README.md`) much crisper.
- **Uncommitted diff:** [packages/effna/zena-package.json](https://github.com/rektide/effna/blob/deca2fac7944bc9670bf93b2ce33512ab9be3bb1/packages/effna/zena-package.json) currently has an uncommitted pretty-print edit; also keep in mind its `"tests": "test/*_test.zena"` glob only discovers top-level test files if you later mirror upstream's nested test directories.

---

### Priority Order for Improving What You Have Now

If you want the cleanest, highest-leverage cleanup before adding anything new:
1. **Harden the interpreted kernel's shape** (`sync`/`suspend` zero-arg thunks + explicit env/provide, `uninterruptibleMask` replacing `Bracket`/`EnterUse`, `_interruptedCause` fixing the `RestoreExit` / `ContinueCause` bugs, generic `die`, `matchEffect`/`matchCauseEffect` with `E -> F`, options-record `runFutureExit` + exported `runFork`, drop global `defaultHookErrorPolicy`).
2. **Split `program.zena` into upstream-shaped `cause`, `exit`, `fiber`, `effect` modules** and align `Cause`/`Exit` constructors (`empty`, `fail`, `die`, `interrupt`, `fromReasons`, `map`, `TimeoutError` in `cause`).
3. **Decide the fate of the callable surface now** (quarantine or replace) so `rektide:effna/effect` and `rektide:effna/exit` aren't permanently occupied by the superseded representation, and drop the `cancelledReleases` sink / `collection.zena` raw-Future signatures as those modules align.
