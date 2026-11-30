---
type: Report
title: Standalone NDJSON checker on the Zena preview
description: A separate package uses Effna to validate NDJSON incrementally and qualify descriptor release and typed failures.
resource: /doc/consumer/ndjson.md
status: exploratory
generated: { by: "model:openai/gpt-6.2-sol#high", at: 2026-11-20 }
updated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-30 }
sources:
  - { resource: "opencode://ses_dd5fbadfeffe4wdIC6RZwr3hd6", title: Migrated the one-file consumer to a typed path service and exercised the staged caller }
  - resource: "opencode://ses_dde7c1c83ffeq8w6OxYQnI8g44"
    title: Qualified the public Program bracket on one descriptor with a live caller and a post-close defect
  - resource: "opencode://ses_e048ffa3fffeJVeYyWmS4kW68N"
    title: Compared bounded traversal and incremental line checking against pinned Effect, including real descriptor shutdown
  - resource: "opencode://ses_e04ef9b56ffeT48CT5h0Xdd4z7"
    title: Reproduced early descriptor close through sequencing and checked native cancellation in both operand positions
  - resource: "opencode://ses_e05499a46ffeh9thlPHDvm13vP"
    title: Cancelled the checker during release, traced its real descriptor, and compared the same cut with pinned Effect
  - resource: "opencode://ses_e084447bbffeZMOFcT19UmsYvu"
    title: Requalified the isolated checker and the public import boundary after the workspace relocation
  - resource: "opencode://ses_e08c8e396ffeKdME3SnkBPKWuy"
    title: Ran the standalone checker with syscall tracing and compared its fault channels with pinned Effect
  - resource: /fixtures/callable/integration/ndjson/check.sh
    title: Standalone package setup, fixture checks, and open/read/close verification
  - resource: /fixtures/callable/integration/ndjson/faults-probe.zena
    title: Typed validation failure and native cancellation, each with a fault after real descriptor release
  - resource: /fixtures/callable/integration/ndjson/sequence-probe.zena
    title: Final read with the real descriptor in the unwind of a cancelled flatMapUnion operand
  - resource: /fixtures/callable/integration/ndjson/bounded-probe.zena
    title: Last reads and real descriptor closes for the two cancelled files in a bounded batch
  - resource: /fixtures/callable/conformance/bounded-files-reference.ts
    title: Gated per-file results using pinned Effect.forEach and Effect.result
  - resource: /conformance/incremental-lines-reference.ts
    title: Pinned Stream.decodeText and splitLines with scripted pulls, EOF and typed validation
  - resource: /design/consumer/incremental-lines0.gpt62a.md
    title: Acceptance cases for bounded file reading and early stop
  - resource: https://github.com/elematic/zena/blob/7e040feb3c2d78aa2479640be43fb4dfecd51946/packages/stdlib/zena/fs/component.zena
    title: Zena preview descriptor opening, reading, and ownership
---

# Standalone NDJSON checker

