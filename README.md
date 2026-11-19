---
type: Experiment
title: effna
description: Exploring how to build Effect programs in Zena, with runnable checks against specific upstream contracts.
resource: /README.md
status: exploratory
generated:
  by: model:openai/gpt-6.2-astra
  at: 2026-11-19
sources:
  - resource: opencode://ses_e0d605ce5ffejkrk9Bh5BN4qZ0
    title: Compared runtimes, connected the cancellation experiments, and established Effect as the reference for future work
  - resource: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts
    title: Canonical Effect 4.1.4 value, composition, service provision, and recovery contracts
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

[Effect-TS/effect](https://github.com/Effect-TS/effect) is the reference for effna. [luffect](https://github.com/rektide/luffect) got us interested and gives us a useful second implementation to compare. The question here is which promises of Effect we can give a programmer using ordinary [Zena](https://zena-lang.dev/).

Start with [`Effect<A, E, R>`](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts#L141): a program describes what it produces (`A`), what can predictably go wrong (`E`), and what services it needs (`R`). The payoff comes when *independently written* steps fit together. For example, linking account lookup to notice delivery with [`flatMap`](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts#L2154-L2162) keeps both steps' possible failures and service requirements in the result type. Delivery runs only if lookup succeeds. [`provideService`](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts#L6802-L6816) lets the caller supply one of those requirements without changing either step.

Build out from that program: first compose steps and replace services in a test; then recover from one named failure while letting the others reach the caller; then share a dependency between consumers. Resource safety is one part of that picture: a shared service may own a file or connection that must remain usable until its consumers finish. Each experiment should show what the application can do as a result, and where the Zena version falls short of the upstream contract.

## First probe: a fresh attempt after an expected failure

The first lookup reports `busy` once and succeeds on retry.

[The example](examples/retry.zena) uses `Op<Result<A, E>>`: a function you can call to start a fresh attempt, returning a future whose value is either a success or an expected error. The distinction matters for retry. Zena's `zena:task` retry catches exceptions; to it, a returned `(false, 'busy')` is an ordinary completed value. Our `retryOnce` inspects that value instead. It installs no exception or cancellation handler.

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
