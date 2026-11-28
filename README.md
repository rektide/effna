---
type: Guide
title: effna
description: A local Zena library for composing programs with typed failures and explicit services, with Effect as its reference.
resource: /README.md
status: exploratory
generated:
  by: model:openai/gpt-6.2-astra
  at: 2026-11-19
updated:
  by: model:openai/gpt-6.2-astra
  at: 2026-11-28
sources:
  - resource: "opencode://ses_ddbb6d889ffeupTiGZIDa0f2E9"
    title: Chose one public Effect and pinned upstream usage as the pattern for the Zena port
  - resource: "opencode://ses_df55df372ffe0n4y1lkV3vMbc2"
    title: Linked the callable and interpreted run-lifetime architecture
  - resource: "opencode://ses_e05499a46ffeh9thlPHDvm13vP"
    title: Qualified resource lifetimes from real callers, including observing an individual item when batch cancellation wins
  - resource: "opencode://ses_e07eeef43ffe7Pq54HADElYJiS"
    title: Exposed the opt-in interpreted Program and ported the one-retry example without changing the default entry
  - resource: "opencode://ses_e084447bbffeZMOFcT19UmsYvu"
    title: Relocated the core into a Zena workspace, verified standalone imports, and fixed private runner handoff
  - resource: "opencode://ses_e0b30497effedgogm7EyD8qOGZ"
    title: Added the managed application entry point and tested shutdown before disconnect
  - resource: "opencode://ses_e0c604042ffeAkP503ZU3oKuTP"
    title: Added bounded queues and resource scopes and verified both lifetime boundaries in the notice worker
  - resource: "opencode://ses_e0c627795ffeN2NF3gUOWzDCqQ"
    title: Adopted sync and map in the notice examples and verified the public package from a separate consumer
  - resource: opencode://ses_e0d605ce5ffejkrk9Bh5BN4qZ0
    title: Established the Effect reference, packaged the public API, and adopted it in the batch sender
  - resource: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts
    title: Canonical Effect 4.1.4 value, composition, service provision, and recovery contracts, including sync and map
  - resource: opencode://ses_e0d53c92effelIFqG5vmYQwfNm
    title: Interrupted a retry parked on a test clock
  - resource: opencode://ses_e0d516499ffecj7galKB4BNdFs
    title: Observed the race winner and loser in both deadline orders
  - resource: opencode://ses_e0d4f0a63ffe2AMs6b6QDPIoKk
    title: Suspended loser cleanup and compared winner delivery with an explicit acknowledgement
  - resource: opencode://ses_e0ce855b8ffe8W9EPW4UfbQal6
    title: Tested nested task registration and delayed owner cancellation until registered cleanup finished
  - resource: https://github.com/rektide/luffect/blob/2a44841d0ddc4f6652b87e529ed56b337aca382d/README.md
    title: Expected failures, interruption, and service substitution in Lua
  - resource: https://github.com/elematic/zena/blob/285e71e6e509845634035d55fd5daa2ca3a64524/packages/stdlib/zena/task.zena
    title: Zena's deferred Op, retry policy, and timeout race
---

# effna

