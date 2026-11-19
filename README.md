---
type: Experiment
title: effna
description: Runnable probes of typed retry, cancellation, and the ordering of race results and cleanup in Zena.
resource: /README.md
status: exploratory
generated:
  by: model:openai/gpt-6.2-astra
  at: 2026-11-19
sources:
  - resource: opencode://ses_e0d605ce5ffejkrk9Bh5BN4qZ0
    title: Compared the two runtimes, ran the typed retry, and connected the cancellation experiments
  - resource: opencode://ses_e0d53c92effelIFqG5vmYQwfNm
    title: Interrupted a retry parked on a test clock
  - resource: opencode://ses_e0d516499ffecj7galKB4BNdFs
    title: Observed the race winner and loser in both deadline orders
  - resource: opencode://ses_e0d4f0a63ffe2AMs6b6QDPIoKk
    title: Suspended loser cleanup and compared winner delivery with an explicit acknowledgement
  - resource: https://github.com/rektide/luffect/blob/2a44841d0ddc4f6652b87e529ed56b337aca382d/README.md
    title: Expected failures, interruption, and service substitution in Lua
  - resource: https://github.com/elematic/zena/blob/285e71e6e509845634035d55fd5daa2ca3a64524/packages/stdlib/zena/task.zena
    title: Zena's deferred Op, retry policy, and timeout race
---

# effna

How much of [luffect](https://github.com/rektide/luffect) can you express using ordinary [Zena](https://zena-lang.dev/)? The first experiment is a lookup that reports `busy` once and succeeds on retry.

[The example](examples/retry.zena) uses `Op<Result<A, E>>`: a function you can call to start a fresh attempt, returning a future whose value is either a success or an expected error. The distinction matters for retry. Zena's `zena:task` retry catches exceptions; to it, a returned `(false, 'busy')` is an ordinary completed value. Our `retryOnce` inspects that value instead. It installs no exception or cancellation handler.

Run with Zena `0.0.2-preview.1`:

```console
$ zena run examples/retry.zena
built: 0 attempts
found 42 after 2 attempts
```

## From typed retry to resource lifetime

Run each probe with `zena run` followed by its path. They use driver-controlled gates instead of wall-clock sleeps and assert the ordering they report.

1. [Interrupt a parked retry](examples/retry-clock.zena). Pass the retry a wait function. A tick lets attempt two return `42`; cancelling before the tick reaches the observer's `cancel` clause and a subsequent tick leaves the attempt count at one.
2. [Race the retry against a deadline](examples/retry-deadline.zena). Both candidates register on the same clock. Whichever wins, the race future is already settled in the loser's `cancel` clause. Its synchronous `finally` removes the sleeper before the waiting caller resumes; advancing to the loser's due time releases nothing.
3. [Pause cleanup itself](examples/race-teardown.zena). Keep the loser's shielded `finally` suspended on a closed gate. The caller awaiting `TaskGroup.race` receives `42` with the gate still closed. A caller that also awaits the finalizer's acknowledgement receives the same value only after cleanup finishes.

**Design consequence:** receiving a winner and being able to reuse the loser's resource are separate events. The acknowledgement demonstrates the distinction for one known action on the success path. The next experiment is to own the competing tasks in a scope and ask whether its close can await nested cleanup when the winner throws or when the parent is cancelled during teardown.
