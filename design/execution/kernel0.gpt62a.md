---
type: ArchitectureRecommendation
title: What runs an Effect in Zena?
description: Choose a continuation interpreter over nested futures, with Zena tasks as the suspension mechanism. Two differential witnesses bound the decision.
resource: /design/execution/kernel0.gpt62a.md
status: proposed
generated: { by: "model:openai/gpt-6.2-astra#high", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e084aeaf5ffefFWLM52d6lkZjN", title: Traced the three runtimes and ran deep-map and interrupted-cleanup witnesses }
  - { resource: "opencode://ses_e084447bbffeZMOFcT19UmsYvu", title: Verified the private runner's live handoff at real suspension }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md", title: Pinned upstream entry point }
  - { resource: "https://github.com/rektide/luffect/blob/2a44841d0ddc4f6652b87e529ed56b337aca382d/luffect/internal/effect.lua", title: Lua execution and unwind rules }
  - { resource: "https://github.com/elematic/zena/blob/7e040feb3c2d78aa2479640be43fb4dfecd51946/packages/website/src/reference/cancellation.md", title: Zena preview.1 scope binding and checkpoints }
---

# What runs an Effect in Zena?

**Build on a lazy, typed instruction value. Run it with a small Effna interpreter; use Zena tasks to wait.** A program describes work and can run twice. A fiber is one evaluation, with one current instruction, stack of continuations, context and eventual `Exit`. A `Future` is a receipt for *already-started* work. Use it to park and wake that evaluation and to observe completion. The distinction matters at unwind: an outer finalizer needs to see what happened *inside* the program, before any runner returns.

## Read the reference from the outside in

The [upstream guide](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md) starts with `gen`, typed errors, services and Schema. `yield*` is authoring syntax; the generator supplies the next effect. Follow one `flatMap` instead: [4.1.4 builds a continuation](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L1876-L1892). A [fiber loop](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L594-L786) evaluates the source, takes the next success or failure frame, and repeats. It bounds inline calls, can yield to the scheduler, and publishes its exit after owned children stop. A [callback](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L1207-L1275) can resume synchronously during registration or later from suspension; a latch makes the second resume inert. Neither a bind nor a generator yield implies a host task switch.

`Exit = Success(A) | Failure(Cause<E>)`. At this pin the cause carries a **flat sequence of reasons** (`Fail`, `Die`, `Interrupt`); [combination deduplicates](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/core.ts#L286-L345). An [`onExit` frame](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4271-L4304) masks ordinary interruption during cleanup, catches a throw *constructing* cleanup, and combines failed cleanup with a failed body. [Defect election](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L172-L200) means a body `Fail` mixed with a cleanup `Die` is not simply recoverable via typed `catch`: ordinary `Fail` reasons become `Die` (the internal `Done` sentinel is special). Compare [the pinned finalization tests](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Effect.test.ts#L3351-L3458), not a v3 Cause tree or an older port.

## Two experiments that change the choice

Luffect [turns primitives into the next primitive in a `while` loop](https://github.com/rektide/luffect/blob/2a44841d0ddc4f6652b87e529ed56b337aca382d/luffect/internal/effect.lua#L129-L330). The Lua fiber stores its own stack, pending interrupt, scheduler, suspension latch and observers. The public [Effna `Effect<A,E,R>`](../../packages/effna/src/internal/effect-type.zena) is `R -> Future<Result<A,E>>`: calling a closure starts it; success and typed failure are values, throw and cancellation belong to Zena. Subsequent work usually lives in a suspended native frame, not on a stack that Effna can walk.

1. **100,000 left-associated maps.** Effect `runSync` and Luffect `runSync` both return `100000`. Published Effna [`map`](../../packages/effna/src/effect.zena) runs 32, but the deep chain exits 1 with repeated Wasm frames before returning a value. The argument to `await effect(env)` has to **call** `effect` first. Zena executes that initial ramp immediately. Insert an actual pending microtask *before descent* every 32 maps, keeping the same callable API: Zena now returns `100000`. Depth alone does **not** disqualify futures. The repair here needs asynchronous turns for a pure answer, and knows the chain shape. It does not prove dynamic binds, failure unwinds or arbitrary user closures stack-safe.
2. **Park the body, interrupt it, hold release open, then fail release.** The independent observer is pending while cleanup is held on both systems. Upstream the outer `onExit` sees `[Interrupt, Die(close)]`; `Fiber.await` receives the same reasons. On Effna the worker's [`awaitExit`](../../packages/effna/src/exit.zena) returns `Interrupted`; `close` survives only in the caller-supplied [scope sink](../../packages/effna/src/scope.zena). Knowing when cleanup ended is different from carrying its outcome. The [NDJSON consumer](../../doc/consumer/ndjson.md) meets this split at a real descriptor. Also try *throwing while constructing* an `onExit` finalizer on `Effect.interrupt`: upstream's outer `onInterrupt` still runs. [Luffect's loop](https://github.com/rektide/luffect/blob/2a44841d0ddc4f6652b87e529ed56b337aca382d/luffect/internal/effect.lua#L670-L727) preserves `Interrupt,Die` for a **returned** `die` but for a **throw** gives only `Die`; the outer `onInterrupt` does not run. Its protected loop catches the throw after it has escaped the combining frame. Borrow the interpreter pattern, not that rule.

Reproduce from Effna's root (baseline `ad299f66`; [tool setup](../../conformance/README.md)). These are shape and ordering checks, not benchmarks:

```sh
W="$PWD/design/execution/witness"
E=~/archive/Effect-TS/effect  # clean packages/effect, HEAD 82904fe2
Z=conformance/.deps/zena/zena # official 0.0.2-preview.1
node "$W/reference.ts" "$E"   # Node 26.6.0 used here
(cd ~/src/luffect && lua "$W/luffect.lua") # HEAD 2a44841d
"$Z" run "$W/depth.zena" -- shallow
"$Z" run "$W/depth.zena" -- current # expected failure on preview.1
"$Z" run "$W/depth.zena" -- chunked
"$Z" run "$W/interrupt.zena"
ZENA="$Z" EFFECT_CHECKOUT="$E" node conformance/run.ts
```

The existing three conformance scenarios still match: typed short-circuit, exhausted retry, successful LIFO scope close. None asks what an outer handler sees after a failed release.

## Why not a better future encoding?

The strongest native alternative is a lazy `(RunState, R) -> Future<Exit<A,E>>` with chunked descent. Within that convention every wrapper can inspect its child's cause, run a masked release and return an enriched exit. Keep control in a live owner; isolate interruptible leaves in cancellable groups, translate their settlement via a separate completion cell, cancel **and drain**. This is feasible: [Effna already separates observer cancellation from worker cancellation](../../packages/effna/src/exit.zena), and [its acquisition and close](../../packages/effna/src/scope.zena) already protect registration and await the actual work. A native-cancelled continuation cannot turn its *own* unwinding into a returned composite value by changing `Result` to `Exit`, but another live task can. No expressivity impossibility follows.

Choose the interpreter because we want **synchronous evaluation until a real wait or budget yield, and one law for unwinding across all combinators**. A native design retains direct-style Zena and its compiler-typed async frames, attractive for shallow I/O workflows. To compete for this job it must coordinate where recursion breaks (including callbacks yielding more programs), which scope is safe to await in, pending interruption, restoration, and cause propagation at every wrapper boundary. A fused sync path with a `Done | More | Wait` protocol and stored pending binds is already the small interpreter in another encoding. Conversely the interpreter costs instruction/frame allocation, typed representation work and a more explicit native-call boundary; the probes measure no speed advantage. There is no evidence for a second event loop or Lua's host scheduler in Zena.

## Execution boundary

| Effna decides | Zena supplies |
|---|---|
| `Bind` pushes a success frame and enters its source; failure skips it. A fold selects a recovery frame; throws at user-code boundaries become defects. `OnExit` saves body exit, runs cleanup masked, combines, then continues unwinding. Context and mask restoration are frames on both paths. | Ordinary synchronous calls and data for one bounded step. A callback that never returns cannot be preempted by this design. |
| Fiber states running → parked → runnable or done; one driver at a time. Request interruption, retain it when masked, deliver at a safe boundary. Reserve one wakeup, ignore stale callbacks, and wait for teardown before publishing the stable exit to all observers. Keep the control task live during native cancellation. | A `Future`/`Completer`, microtask handoff, cancellable task groups, shields and joins. Start a native leaf **inside** its owned group; waiting in a shield is not starting work in one. Translate cancellation of the leaf into a reason; cancellation of a mere observer must not stop it. A cancelled host caller that owns the run requests interruption and shield-drains before propagating native cancellation. |
| Budget synchronous steps, choose when to yield, and resume at the saved instruction. The private [sync attempt](slice/kernel-builder0.gpt62s.md#sync-attempt-and-live-handoff) hands genuine suspension to a live fiber rather than secretly waiting or losing the run. | Schedule the next turn; clock/I/O actually wait here. Zena's [level-triggered checkpoints](https://github.com/elematic/zena/blob/7e040feb3c2d78aa2479640be43fb4dfecd51946/packages/website/src/reference/cancellation.md) and [group joins](https://github.com/elematic/zena/blob/7e040feb3c2d78aa2479640be43fb4dfecd51946/packages/website/src/reference/task-groups.md) remain host mechanisms. |

## Course from kernel to libraries

1. **Programs and outcomes.** Give construction and execution different types. Typecheck `Effect<A,E,R>` at construction; encapsulate heterogeneous frame storage (private box and typed continuation, if needed). An instruction is small enough to interpret in more than one runner. A lazy `fromNative` factory is the boundary for existing callable programs; converting a combined cause back to native `Result` is a deliberately lossy application policy.
2. **Lifetime and services.** Fiber owns evaluating/stopping/joining a run. Scope owns registered finalizers, atomic acquire/register, close-once and sequential LIFO drain with the closing exit; `forkIn` registers interrupt-and-await there. Context owns typed service keys/values; a fiber inherits a context snapshot, provision restores the previous one on unwind. Static `R` tracks requirements, not authority to cancel. Key representation and heterogeneous `E`/`R` typing are separate Zena problems; an interpreter does not solve them automatically.
3. **Libraries.** Build retry/schedule with loops and an injected Clock, timeout/race with supervised fibers, queues with interruptible waits that remove waiters, layers with scoped acquisition and per-build memoization. Then streams/channels can reuse backpressure, scope, and failure instead of inventing their own exit channel. Keep existing consumer and contract tests as gates, including acquisition cancellation cuts. See the [program](../port/atlas/strata/program.md) and [scope](../port/atlas/strata/scope.md) contracts for the next behaviors, not a requirement to port every module first.
4. **Parallel work.** Data, Option/Result, equality/hash, a Schema AST, pure bidirectional parsing and path-aware issues do not require fibers. A Schema describes *data*; its parser interprets that description. Serviceful/effectful transforms later produce Effect instructions; sync decode must detect genuine suspension. Keep that interface in view without waiting on concurrency to design [Schema](../port/atlas/strata/schema.md).

**First implementation milestone:** a private vertical slice, beside today's callable implementation. Start with `Succeed`, `FailCause`, `Sync/Suspend`, `Bind/Fold`, `OnExit` and one park/resume adapter, one run record and an external interrupt handle. Use one concrete service before generalizing Context. Pass the following checks before porting a library:

- Construct once, run twice; sequence `i32 → String` on the same run, skip the success callback on typed failure, and never recover a thrown defect as `E`. Run 100,000 pure binds/maps and dynamically suspended binds without host-stack growth proportional to depth; in sync mode count **zero native waits**. With a small async budget a peer makes progress.
- Interrupt a parked leaf, gate asynchronous failing cleanup, attempt a late resume. No early exit or double release. Outer handler and independent observer both receive `Interrupt,Die(close)` without a sink; throwing while constructing cleanup gives the same reasons. Cancelling just the observer leaves the worker runnable. Preserve the three existing differential traces through a slice or adapter when migrating those operations.

**What would reverse this:** a direct-style native prototype passing those same checks on the supported compiler, including synchronous completion, dynamic depth and the in-program outer handler, with less control state/code and no duplicated unwind logic in libraries. Compare allocation/throughput on a pure bind chain and an I/O-heavy consumer before using performance as a tie-breaker. The witnesses here tested today's implementation, one native depth repair and two reference interpreters; they did not establish feasibility or cost of a generic Zena frame stack. That is precisely the risk the first slice should retire.
