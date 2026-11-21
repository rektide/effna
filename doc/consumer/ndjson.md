---
type: Report
title: Standalone NDJSON checker on the Zena preview
description: A separate package uses Effna to scope real file descriptors and exposes the remaining failure and service wiring.
resource: /doc/consumer/ndjson.md
status: exploratory
generated: { by: "model:openai/gpt-6.2-sol#high", at: 2026-11-20 }
updated: { by: "model:openai/gpt-6.2-sol#high", at: 2026-11-21 }
sources:
  - resource: "opencode://ses_e048ffa3fffeJVeYyWmS4kW68N"
    title: Compared limit-two traversal against pinned Effect and traced both real descriptors through cancellation cleanup
  - resource: "opencode://ses_e04ef9b56ffeT48CT5h0Xdd4z7"
    title: Reproduced early descriptor close through sequencing and checked native cancellation in both operand positions
  - resource: "opencode://ses_e05499a46ffeh9thlPHDvm13vP"
    title: Cancelled the checker during release, traced its real descriptor, and compared the same cut with pinned Effect
  - resource: "opencode://ses_e084447bbffeZMOFcT19UmsYvu"
    title: Requalified the isolated checker and the public import boundary after the workspace relocation
  - resource: "opencode://ses_e08c8e396ffeKdME3SnkBPKWuy"
    title: Ran the standalone checker with syscall tracing and compared its fault channels with pinned Effect
  - resource: /integration/ndjson/check.sh
    title: Standalone package setup, fixture checks, and open/read/close verification
  - resource: /integration/ndjson/faults-probe.zena
    title: Typed validation failure and native cancellation, each with a fault after real descriptor release
  - resource: /integration/ndjson/sequence-probe.zena
    title: Final read with the real descriptor in the unwind of a cancelled flatMapUnion operand
  - resource: /integration/ndjson/bounded-probe.zena
    title: Last reads and real descriptor closes for the two cancelled files in a bounded batch
  - resource: /conformance/bounded-files-reference.ts
    title: Gated per-file results using pinned Effect.forEach and Effect.result
  - resource: https://github.com/elematic/zena/blob/7e040feb3c2d78aa2479640be43fb4dfecd51946/packages/stdlib/zena/fs/component.zena
    title: Zena preview descriptor opening, reading, and ownership
---

# Standalone NDJSON checker