**API direction: mirror [Effect 4.1.4](https://github.com/Effect-TS/effect/tree/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect).** Port its public operations under their upstream names and in their corresponding modules. A file check and a whole batch should compose as the same lazy `Effect<A, E, R>`; the application supplies required services and runs the result at its boundary. Make today’s interpreted `Program` that public `Effect` and retire the callable type. Translate host concepts where needed (`runPromiseExit` → `runFutureExit`), and compare observable behavior with the pinned tests. The [module crosswalk](design/execution/layout0.gpt62a.md#crosswalk) maps this target; the usage below describes the package as it ships today.

For the next implementation session, start with the [runner closeout and resource-bracket handoff](HANDOFF.md). The [development roadmap](ROADMAP.md) covers the supported-core target and downstream adoption milestones.

**How does shutdown work?** The [execution diagrams](doc/architecture/README.md) follow callable Scope and interpreted Program from start through cleanup to what an independent observer can read.

**Compose an interpreted program:** import `Program<A,E,R>` and its combinators from [`rektide:effna/program`](doc/program.md). Build a lazy description, then use `runFutureExit` to see its success or the full failure cause after cleanup. Try `zena run examples/retry.zena`. The default package entry and the existing callable libraries have not switched to `Program`.

**Run a long-lived application:** `startIn` from `rektide:effna/layer` builds one service graph for independent submissions. Shutdown rejects new work, interrupts all admitted workers, and waits for cleanup before releasing shared resources. See the [application guide](doc/application.md) or run `zena run examples/dispatch-application.zena`.

**Check what a caller can rely on during shutdown:** the [paired tests](conformance/README.md) show where to find a body failure or interruption alongside a cleanup defect. The [NDJSON checker](doc/consumer/ndjson.md) traces a real descriptor closing before its caller reports. The [Zebra trial](doc/consumer/zebra.md) applies Effna in a scratch checkout of a maintained build tool and traces its service subprocesses; it is a local integration, not an upstream dependency.

### Which lifetime does my application need?

| If you need to… | Start here | What the caller can rely on |
| --- | --- | --- |
| Hold an open file for one operation | [`provideScoped`](doc/scope.md#open-use-close) | The actual scoped future waits for release on success, failure, or cancellation. |
| Tell a bad input from a failed close | [Inspect the scoped outcome](doc/scope.md#what-the-caller-observes) | A release defect preserves the returned body result in `ScopeCleanupError`. If the body was interrupted, read its run-local fault array after observing the worker. |
| Keep a service open across independent requests | [`startIn` and `Application.dispose`](doc/application.md) | Late calls get `AdmissionClosed`. External disposal waits for admitted work to finish cleanup before releasing the service. |
| Cancel a sequential [batch](packages/effna/src/collection.zena) | `partition` | Cancellation reaches the active item. The batch waits for its actual future to settle before reporting cancellation and does not start another item. |

A cancelled batch does not return its `Report`. If you need to diagnose a
particular item, retain that item's future and, for a scoped operation, its
run-local fault array. For example, an item can already have rejected an input
when batch cancellation arrives during release. The batch waits; the release
error is available from the item's `ScopeCleanupError`, not from the batch's
cancellation.

Two examples exercise the library across modules: [share an owned mailer between senders](examples/notice-build.zena) with `provideScoped`, or [retry a refused delivery on a virtual clock](examples/notice-retry.zena). The [application guide](doc/effect-path.md) explains where to place retry when an attempt owns a connection.

`rektide:effna` is a local Zena package. Its [effect library](packages/effna/src/effect.zena) supplies `Effect<A,E,R>`, `succeed`, `fail`, `sync`, `map`, `flatMap`, `catchIf`, and `retryOnce`. Its [collection library](packages/effna/src/collection.zena) supplies `partition`, which runs a batch sequentially and reports successes and expected failures separately. Its [bounded queue](doc/queue.md) lets producers wait for room and receivers drain or stop explicitly. The [notice sender](examples/notice-app.zena) looks up an address, delivers a notice, and turns the mailer's receipt into a count:

```zena
import {Effect, flatMap, map} from 'rektide:effna/effect';

// recipient reads the address from the supplied services; notice delivers to it.
export function sendNotice(): Effect<i32, Problem, Services> {
  let delivery = flatMap<String, Receipt, Problem, Services>(recipient, notice);
  return map<Receipt, i32, Problem, Services>(delivery, (receipt: Receipt) => receipt.accepted.length);
}
```

Call `await sendNotice()(services)` to start a run. `map<A,B,E,R>(effect, f)` changes only the success value, leaving the typed failure and service requirements alone. The [batch example](examples/notice-batch.zena) uses `sync<A,E,R>(thunk)` to open a fresh delivery run with its own attempt log. `sync` calls the thunk once each time the effect runs, not at construction. A thrown thunk or mapper error is a native exception, not a typed failure.

With [Zena 0.0.2-preview.1](conformance/README.md#one-time-setup), run `zena test` and `zena run examples/notice-batch.zena` from the repository root. Use `zena test --force -v` to see which test files actually ran rather than relying on a cached build.

## Workspace and package

The [root manifest](zena-package.json) lists workspace members and delegates `test` to the core and examples. It is not the library. The [core manifest](packages/effna/zena-package.json) defines `rektide:effna`, its `effect` entry and lowercase public subpaths, the sources to ship, and the package-local test target. Examples, [conformance](conformance/README.md), and the [NDJSON checker](doc/consumer/ndjson.md) import the same public package by name. Point a consumer's `dependencies` path at `packages/effna`, relative to that consumer's own manifest (see the [examples manifest](examples/zena-package.json)); there is no registry install or root source tree.

| Import | What it exposes |
| --- | --- |
| `rektide:effna` or `rektide:effna/effect` | Callable `Effect<A,E,R>`: call it with the environment to start a `Future<Result<A,E>>`. Existing collection, scheduling, queue, scope, layer and other callable libraries still use this path. |
| [`rektide:effna/program`](doc/program.md) | Opt-in `Program<A,E,R>`: compose descriptions, then run them explicitly. Its two-way `Exit` carries a `Cause` on failure. The underlying interpreter is not an importable subpath. |
| [`rektide:effna/exit`](doc/exit.md) | Observe a native worker future that has already started. Its four-way `Exit` is not `program.Exit`. |

[Effect-TS/effect](https://github.com/Effect-TS/effect) is the reference for effna. [luffect](https://github.com/rektide/luffect) got us interested and gives us a useful second implementation to compare. The question here is which promises of Effect we can give a programmer using ordinary [Zena](https://zena-lang.dev/).

Start with [`Effect<A, E, R>`](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts#L141): a program describes what it produces (`A`), what can predictably go wrong (`E`), and what services it needs (`R`). The payoff comes when *independently written* steps fit together. For example, linking account lookup to notice delivery with [`flatMap`](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts#L2154-L2162) keeps both steps' possible failures and service requirements in the result type. Delivery runs only if lookup succeeds. [`provideService`](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts#L6802-L6816) lets the caller supply one of those requirements without changing either step.

**Start with the [notice application](doc/effect-path.md).** It uses the same lookup-and-deliver program to send one notice, treat a missing account as a skip, and deliver a whole batch even when one mailbox is full. A thrown mailer error still stops the batch. The guide links each runnable example to its upstream Effect contract and explains what the Zena types can express.

**Try backpressure with `zena run examples/notice-queue.zena`.** The second producer waits for the only slot and the worker delivers both notices in order. The [queue guide](doc/queue.md#where-the-message-changes-hands) explains what happens if the receiver is cancelled after wake or after dequeue.

The same worker uses [`scoped` and `acquireRelease`](doc/scope.md) from `rektide:effna/scope` to own a session and its connection. It waits for logout and disconnect on a successful drain, a typed mailbox rejection, or cancellation.

## First probe: a fresh attempt after an expected failure

The first lookup reports `busy` once and succeeds on retry.

[The example](examples/retry.zena) lifts a lazy native lookup with `fromFutureResult`. `catchIf` selects the expected `busy` failure and returns the original description for one fresh attempt in the same run. The second attempt is outside the handler, so even another `busy` would not retry. A throw or interruption does not trigger a retry. The callable `retryOnce` and [scheduled retry](doc/retry.md) are separate APIs and have not moved.

Run with Zena `0.0.2-preview.1`:

```console
$ zena run examples/retry.zena
built: 0 attempts
found 42 after 2 attempts
```

## From typed retry to resource lifetime

**When the caller sees the owner cancel, it can reuse what the registered worker was holding.** For example, if a worker must finish flushing a borrowed buffer before anyone overwrites it, the caller can wait for the owner's cancellation before writing to that buffer. The [cancellation-only probe](examples/owned-teardown.zena) models the flush with a closed gate. With a shielded close, the caller stays waiting until release; with an ordinary close, it sees cancellation while the worker is still cleaning up.

To use [the `joinOrClose` helper](examples/join-or-close.zena), register the task that actually holds the resource with `work.spawn`, and let that task finish its shielded cleanup before it settles. Return the helper's future directly: `let owner = parent.spawn(() => joinOrClose(work));`. Observe `owner` from outside the cancelled parent. In the probe the owner explicitly cancels a separate work group, waits for its join under a shield, then propagates native cancellation. With no worker error, **join succeeds and the owner cancels**.

This gives one part of [luffect's `Effect.scoped` / `Effect.acquireRelease` contract](https://github.com/rektide/luffect/blob/2a44841d0ddc4f6652b87e529ed56b337aca382d/README.md): interruption can wait for release. The Zena helper owns tasks; the worker still has to arrange its own release. A full resource scope pairs acquisition with a finalizer and runs registered finalizers in reverse order on success, failure, or interruption.

Run each probe with `zena run` followed by its path. They use driver-controlled gates instead of wall-clock sleeps and assert the ordering they report.

1. [Interrupt a parked retry](examples/retry-clock.zena). Pass the retry a wait function. A tick lets attempt two return `42`; cancelling before the tick reaches the observer's `cancel` clause and a subsequent tick leaves the attempt count at one.
2. [Race the retry against a deadline](examples/retry-deadline.zena). Both candidates register on the same clock. Whichever wins, the race future is already settled in the loser's `cancel` clause. Its synchronous `finally` removes the sleeper before the waiting caller resumes; advancing to the loser's due time releases nothing.
3. [Pause cleanup itself](examples/race-teardown.zena). Keep the loser's shielded `finally` suspended on a closed gate. The caller awaiting `TaskGroup.race` receives `42` with the gate still closed. A caller that also awaits the finalizer's acknowledgement receives the same value only after cleanup finishes.

4. [Join an explicitly owned group](examples/owned-teardown.zena). The first task throws; the group's failure handling cancels its sibling while that sibling awaits a nested task. The sibling settles cancelled while the nested task is still in its gated `finally`. If the sibling called the nested task directly, both join and caller already report the winner's error. If it used `group.spawn` for that same task, join stays pending until cleanup marks the resource free and the nested task settles cancelled. Only then does join report the winner's error.

   When a winner has *already thrown*, cancelling the parent during cleanup interrupts an ordinary `await join`. Shielding that wait delays the caller until release, but the caller then sees the winner's error. The two cancellation-only cases in the same probe remove the throwing winner to isolate the owner's response to interruption.