This is an **external-compatible prototype**, not adoption in another maintained
repository. It is the [roadmap's](../../ROADMAP.md) fallback after the
[zhakram parser blocker](zhakram.md). By default it checks one file at a time.
Each nonblank line must be a UTF-8 JSON object with a non-empty string `id`.
The checker validates lines as bytes arrive, reports the first record failure
per file with a 1-based line number, reports open/read failures, and keeps
checking later files. Exit status is `0` on success, `1` on per-file failure,
and `2` with no inputs. Unexpected defects are not turned into file rejections.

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
The [archived import probe](../../fixtures/callable/integration/ndjson/package-imports.zena) checks that bare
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

## Incremental reads and line boundaries

[`checkRecords`](../../integration/ndjson/check.zena) reuses a 4 KiB buffer and
accumulates only the unfinished line. At each boundary it checks the line's
UTF-8, decodes it and validates it before asking for more bytes. Per-file live
data depends on the chunk size and longest line, not total file size or record
count. One very long record still needs space for its bytes, decoded text and
parsed value. The WASI bridge also has its own bounded read-ahead; a guest pull
is not a syscall boundary.

The [paired reference](../../conformance/incremental-lines-reference.ts) uses
pinned Effect 4.1.4's `Stream.decodeText` and `Stream.splitLines`. Both checkers
preserve `é` split between two chunks, count a split CRLF as one terminator,
count blank lines in physical line numbers without counting them as records,
and handle clean EOF: an unterminated final record is checked, an empty file
has zero lines, and a trailing LF does not create another line. A read error
does not make an unfinished line into an EOF record. After a malformed record,
neither checker validates later records already in that chunk or requests the
next gated chunk. This does not promise that the host reads no byte past the
bad line.

Two differences are intentional:

- **Bare CR.** Effect splits on a lone CR. The checker preserves LF-based
  numbering: CR is stripped only immediately before LF. Two JSON objects
  separated solely by CR are therefore one invalid record on line 1.
- **Invalid UTF-8.** Effect substitutes U+FFFD, and an invalid byte in the
  quoted `id` can therefore still pass JSON validation. The checker returns a
  typed `invalid UTF-8` record error on the physical line, including for an
  incomplete multibyte sequence at EOF. A filesystem read failure remains a
  typed input error instead.

The standalone Linux trace reads a generated file larger than 2 MiB containing
90,003 records, including a line longer than the host read buffer and an
unterminated final record. It reads to EOF and closes before reporting. A
similarly sized file with a malformed line 3 closes after reading a single
256 KiB host block on the pinned runtime, without reading to EOF. Cancelling
after the first chunk of the valid long file also closes without draining the
file; the release-fault probe observes native interruption and the injected
post-close error separately. These are descriptor observations, not limits on
other hosts' read-ahead or measurements of process RSS.

## Opt in to two checks at a time

Pass `--concurrency=2` before the first path:

```sh
zena run --no-cache --dir . main.zena --concurrency=2 fixtures/passes.ndjson fixtures/rejects.ndjson fixtures/after.ndjson
```

The default invocation still reports each file as soon as it settles. The
opt-in waits for the batch and then reports once per path in argument order,
including rejections and missing files. Exit codes and report lines are unchanged.
A slot covers the whole incremental file check, including descriptor release.
Up to two file readers can be active; this is not a parallel-CPU mode.

[`traverseBounded` in the callable package](https://github.com/rektide/effna/blob/4dfbe7edc2666f915f01c17a0806361f2e0f8f8a/packages/effna/src/collection.zena) from
`rektide:effna/collection` takes inputs, a positive limit, and a lazy per-item
effect factory. It returns an ordered array of typed `Result` values, not
separate pass/fail buckets. An unexpected error or cancellation stops admission
and drains started work before the returned future settles. This requires
each effect's future to represent its own cleanup; detached work that outlives
that future is not covered.

On pinned Effect 4.1.4 at `82904fe2` the reference is
`Effect.forEach(files, file => Effect.result(check(file)), { concurrency: 2 })`.
In the [paired probes](../../fixtures/callable/conformance/bounded-files-contract.ts), file 2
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
[bounded cancellation probe](../../fixtures/callable/integration/ndjson/bounded-probe.zena)
parks two reads with actual descriptors, then lets each read real fixture bytes
in its cancellation cleanup. Both descriptors close once before native
interruption is reported, and the tail path is never opened.

## One-file Program with a real descriptor

[`checkOneFile`](../../integration/ndjson/check.zena) uses `acquireUseRelease`
from `rektide:effna/program`. It lifts native open/read/close at the leaves,
reuses the same scanner and typed diagnostics, and starts the read inside the
use Program, not its factory. From `integration/ndjson/`, run:

```sh
zena run --no-cache --dir . one-file.zena fixtures/passes.ndjson
```

The [staged check](../../integration/package/README.md#qualify-the-one-file-ndjson-caller)
compiles the CLI and stop probe in a fresh app against the unpacked source
archive, on Zena 0.0.2-preview.1. Success reports `OK (2 records)` (exit 0);
the invalid fixture reports the original path and line-2 rejection (exit 1).
In both controls `strace` requires a real read and exactly one successful close
of that same descriptor before the report.

The [stop probe](../../integration/ndjson/one-file-probe.zena) leaves the owner
alive and stops with `StopController` while the pull is parked. Cancellation
cleanup remains gated before its first native pull; the result stays pending
and release has not started. Opening that gate lets the pull read the exact
fixture bytes. The Linux trace requires the final-read marker, actual
`pread64`, one actual `close` of the same descriptor, then the release marker
and caller observation. A second gate holds release after the close; the
result is still pending there. Clean release gives `Interrupt`; throwing
after the close gives ordered `Interrupt, Die(close)` with the identical
`Error` in the `Exit` and no separate fault sink.

The [Effect reference](../../integration/package/effect-reference.ts) uses
4.1.4 at `82904fe2` and gates the same bracket cut without filesystem I/O.
This does not interrupt a blocked OS syscall or simulate a failing `close`.
The batch CLI still uses the callable path; its native cancellation and sink
below are separate evidence.

## Cancellation during a composed read

The [sequencing probe](../../fixtures/callable/integration/ndjson/sequence-probe.zena) uses the
checker's `openInput` and `provideScoped` around a `flatMapUnion`. It parks the read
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

[Callable tests](../../fixtures/callable/packages/effna/test/sequence_test.zena) also reproduce
early release in both `flatMap` variants, from either operand position; the
same direct body passes. The second-operand cut starts after a first operand
that really suspends and returns successfully. The probe does not cover
detached work or wrappers that publish their own outcome before their work
settles.

## Callable scope: body result and release faults

[The fault probe](../../fixtures/callable/integration/ndjson/faults-probe.zena) closes the real
descriptor and then injects a release defect; it does not simulate a failed
OS close. The actual line-2 rejection remains in `ScopeCleanupError.bodyResult`
and the original release error is in `.releases`. When an owned worker is
cancelled after reading a chunk, its observer gets `Interrupted`; the original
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

The batch still uses `Future<Result<A,E>>`. The [one-file Program](#one-file-program-with-a-real-descriptor)
keeps both reasons together for a live caller without changing native owner
cancellation or the batch's reporting boundary.

## Context: the scope helps; the remaining wiring is local

[`provideScoped`](../scope.md) removed explicit `try`/`finally` and release
coordination across success, returned failure and cancellation from the batch
policy. The preview's high-level `Descriptor` offers whole-file reads or a
stream that consumes the descriptor. The [adapter](../../integration/ndjson/input.zena)
uses the WASI descriptor's stream and completion future instead, keeping the
descriptor in a private `Input` slot. The finalizer stops the backpressured
stream and awaits its completion before dropping the descriptor. Preview.1
starts the pump at the **first read**, not when it hands out the stream.
Starting that read in the consumer's scope stalled release when the consumer
was cancelled after the first chunk of a long file: the pump could no longer
acknowledge stop. The adapter starts the first read in the bridge's own scope
and explicitly drains it on release. Moving the descriptor with `disown` and
`adopt` trades compile-time leak protection for this explicit scope.

The scanner needs only a pull function, the line validator only a line and its
number, and the provider only a path. [Composition](../../integration/ndjson/check.zena)
widening still needs one `mapError` for acquisition. The one-file program now
reads a [typed path service](../context.md) at open and close. Its caller
supplies `make(filePath, new FilePath(path))`; the scanner and validator still
take ordinary arguments. No Layer graph is needed to own this one descriptor.