This is an **external-compatible prototype**, not adoption in another maintained
repository. It is the [roadmap's](../../ROADMAP.md) fallback after the
[zhakram parser blocker](zhakram.md). By default it checks one file at a time.
Each nonblank line must be a JSON object with a non-empty string `id`. It reports the
first record failure per file with a 1-based line number, reports open/read
failures, and keeps checking later files. It reads each file into memory; this
is not a streaming validator. Exit status is `0` on success, `1` on per-file
failure, `2` with no inputs. Unexpected defects are not turned into file rejections.

## Run and inspect the evidence

With the official Zena **0.0.2-preview.1** release (see the
[preview setup](../../conformance/README.md#one-time-setup)):

```sh
ZENA=/path/to/zena sh integration/ndjson/check.sh
```

The script needs Linux `strace` (verified with 6.13) and `timeout`, and leaves its
logs in the printed scratch directory. It copies the consumer to
`integration/ndjson/` and the [core manifest](../../packages/effna/zena-package.json)
and `src/` to `packages/effna/`, without a root workspace manifest. Its own
[manifest](../../integration/ndjson/zena-package.json) resolves the path dependency.
The [import probe](../../integration/ndjson/package-imports.zena) checks that bare
`rektide:effna` and `rektide:effna/effect` share type identity; a deliberately
private `rektide:effna/internal/kernel` import must fail. To run the checker
without tracing, enter `integration/ndjson/` in the scratch tree or this checkout:

```sh
zena run --no-cache --dir . main.zena fixtures/passes.ndjson fixtures/rejects.ndjson fixtures/no-such-file.ndjson fixtures/after.ndjson
```

The all-valid invocation exited `0`. The mixed batch exited `1`; its stdout was:

```text
fixtures/passes.ndjson: OK (2 records)
fixtures/rejects.ndjson:2: expected an object with a non-empty string id
fixtures/no-such-file.ndjson: open: open 'fixtures/no-such-file.ndjson': no such file or directory
fixtures/after.ndjson: OK (1 records)
```

For each opened fixture the script observes a successful `openat2`, a nonempty
`pread64`, one successful `close` on the same descriptor, and then the stdout
report. That includes the rejected file and the later valid file; the closes
are not process-exit cleanup. The missing path returned `ENOENT` with no
descriptor to release. The fault probe also confirmed one close before each
of its reports. These are host file-descriptor observations, not claims about
zhakram's component resource tables or arbitrary host failures.

## Opt in to two checks at a time

Pass `--concurrency=2` before the first path:

```sh
zena run --no-cache --dir . main.zena --concurrency=2 fixtures/passes.ndjson fixtures/rejects.ndjson fixtures/after.ndjson
```

The default invocation still reports each file as soon as it settles. The
opt-in waits for the batch and then reports once per path in argument order,
including rejections and missing files. Exit codes and report lines are unchanged.
A slot covers the whole file check, including descriptor release, not just the
read. Up to two whole-file reads can be active; this is not a streaming or
parallel-CPU mode.

[`traverseBounded`](../../packages/effna/src/collection.zena) from
`rektide:effna/collection` takes inputs, a positive limit, and a lazy per-item
effect factory. It returns an ordered array of typed `Result` values, not
separate pass/fail buckets. An unexpected error or cancellation stops admission
and drains started work before the returned future settles. This requires
each effect's future to represent its own cleanup; detached work that outlives
that future is not covered.

On pinned Effect 4.1.4 at `82904fe2` the reference is
`Effect.forEach(files, file => Effect.result(check(file)), { concurrency: 2 })`.
In the [paired probes](../../conformance/bounded-files-contract.ts), file 2
finishes its read before file 1 and holds its cleanup gate; file 3 still cannot
start. After 2 closes, 3 starts and finishes while 1 is still held. The result
is `[ok(2), rejected(line 2), ok(1)]` in both runtimes. In a fresh cancellation
run, both active files enter cleanup. Releasing only one leaves the batch and
its independent observer pending. Releasing both gives native interruption
without starting file 3. A separate read defect cancels and drains the active
sibling before reporting the original defect, not a typed file rejection.

The Linux trace adds two **host checks**, not comparisons of OS behavior with
Effect. The opt-in CLI's mixed batch matches the sequential stdout and closes
every opened fixture once before the first report. The
[bounded cancellation probe](../../integration/ndjson/bounded-probe.zena)
parks two reads with actual descriptors, then lets each read real fixture bytes
in its cancellation cleanup. Both descriptors close once before native
interruption is reported, and the tail path is never opened.

## Cancellation during a composed read

The [sequencing probe](../../integration/ndjson/sequence-probe.zena) uses the
checker's `openInput`, `provideScoped`, and `flatMapUnion`. It parks the read
operand and cancels its owner, then holds native cancellation cleanup at a gate
before the operand's final use of `Input`. On the original implementation the
provider joined the bind as promised, but the bind had already stopped waiting
for the operand. The host trace showed `close` **before** the final-read marker,
with no read from that descriptor.

The repaired bind starts each operand in the caller's cancellation scope. If
cancellation interrupts the wait while that operand is still running, the
bind shields the drain before it settles. With cleanup parked the provider and
the independent observer now both stay pending. Opening the gate lets the
operand read the exact fixture text. The trace requires the final-read marker,
a nonempty read on that descriptor, exactly one close, then the observer's
native interruption report. Validation never starts. This is a controlled
cancellation cut, not a test of a production filesystem read timing out.

[Callable tests](../../packages/effna/test/sequence_test.zena) also reproduce
early release in both `flatMap` variants, from either operand position; the
same direct body passes. The second-operand cut starts after a first operand
that really suspends and returns successfully. The probe does not cover
detached work or wrappers that publish their own outcome before their work
settles.

## Cause: retain both facts, but make them easier to observe together

[The fault probe](../../integration/ndjson/faults-probe.zena) closes the real
descriptor and then injects a release defect; it does not simulate a failed
OS close. The actual line-2 rejection remains in `ScopeCleanupError.bodyResult`
and the original release error is in `.releases`. When an owned worker is
cancelled after reading the file, its observer gets `Interrupted`; the original
release error survives in the run-local sink after the worker has settled.
No information the checker needs is lost, but a reporting boundary now must
inspect either an exception payload or a separately retained sink. `awaitExit`
alone cannot report interruption plus cleanup errors.

The analogous mechanism probe on Effect 4.1.4 at `82904fe2` (without file I/O)
found both reasons in one `Exit.Failure.cause`: `Die(line failure), Die(release
fault)` for the typed failure plus release defect, and `Interrupt, Die(release
fault)` for the cancelled worker. In that first case Effect preserves the body
payload but **retags it as a defect**; the Effna probe can still distinguish it
as a typed line rejection. Run `node conformance/run.ts` for the paired checks;
the [comparison guide](../../conformance/README.md) explains the expected
difference between the two runtimes.

**When did shutdown arrive?** There is a third case. Let validation finish
with the line-2 rejection, then cancel the owner *while the release is parked*,
before it drops the descriptor and throws. On the preview an independent
observer still waits for the close. It receives `Defect(ScopeCleanupError)`
containing the typed rejection and the exact cleanup error. The cancellation
sink is empty: the body had already settled. At the same cut the pinned Effect
scope keeps a third reason in its `Exit`: `Die(line failure), Die(release
fault), Interrupt`. If a CLI needs to report that its operator *requested*
shutdown, record that request at the controller. Effna's worker exit tells
whether the body was interrupted, not every request made during teardown.

For concurrent files, construct `checkFile(faults)` **per submission**, even
if the validation logic is shared. The array belongs to the description; it
isn't allocated when the description runs. Reusing one provider for two
cancelled reads produced two `Interrupted` exits and one array ordered by
which release finished first. There is no path or worker ID in those exits
to associate the array entries with inputs. Retaining `(path, worker, faults)`
together is sufficient if the program needs a per-file supervisor report.

Keep `Future<Result<A,E>>` for the normal path for now. If the dispatch and file
consumers both need a uniform supervisor report, test an observation boundary
that joins a worker's terminal result with its cleanup faults without replacing
native cancellation or erasing the typed body failure. This evidence does not
require a general Cause algebra or another cleanup combinator.

## Context: the scope helps; the remaining wiring is local

[`provideScoped`](../scope.md) removed explicit `try`/`finally` and release
coordination across success, returned failure and cancellation from the batch
policy. The application still had to adapt native ownership: `disown` moves the
descriptor into a private `Input` slot, and the finalizer clears the slot and
`adopt`s it back for lexical drop. The resource no longer has compile-time
leak protection while managed this way. A synchronous lexical-only file reader
would not need this adapter; the checker deliberately exercised Effna's lifetime.

The independently written reader needs `Input`; the validator needs no
environment (`null`), and the provider needs only a path (`String`).
[Composition](../../integration/ndjson/check.zena) adds one `provideFrom` to
ignore the file input during validation, a reference-valued error union through
`flatMapUnion`, and one `mapError` to widen acquisition errors to that union.
Widening is error-channel friction, not a service lookup problem. Nothing here
needs keyed lookup or a Layer graph. Keep explicit environments unless multiple
independent services cause repeated wiring across real consumers; then compare
that wiring against keyed provision with a compile-failing missing-service probe.
