---
type: ArchitectureReview
title: "External stop: keep the narrow base and pin the live window"
description: "Independent review of the stop event base at 61f417e5 and its guide at 3339b254, across broadcast, order, ownership, drain, retirement and faults, with stable diagram boundaries."
resource: /design/execution/reviews/external-stop0.glm54max.md
status: proposed
generated: { by: "model:zai-coding-plan/glm-5.4", at: 2026-11-24 }
sources:
  - { resource: "opencode://ses_df514a385ffetItHT2VydQMyNm", title: "Reviewed the stop base against code, committed tests, scratch probes and the pinned Effect, and wrote this review" }
  - { resource: "https://github.com/rektide/effna/blob/dfb278eaeec9f149835fa63c8170b07f8807f9f3/doc/program.md", title: "Guide section 'Stop work and read its exit' at 3339b254" }
  - { resource: "/packages/effna/src/internal/stop.zena", title: "Registration, signal and controller at 61f417e5" }
  - { resource: "/packages/effna/src/internal/kernel.zena", title: "Interrupt latch, delivery gate, park, unwind and terminal transition" }
  - { resource: "/packages/effna/src/internal/run-future.zena", title: "Owning runner: owner checkpoint and shielded drain" }
  - { resource: "/packages/effna/test/external-stop_test.zena", title: "Nine committed external-stop tests" }
  - { resource: "/packages/effna/test/kernel-async_test.zena", title: "Masked interrupt and Interrupt,Die witnesses through Fiber.interrupt()" }
  - { resource: "/packages/effna/test/run-future_test.zena", title: "Owner cancellation versus cancelled observation" }
  - { resource: "/packages/effna/typetest/kernel-negative.ts", title: "Committed negative controls at 3339b254" }
  - { resource: "https://github.com/rektide/effna/blob/dfb278eaeec9f149835fa63c8170b07f8807f9f3/conformance/program-reference.ts", title: "Paired stop cases against the pin" }
  - { resource: "/doc/architecture/README.md", title: "Start, attach and finish diagram landed after the reviewed revisions" }
  - { resource: "/doc/architecture/native-park.md", title: "Offer, settlement, drain and the real file witness" }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts", title: "Pinned Effect 4.1.4 fiber evaluation, interruption, callback resume and runForkWith" }
  - { resource: "https://github.com/elematic/zena/blob/7e040feb3c2d78aa2479640be43fb4dfecd51946/packages/stdlib/zena/async.zena", title: "Zena preview.1 scopes, checkpoint delivery, TaskGroup" }
  - { resource: "https://github.com/elematic/zena/blob/7e040feb3c2d78aa2479640be43fb4dfecd51946/packages/stdlib/zena/async/executor.zena", title: "Zena preview.1 single FIFO task queue" }
---

# External stop: keep the narrow base and pin the live window

**Keep `StopController`, `StopSignal` and the post-slice attachment exactly as landed.** The base is sufficient for cancellation sources and I found no production defect on the stop path: broadcast, drain, retirement and run-side fault delivery all behaved as the guide says under ten scratch probes, and the four fault shapes I compared match pinned Effect. It is not a general event bus, and should not become one. What needs work is what is *pinned* and *drawn*: one behavior differs from the pin with no test or sentence covering it, the guide's fault promise has no committed stop-path test, and listener order is unspecified in prose but frozen by accident in a test.

## Scope and method

Reviewed [the guide section](https://github.com/rektide/effna/blob/dfb278eaeec9f149835fa63c8170b07f8807f9f3/doc/program.md#stop-work-and-read-its-exit) at `3339b254` and the implementation at `61f417e5`. `packages/effna/src` was byte-identical between `61f417e5` and the working copy throughout. I read the public and private tests named in the sources, Zena preview.1's `async.zena` and executor, and the pinned Effect fiber. I ran:

- the package's unit suite on an isolated export of `61f417e5` (30 test files pass) and the committed negative controls from the working copy (4 pass);
- `node conformance/run.ts`: 33 scenarios per side, all `MATCH` or `ADAPTED`, including `stop-pre-inline`, `stop-pre-parked`, `stop-live-parked`, `stop-completion-first`;
- ten scratch probes on the exported package and nine witnesses on the pinned Effect checkout, three of them repeated in trimmed form below;
- seven consumer compiles at the package boundary (five rejected, the guide's example and one plain use accepted) and five mutations of `stop.zena` and `kernel.zena`.

Scratch files are local and untracked; the decisive probe sources are quoted below. I did not open the peer same-wave files in this directory. A repository-wide search for "AbortSignal" printed a dozen of their lines before I narrowed it; no finding here rests on them.

In atlas terms this extends [effna-fiber-run](../../port/atlas/strata/fiber.md#effna-fiber-run) with a second request source. [effna-program-race](../../port/atlas/strata/program.md#effna-program-race) is the absent consumer most exposed to the first decision below.

## Does the base event architecture generalize?

It generalizes along one axis: more runs and more controllers. The stop feature contributes exactly three edges into a run — register, request, unlink — and the run exposes one port, [`Run.requestInterrupt`](../../../packages/effna/src/internal/kernel.zena#L341-L347). That narrowness is why it is safe to keep and hard to misuse.

| Dimension | Holds, with evidence | Stops generalizing at |
| --- | --- | --- |
| Shared broadcast | One signal interrupts every still-registered run and leaves another signal's run alone; a repeated `stop()` is inert ([test](../../../packages/effna/test/external-stop_test.zena#L60), probe C). | One registration slot per run ([kernel.zena](../../../packages/effna/src/internal/kernel.zena#L332)). The signal is a `final` class with a private constructor and no public subscribe, so there are no linked or derived signals and no listener that is not a run. |
| Listener order and reentrancy | Visits run in reverse subscription order ([stop.zena](../../../packages/effna/src/internal/stop.zena#L30-L39), probe C). Each entry is unlinked before its callback ([L54-L64](../../../packages/effna/src/internal/stop.zena#L54-L64)). A reentrant `stop()` returns on the sticky bit; subscribing during a stop calls back inline and returns no registration (probe D). | No order is promised, and the pin is the opposite (second decision below). Callbacks run on the `stop()` caller's stack, which is safe only because the one subscriber runs no user code. Unlink-before-notify is not isolated by any test: notify-before-unlink (mutation M1) passes every committed test, because the sticky bit and the null-callback guard make the two orders equivalent for listeners that do not throw. |
| Ownership and observers | The controller writes and the signal reads ([stop.zena](../../../packages/effna/src/internal/stop.zena#L67-L71)); the toolchain rejected the five alternative routes I compiled. Owner cancellation keeps its own channel in both orders ([test](../../../packages/effna/test/external-stop_test.zena#L150), probe F). A cancelled waiter stops nothing ([test](../../../packages/effna/test/external-stop_test.zena#L178)). | Owner cancellation, the signal and `Fiber.interrupt()` collapse into one boolean latch and an anonymous `Interrupt` ([kernel.zena](../../../packages/effna/src/internal/kernel.zena#L330-L347)). The exit cannot say who asked or how many asked. |
| Drain | `stop()` only requests: no user code runs before it returns (probes A and C). An unmasked park is sealed and its group cancelled; waiters see the `Exit` after release ([test](../../../packages/effna/test/external-stop_test.zena#L37)). | Nothing forces or bounds a drain, and `stop()` does not join. The holder must await each future. |
| Retirement | A terminal outcome unlinks before waiters resume ([kernel.zena](../../../packages/effna/src/internal/kernel.zena#L396-L403)); removing that line fails five committed tests (mutation M3). Stop delivery unlinks before teardown, so a stopped signal retains no draining run ([test](../../../packages/effna/test/external-stop_test.zena#L60)). | Only `Run.done` retires. A driver that dies on a kernel invariant error keeps its registration until the next stop. |
| Fault delivery | A release defect and a native throw during the stop unwind both reach a live owner as `Failure([Interrupt, Die])` after teardown (probes A, G). A stop during a masked release gives `Interrupt` for a successful body and `[Fail, Interrupt]` for a typed-failed one at top level (probes B, B2). All four match the pin (`RELEASE-DIES`, `CLEANUP-DIES`, `RELEASE-SUCCESS`, `RELEASE-FAIL`). | The run has a fault channel; the signal has none. A throwing listener is not isolated (follow-up 4). |

The shape that would transfer to other Effna events is the pattern, not the type: an identity handle, unlink before notify, retire at the terminal transition. The class is a one-shot sticky latch with a closed audience. It has no replay, no per-subscriber state and no cancellation of a subscription, so I would not build the queue fan-out or terminal-observer tickets on it.

## What the guide claims, and what pins it

| Sentence at `3339b254` | Evidence | Status |
| --- | --- | --- |
| The signal is consulted after the first budgeted slice; a run that finishes in it keeps its exit. | [fork](../../../packages/effna/src/internal/kernel.zena#L539-L545) starts the driver, then attaches; [test](../../../packages/effna/test/external-stop_test.zena#L18); `stop-pre-inline`; pin `runForkWith` evaluates before it inspects the signal (L5787-5798); probe E. | Exact. Probe E adds the sharp form: a program that stops its own controller inside its first step still finishes that slice, and the pin's `SELF-ABORT` witness does the same. |
| A small budget can yield before any user callback runs. | [Test](../../../packages/effna/test/external-stop_test.zena#L18), budget 1, zero starts. | Exact. |
| `stop()` requests; await each run's future. | Probes A and C: the trace is unchanged when `stop()` returns. | Exact. |
| The stop is sticky. | [stop.zena](../../../packages/effna/src/internal/stop.zena#L54-L56). | Exact. |
| A live caller receives the `Exit`, including any release defect, only after teardown. | "After teardown" is pinned by [two](../../../packages/effna/test/external-stop_test.zena#L37) [tests](../../../packages/effna/test/external-stop_test.zena#L60). "Including any release defect" has no committed stop-path test: that file constructs no `Die`, and the paired release returns success. | True by probes A and G and the pin's `RELEASE-DIES`; unpinned. |
| A late stop cannot change a completed exit. | [Terminal Run unlinks before any wrapper exists or resumes](../../../packages/effna/test/external-stop_test.zena#L99), [completion removes only its own registration](../../../packages/effna/test/external-stop_test.zena#L115); `stop-completion-first`. | Exact. |
| An already-cancelled owner starts no work. | [run-future_test](../../../packages/effna/test/run-future_test.zena#L37-L54), without a signal; `checkCancellation()` precedes `fork`. | Exact; no test combines the two. |
| Cancellation while waiting drains before native cancellation. | [Test](../../../packages/effna/test/external-stop_test.zena#L150) for cancel-then-stop; probe F for stop-then-cancel. | Exact in both orders. |
| The paired runner checks exercise external stop with a live owner. | Rerun here: 33 of 33. | Exact. |

## Two behaviors to decide

**A run stays live one turn longer than at the pin.** In Effna a native answer is an offer; its run consumes the ticket on its next turn. A stop requested in between yields `Failure(Interrupt)` and the operation's own continuation never runs (probe I). At the pin a callback `resume(effect)` after the yield calls `fiber.evaluate(effect)` synchronously (effect.ts L1222-1230), so the exit is already stored when a same-tick `abort()` runs (`WINDOW` prints `Success`).

This is the offer-and-consume boundary that [native-park.md](../../../doc/architecture/native-park.md#offer-settlement-and-drain) already describes, so it is an adaptation rather than a defect in `stop.zena`. It matters to adapters: code that completes a winner and stops a shared signal in the same turn interrupts the winner. A future Program `race` must await the winner's exit first, or stop losers through their own controllers. Neither the guide nor a test says where "live" ends. Stopping before any answer exists gives `Failure[Interrupt]` on both sides, and `stop-pre-parked` and `stop-live-parked` pin that half.

**Visit order is unspecified in prose and frozen by accident.** The architecture guide says notification order among peers is not a scheduling guarantee. Yet the one committed reentrancy test expects `second;first;`, which encodes reverse subscription order: making the list FIFO (mutation M2) fails that one committed test and none of the others. The pin visits in subscription order and begins each run's teardown synchronously inside `abort()` (`ORDER`). Effna cannot match the synchronous half under checkpoint delivery, so parity on order is not a reachable goal. LIFO is an artifact of head insertion, not a choice.

## Stable diagram boundaries

The current ["start, attach, finish"](../../../doc/architecture/README.md#external-stop-start-attach-finish) flowchart landed after the reviewed revisions. Its head is stable and its tail is not. The head — owner check, first slice, attach decision — is the cross-runtime contract. The tail merges the request into a node named `advance`, which hides everything the stop path depends on, and it routes the stop path through "store exit and unlink" although delivery already unlinked.

Six boundaries are stable because each is a role with a single responsibility and a fixed set of edges. None moves if the list becomes an array, the order becomes FIFO, interrupts gain identity, or a run gains several signals.

1. **Start.** Owner check, first budgeted slice, attach: two checks in a fixed order with evaluation between them.
2. **Request port.** Every source ends at one idempotent, unattributed latch. A request never runs user code.
3. **Delivery gate.** The latch is consumed at three places only: an unmasked loop top, ticket consumption, mask restoration. Never under a mask.
4. **Teardown and cause combination.** Park seal, cancel and drain; handler bypass; masked releases; body-then-release combination. Source-agnostic, and the stop feature adds no node here.
5. **Terminal transition.** Store the `Exit`, unlink the registration, then settle waiters. The channel follows the owner's role.
6. **Registration lifetime.** Retired by whichever comes first: stop delivery, before teardown finishes, or terminal outcome, before waiters resume.

```mermaid
flowchart LR
    subgraph stopAuthority["Stop authority"]
        controller["Controller: stop()"]
        signal["Signal: sticky, read-only"]
        controller --> signal
    end
    subgraph oneRun["One run"]
        start["Start: owner check, first slice, attach"]
        latch["Interrupt latch: one request, no identity"]
        deliver["Delivery: loop top, ticket use, mask restore"]
        terminal["Terminal: store Exit, unlink, settle waiters"]
        start -->|"drives until parked or yielded"| deliver
        latch -->|"consumed only when unmasked"| deliver
        deliver -->|"after park drain and masked releases"| terminal
    end
    ownerCancel["Owner cancellation, Fiber.interrupt()"] --> latch
    start -->|"register"| signal
    signal -->|"unlink, then request; no user code"| latch
    terminal -->|"unlink if still attached"| signal
    terminal -->|"Exit, or native cancellation for a cancelled owner"| waiters["Owner and waiters"]
```

The stop feature is the three edges that cross between the authority and the run. Everything inside the run is the machine that [`fiber.interrupt()` already reaches](../../../doc/architecture/native-park.md#real-file-witness). So keep the flowchart's head as the start view, add the registration lifetime as its own small view, and point everything after the request at one source-agnostic interrupt diagram whose first arrow is "interrupt request" rather than `fiber.interrupt()`. Draw "live" as "registration attached", which makes the one-turn window above visible.

Leave out of diagrams: the list structure, visit order, counts, symbol names, the budget number and field names. All of those are implementation.

## Important follow-ups

1. **Decide and pin the live window.** One guide sentence ("live" means the exit is not stored, so an answer its run has not consumed is still interruptible) and one committed test for whichever outcome is intended. Record the rule for race-style adapters.
2. **Commit stop-path fault tests.** Four cases, each matched to the pin here: dying release after stop; native throw during the stop unwind; stop during a masked release of a successful body; the same for a typed-failed body. The guide already promises the first.
3. **Resolve the order question.** Either state that visits are reverse subscription order, or make the reentrancy test order-insensitive. Do not chase the pin's order.
4. **Keep the audience closed, and write the invariant down.** Probe D shows why: a listener that throws leaves `stopped` set, propagates out of `stop()`, and strands every later entry, so a run still registered is never interrupted. The DOM signal the pin rides on isolates the throw and continues (`FAULT`). This is unreachable today because the only subscriber is the kernel's request callback, which I found no throwing path through; that is a reading, not a proof. Isolate per-listener faults before admitting any other subscriber.
5. **Add boundary negative controls for the new capability set.** Preview.1 rejects `new StopSignal()`, extending the class, importing `subscribeStop` or `StopRegistration` from `/program`, and importing `rektide:effna/internal/stop.zena`. The committed negative-control change at `3339b254` only copies `stop.zena` so the kernel builds; it asserts nothing about it.
6. **State the limits in the guide's stop section.** A stopped signal is not an admission gate: a run started afterwards still evaluates its first slice and starts its native operation ([test](../../../packages/effna/test/external-stop_test.zena#L37), trace `start;interrupt;release;`), which matches the pin, so adapters that must not start work check `signal.stopped` first. One signal per run, no linking, no attribution, and a `runSyncAttempt` handoff takes no signal. A second `attachStop` would overwrite the slot without unlinking the first registration; it is correct today because `fork` is its only caller. Build linking when an adapter needs "stop when X or Y", at the controller level rather than by opening the listener list. The ticket's note about a host token and an atomic cross-thread handoff is not exercised by anything I ran or read: the landed signal is an in-language object served by one FIFO task queue.

No production change is required for these. The ticket's remaining start-hook criterion is outside this review.

## Probe sources

Zena preview.1, against the exported package. Shared prelude:

```zena
import {Completer, drainMicrotasks} from 'zena:async';
import {equal} from 'zena:assert';
import {Result} from 'zena:core';
import {StopController, StopSignal, runFutureExit} from 'rektide:effna/program';
import {Effect, fromNative} from '../src/internal/kernel.zena';
import {Exit, Failure, Interrupt, Success} from '../src/internal/outcome.zena';
import {stopCount, subscribeStop} from '../src/internal/stop.zena';
type Answer = Exit<String, String>;
type Resume<A> = (answer: Result<A, String>) => boolean;
function isInterrupt(exit: Answer): boolean {
  return exit is Failure<String> && exit.cause.length == 1 && exit.cause.reason(0) is Interrupt;
}
```

Probe C leaves `trace` equal to `|returned;c;b;a;` once `drainMicrotasks()` returns; all three runs then exit with `Interrupt`:

```zena
let controller = new StopController();
var trace = '';
let parked = (label: String): Effect<String, String, null> =>
  fromNative<String, String, null>(async (_: null, _resume: Resume<String>): Future<void> => {
    try { await new Completer<void>().future; } cancel { trace += label; }
  });
let a = runFutureExit(parked('a;'), null, 256, controller.signal);
let b = runFutureExit(parked('b;'), null, 256, controller.signal);
let c = runFutureExit(parked('c;'), null, 256, controller.signal);
controller.stop();
trace += '|returned;';
equal(trace, '|returned;');           // no user code ran inside stop()
drainMicrotasks();
```

Probe D: every assertion holds, and the run finishes with `Success`. The last listener subscribed is visited first, and its own subscription during the stop calls back inline and returns no registration:

```zena
let controller = new StopController();
let signal: StopSignal = controller.signal;
let finish = new Completer<void>();
let running = runFutureExit(fromNative<String, String, null>(async (_: null, resume: Resume<String>): Future<void> => {
  await finish.future; resume((true, 'done'));
}), null, 256, signal);                // the kernel's listener subscribed first
var visited = '';
signal.[subscribeStop](() => { visited += 'last;'; });
signal.[subscribeStop](() => { visited += 'throw;'; throw new Error('listener fault'); });
var reentered = '';
signal.[subscribeStop](() => {
  visited += 'first;';
  let again = signal.[subscribeStop](() => { reentered += 'reentered;'; });
  reentered += if (again == null) { 'no-registration;' } else { 'registered;'; };
});
var caught = false;
try { controller.stop(); } catch (error) { caught = true; }
controller.stop();                     // inert: the sticky bit is already set
equal(caught, true);
equal(signal.stopped, true);
equal(signal.[stopCount](), 2);        // kernel listener and 'last' are stranded
equal(visited + reentered, 'first;throw;reentered;no-registration;');
finish.complete();
equal((await running) is Success<String>, true);  // the stop never reached this run
```

Probe I ends with `equal(isInterrupt(await running), true)`:

```zena
let controller = new StopController();
let gate = new Completer<String>();
let body = fromNative<String, String, null>(async (_: null, resume: Resume<String>): Future<void> => {
  resume((true, await gate.future));
});
let running = runFutureExit(body, null, 256, controller.signal);
drainMicrotasks();
gate.complete('done');
controller.stop();                     // same turn; the driver has not consumed its ticket
```

The remaining probes differ only in arrangement and are summarized in the tables: A gates a release that then dies; B and B2 stop during a gated release of a successful and of a typed-failed body; E stops the controller from inside the first step at budgets 256 and 1; F stops, then cancels the owner; G throws from a `finally` during the stop unwind.

Pinned Effect 4.1.4 at `82904fe2`:

```ts
import * as Effect from '<checkout>/packages/effect/src/Effect.ts';
const tick = () => new Promise((resolve) => setImmediate(resolve));

// ORDER: three parked runs share one AbortSignal.
{
  const trace: string[] = [];
  const stop = new AbortController();
  const parked = (label: string) =>
    Effect.onExit(
      Effect.callback(() => {
        trace.push(`${label}:start`);
        return Effect.sync(() => {
          trace.push(`${label}:interrupted`);
        });
      }),
      () =>
        Effect.sync(() => {
          trace.push(`${label}:release`);
        })
    );
  const runs = ['a', 'b', 'c'].map((label) =>
    Effect.runPromiseExit(parked(label), { signal: stop.signal }).then((exit) => {
      trace.push(`${label}:exit:${exit._tag}`);
    })
  );
  stop.abort();
  trace.push('|abort-returned');
  await Promise.all(runs);
  await tick();
  console.log(trace.join(';'));
}

// FAULT: one of three abort listeners throws.
{
  const trace: string[] = [];
  const stop = new AbortController();
  process.on('uncaughtException', (error: Error) => {
    trace.push(`uncaught:${error.message}`);
  });
  stop.signal.addEventListener('abort', () => {
    trace.push('l1');
  });
  stop.signal.addEventListener('abort', () => {
    trace.push('l2');
    throw new Error('listener-fault');
  });
  stop.signal.addEventListener('abort', () => {
    trace.push('l3');
  });
  try {
    stop.abort();
    trace.push('abort-returned');
  } catch {
    trace.push('abort-threw');
  }
  await tick();
  console.log(trace.join(';'));
}

// WINDOW: abort after a callback resume, in the same tick.
{
  const stop = new AbortController();
  let resumeBody: ((effect: Effect.Effect<string>) => void) | undefined;
  const running = Effect.runPromiseExit(
    Effect.callback<string>((resume) => {
      resumeBody = resume;
    }),
    { signal: stop.signal }
  );
  await tick();
  resumeBody!(Effect.succeed('done'));
  stop.abort();
  console.log((await running)._tag);
}
```

| Witness | Output |
| --- | --- |
| `ORDER` | `a:start;b:start;c:start;a:interrupted;a:release;b:interrupted;b:release;c:interrupted;c:release;\|abort-returned;a:exit:Failure;b:exit:Failure;c:exit:Failure` |
| `FAULT` | `l1;l2;l3;abort-returned;uncaught:listener-fault` |
| `WINDOW` | `Success` |

Six witnesses are not quoted. Their outputs:

| Witness | Arrangement | Output |
| --- | --- | --- |
| `WINDOW`, reversed | abort first, resume afterwards | `Failure[Interrupt]` |
| `RELEASE-SUCCESS` | stop during the release of a successful body | `release;held:published=no;released;Failure[Interrupt]` |
| `RELEASE-FAIL` | stop during the release of a typed-failed body | `Failure[Fail,Interrupt]` |
| `RELEASE-DIES` | stop-interrupted parked body, gated release that then dies | `start;body:interrupted;release;held:published=no;released;Failure[Interrupt,Die:close]` |
| `SELF-ABORT` | the program aborts its own signal inside its first step | `first;second;exit:Success` |
| `CLEANUP-DIES` | stop-interrupted parked body whose callback cleanup dies | `Failure[Interrupt,Die:cleanup]` |
