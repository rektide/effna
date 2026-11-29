---
type: Guide
title: Run the Effna differential contract suite
description: Compare callable and interpreted Effna scenarios with live executions of pinned Effect source.
resource: /conformance/README.md
status: exploratory
generated:
  by: model:openai/gpt-6.2-sol#high
  at: 2026-11-20
updated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-28 }
sources:
  - { resource: "opencode://ses_ddbb6d889ffeupTiGZIDa0f2E9", title: Verified public interruption regions including redelivery after protected finalizer recovery }
  - resource: "opencode://ses_dde9ce34affeSRMhAPF0x9FgZc"
    title: Compared fifteen lexical acquireUseRelease cases including pending stops during acquisition
  - resource: "opencode://ses_ddecdebc9ffeNo3QZnoQ3mREzX"
    title: Compared the start hook at both pins, including synchronous throws, and tested listener order with a negative control
  - resource: "opencode://ses_df55df372ffe0n4y1lkV3vMbc2"
    title: Compared pre-stopped, interrupted and completed public runs with Effect's AbortSignal runner
  - resource: "opencode://ses_e048991dfffeXdTQ55eQ1ruNkG"
    title: Verified graceful draining and forced shutdown with a full queue and a parked notice producer
  - resource: "opencode://ses_e048ffa3fffeJVeYyWmS4kW68N"
    title: Verified bounded file traversal against Effect.forEach and traced descriptor release
  - resource: "opencode://ses_e048ffa36ffermC7D6cMi9a0Lq"
    title: Compared the dispatch journal deadline with caller cancellation against pinned Effect
  - resource: "opencode://ses_e05499a46ffeh9thlPHDvm13vP"
    title: Integrated the deadline comparisons into the main runner
  - resource: "opencode://ses_e049c1fa3ffeLeSPXhXzVjKD6E"
    title: Compared direct and mapped dispatch receipt cleanup against pinned Effect before and after the callable fix
  - resource: "opencode://ses_e0549602dffeQVZUobnuTs6l98"
    title: Compared native cleanup outcomes at both cancellation cuts and after a fault in managed disposal
  - resource: "opencode://ses_e07f5b1f2ffeGmFjJUZGWs6MbU"
    title: Added the three interpreted-program scenarios and wired them into the pinned comparison
  - resource: "opencode://ses_e084447bbffeZMOFcT19UmsYvu"
    title: Reran the comparison against the relocated core package
  - resource: "opencode://ses_e08c8e396ffeKdME3SnkBPKWuy"
    title: Implemented and exercised the three live comparisons, negative control, and missing-side handling
  - resource: https://github.com/Effect-TS/effect/tree/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect
    title: The exact Effect 4.1.4 source used as the reference
  - resource: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4272-L4304
    title: Effect onExit handles both callback throws and returned cleanup effects
  - resource: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Effect.test.ts#L3374-L3392
    title: Effect's outer onInterrupt sees interruption after an inner finalizer throws
  - resource: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ManagedRuntime.ts#L401-L428
    title: Effect closes admission, then signals external waiters when disposal finishes, even on a fault
  - resource: https://registry.npmjs.org/-/npm/v1/attestations/effect@4.1.4
    title: Provenance tying the npm tarball to an earlier commit
  - resource: https://github.com/elematic/zena/releases/tag/v0.0.2-preview.1
    title: Pinned Zena compiler and runtime release
---

# Differential contract suite

Run `node conformance/run.ts` from the repository root. The runner executes the
[Effect source probe](effect-probe.ts) and the [Effna Zena probe](effna-probe.zena)
and compares their observations. This complements `zena test`; a match covers
only these scenarios, not general Effect compatibility.
The Zena probe depends on [the core package](../packages/effna/zena-package.json)
through [its workspace manifest](zena-package.json). The interpreted cases use the opt-in
`rektide:effna/program` API from [the program probe](program-probe.zena),
compared with [the Effect program reference](program-reference.ts). No probe
imports private Effna modules.

## One-time setup

Use Git, Node 24 or newer (verified with 26.6.0), and Zena **0.0.2-preview.1**.
Fetch the exact Effect **4.1.4** source into the ignored dependency directory:

```sh
git init conformance/.deps/effect
git -C conformance/.deps/effect fetch --depth=1 https://github.com/Effect-TS/effect.git 82904fe2d693f175e1cad7e0d755d6538ae8490a
git -C conformance/.deps/effect checkout --detach FETCH_HEAD
```

Alternatively, set `EFFECT_CHECKOUT` to an existing Git checkout at that commit,
with no modifications in `packages/effect`. No npm install or upstream build is
needed: Node loads these TypeScript modules directly. The npm `effect@4.1.4`
tarball came from `289a53f7`, not `82904fe2`.

Get Zena from the [preview release](https://github.com/elematic/zena/releases/tag/v0.0.2-preview.1)
and put `zena` on `PATH`, or set `ZENA` to the binary path. For example, on x86-64 Linux:

```sh
mkdir -p conformance/.deps/zena
asset=zena-v0.0.2-preview.1-x86_64-unknown-linux-gnu.tar.gz
curl -fsSL "https://github.com/elematic/zena/releases/download/v0.0.2-preview.1/$asset" -o "conformance/.deps/$asset"
printf '90af3ae232d8d864665d51dc5afc4453447ffe48e4b77e71d39f2351e18ad430  conformance/.deps/%s\n' "$asset" | sha256sum -c - &&
  tar -xzf "conformance/.deps/$asset" -C conformance/.deps/zena
export ZENA=conformance/.deps/zena/zena
node conformance/run.ts
```

## What is compared

| Scenario | Observable contract | Adaptation |
| --- | --- | --- |
| `typed-short-circuit` | Lookup fails with `missing`; the delivery continuation never runs. | Effect has no service requirement; Effna runs with a `null` environment. |
| `retry-exhaustion` | Two zero-delay recurrences give three ordered attempts and return the last typed failure, `busy:3`. | Each probe uses its runtime's public `retry` and `Schedule.recurs(2)` / `recurs(2)`. No timer or clock comparison. |
| `scope-close` | Socket and session acquire in order; after the body, the session finishes closing before the socket begins closing; both releases finish before the caller sees `used`. | Effect supplies a scope through its environment and yields during release. Effna passes the scope explicitly, supplies a run-local cancellation fault sink, and awaits a microtask during release. Neither probe uses wall-clock delays or observes a release exit. |
| `scope-cleanup-throw` | Inner cleanup reads `Err(body-marker)` and throws synchronously. The outer finalizer runs once and sees both markers after cleanup. | Effect's outer `onExit` sees `Die(body-marker), Die(cleanup-marker)` in order. Effna's outer `finally` sees a thrown `ScopeCleanupError` with the typed body `Result` and the original release `Error`. |
| `scope-cleanup-gated` | Inner cleanup reads the same `Err`, returns work that parks, then defects after the gate opens. While parked, neither the outer finalizer nor the caller observes a terminal outcome. | Same failure evidence as `scope-cleanup-throw`, but the release callback returns an Effect / `Future<void>` instead of throwing during invocation. |
| `scope-cleanup-success-throw` | After a successful body, throwing cleanup contributes the only failure evidence. Neither interrupt handler runs. | Effect reports one `Die`. Effna retains the successful body `Result` as evidence alongside the one release fault; it is not another failure. |
| `scope-cleanup-err-clean` | Successful cleanup leaves `Err(body-marker)` unchanged for the outer finalizer and the caller. Neither interrupt handler runs. | Effect retains one `Fail`; Effna returns an `Err` tuple, not a thrown defect. |
| `scope-cleanup-interrupt-throw` | Cancel a parked body. A separate gate keeps its throwing cleanup pending; the outer interrupt handler runs once after cleanup and before the independent observer sees the worker exit. | Effect reports ordered `Interrupt(23), Die(cleanup-marker)` and passes interruptor `23` to `onInterrupt`. Effna's native `cancel` path has no interruptor ID. The observer sees `Interrupted` and reads the exact release error in the sink at first observation, before joining. |
| `scope-cleanup-late-interrupt` | Cancel only after the typed body failed and cleanup parked. The outer observer and worker stay pending until release. | Effect reports ordered `Die(body-marker), Die(cleanup-marker), Interrupt(23)` and runs `onInterrupt`. Effna sees `Defect(ScopeCleanupError)` with the original body `Err` and cleanup `Error`; the interrupt handler does not run and the sink stays empty. The [NDJSON host test](../integration/ndjson/check.sh) checks this cut against a real descriptor. |
| `managed-disposal-fault` | An admitted worker uses the service and is interrupted. Both external disposers wait through the gate in the one layer release, which then faults. Work submitted during release or after disposal never runs. | Effect's first `disposeEffect` gets the exact `Die(release-error)`; the overlapping and later disposers succeed. Effna's three `dispose()` calls throw the same `ScopeCleanupError` containing the exact release error. Denied work sees `Die("ManagedRuntime disposed")` on Effect via `runPromiseExit`, but `AdmissionClosed` on Effna, not the admitted worker's `Interrupted`. |
| `map-error-drain` | Cancel the journal after it receives accepted receipt `7`. With and without `mapError`, the worker and observer stay pending and the lease stays open while the journal's final use is gated. Opening the gate lets the journal flush `7` before exactly one disconnect, then the observer sees interruption. The translator never runs. | Effna runs the real dispatch example with test ports under `provideScoped`; Effect recreates the outbox/journal composition under `scoped`/`acquireRelease` and calls the public `Effect.mapError`. Effect observes `Exit.Failure` with only `Interrupt(23)`; Effna observes native `Interrupted` with no ID. |
| `program-cause-replay` | Raw combination keeps `Fail(typed)` then `Die(raw-defect)` and drops the equal second `Fail`. Both capture and replay expose the same reasons; the producer runs once. | Effect's captured `Exit` is already an effect. Effna replays the captured value with `fromExit` under `runFutureExit`, not by rerunning the producer. |
| `program-catch-if` | The predicate sees only `first`. Accept calls the handler with `first` and returns `recovered:first`; decline (which would accept `second`) never calls the handler and retains both failures in order. | The trace records the accept result; the record's outcome is from the decline run. |
| `program-finalizer-defect` | The finalizer sees `Fail(body-failed)` and throws while constructing cleanup. The finalized cause is `Die(body-failed)` then `Die(finalizer-threw)`, with both original payloads. Neither typed predicate nor handler runs. | Both probes inspect finalization before typed recovery, which could otherwise hide where retagging occurred. Effna runs recovery on the replayed exit; it does not rerun the body or finalizer. |
| `bracket-*` (15 cases) | Gate acquire, use and release separately; compare callback order, release input and joined exit. A stop during successful acquire still calls the use factory but skips its body; inside a masked finalizer the body runs. A construction throw, typed use/close failures, and a stop during a faulting release have distinct ordered causes. | Both sides run with a live owner and external stop. The [Effect reference](bracket-reference.ts) and [public Program probe](bracket-probe.zena) compare reasons and held gates. [Local tests](../packages/effna/test/bracket_test.zena) cover native owner cancellation, budget-one yields and nested ownership. |
| `mask-*` (7 cases) | Gate protected work, request a stop, then compare which factory and body execute across explicit, inherited and restored interruptibility. Recovery inside protected cleanup must still publish `Interrupt` on return. | The [Effect reference](mask-reference.ts) calls `restore(p)`; the [Zena probe](mask-probe.zena) calls `restore.apply(p)` on a polymorphic handle. |
| `stop-pre-inline`, `stop-pre-parked` | A pre-stopped signal lets the first slice finish. Inline success wins; a parked body starts, is interrupted, and returns `Failure(Interrupt)` only after gated release. | Effect passes `AbortSignal` to `runPromiseExit`; Effna passes `StopController.signal` to `runFutureExit` in a live owning task. |
| `stop-live-parked`, `stop-completion-first` | An interrupted run stays pending through release. Of three runs sharing one signal, one finishes normally before stop; both still-parked peers receive `Interrupt`. | The observer compares reason tags and event order. The Effna unit suite separately exercises listener removal at fiber completion and native owner cancellation. |
| `IC-START-HOOK` | Pre-stopped inline success skips the hook. A parked run calls it once: either finish before a late stop, stop inside the hook, or enter the hook with pre-stop already delivered. In each parked run a gate holds publication; the retained handle and runner agree on the final exit. | The hook samples the parked operation's own `AbortSignal` / native `CancelScope`. On Effect the probe also counts signal accesses on inline exit, inspects listener installation/removal and checks handle identity against `runFork`'s return. On Effna the public probe observes the same run via `awaitExit()`; [unit tests](../packages/effna/test/external-stop_test.zena) check exact handle identity, registration count, and interruption via the retained handle alone. |
| `IC-START-HOOK-THROW` | The hook saves the fiber and throws. The caller catches the original error before receiving a future or Promise. The parked body stays pending without starting release. Complete one such run normally; stop another via its still-attached signal. Each releases once, and a late read sees its own terminal exit. | The reference calls the pinned `runPromiseExit` directly. It checks listener counts after the throw and after the fiber exits; the [Effna unit tests](../packages/effna/test/external-stop_test.zena) inspect registration counts at the corresponding points. |
| `IC-SAME-TURN` | Start a run on a pending host result. Complete that result successfully and immediately stop the run in the same turn. Both runners report `Failure(Interrupt)`. | Effna's `fromFutureResult` receives the actual future of a `Completer<Result<…>>`; `Effect.promise` receives the actual JS Promise. A direct `Effect.callback` resume has different timing; the standalone witness below exercises it. |

In the stop-inside-hook case the operation must already have received the request **before the hook returns**. In the pre-stop case the operation must already show the request **on hook entry**. Merely seeing the controller's stopped flag, or later observing `Interrupt`, establishes neither ordering. The gate keeps the fiber pending without requiring both runtimes to enter release on the same stack. For hook usage and synchronous errors see [Keep a handle to one check](../doc/program.md#keep-a-handle-to-one-check).

See the Effna [retry guide](../doc/retry.md) and [scope guide](../doc/scope.md)
for the timing and cancellation contracts outside these comparisons.

**Which upstream async primitive are you comparing?** Run
`node design/execution/witness/host-interrupt-reference.ts` from the repo root for
four Effect-only controls at the same pin. Resolving a native Promise and aborting
in the same turn gives `Interrupt`; directly resuming a parked `Effect.callback`
with `succeed(42)` before abort gives `Success(42)`. Aborting foreign work can
precede its settlement, whereas an interruption cleanup explicitly returned by
`Effect.callback` runs before the fiber publishes its exit. Use the corresponding
primitive when writing a paired test. These controls are not Effna parity cases.

The [incremental NDJSON cases](incremental-lines-contract.ts) compare framing, EOF, early rejection, and a typed read error against upstream `Stream.decodeText` and `Stream.splitLines`. Two differences are checked on purpose: Effect accepts bare CR as a line terminator and replaces malformed UTF-8; the checker uses LF or CRLF and reports malformed UTF-8 as a typed record error with its line number.

The [notice queue cases](notice-queue-contracts.ts) gate the delivery of Ada while Ben is buffered and Cy's offer is waiting. Graceful `end` lets the worker deliver all three in order. Immediate `shutdown` refuses Cy, drops Ben, and lets Ada's in-flight delivery finish. The terminal take on shutdown gives `Interrupt` on Effect and `TakeStop.Shutdown` on Effna.

The [receipt reconciliation cases](receipt-reconcile-contracts.ts) interrupt an append before commit or after commit but before acknowledgement. Both callers let the append settle, then look up the receipt before attempting repair. Even after two serial repairs, one send produced one journal entry in each run. The [journal guide](../examples/dispatch/receipt-reconciliation.md) explains the authoritative lookup and serialization this application policy requires.

Three [bounded file cases](bounded-files-contract.ts) compare `traverseBounded` with `Effect.forEach` at concurrency two. One file finishing frees its slot only after cleanup, and results retain input order. Owner cancellation waits for both active files. A defect interrupts and drains the active sibling before the original error is reported. The [NDJSON host test](../integration/ndjson/check.sh) separately traces the real reads and closes.

Two [journal deadline cases](journal-deadline-contracts.ts) compare dispatch with upstream `Effect.timeout`. In `journal-deadline`, the 10 ms deadline wins: both observers wait for journal cleanup, and dispatch retains the accepted receipt for repair without resending. In `journal-deadline-caller-cancel`, the caller cancels at 9 ms: the timer is retired, both observers wait for cleanup, and neither run attempts repair. Both cases use `ADAPTED` expectations to distinguish the runtimes' native outcomes from the application's receipt policy.

Both probes emit one `CONTRACT ` JSON line per scenario with
`{id, outcome: {kind, value}, trace}`. The first three cases use `Effect.result`
and Effna's `Result` tuple. The [Effect cleanup reference](cleanup-reference.ts)
and [Effna cleanup probe](cleanup-probe.zena) also include an ordered `native`
array: the inner cleanup, outer finalizer, and worker's first observed exit
on both sides, plus the Effna sink. Effna's release callback takes a resource,
not an exit; it reads the actual body result or cancellation saved by the
probe. Both probes verify the cleanup error's identity before rendering it.

The [managed probes](managed-probe.zena) ([Effect reference](managed-reference.ts))
also emit `native`: the admitted worker's exit, both admission checks, and the
three external disposers' outcomes. Like the [application lifetime test](../packages/effna/test/application_test.zena),
they wait for release rather than sleep. This case gates the failing layer
release, not the worker's cleanup, to focus on the difference in diagnostics.
See the [application guide](../doc/application.md) for the lifecycle contract.

The [receipt probes](map-error-drain-probe.zena) ([Effect reference](map-error-drain-reference.ts))
gate the journal's own final use, not the provider release. They compare that
ordering and the native interrupted exits, not real journal I/O or scheduler
internals. The Effna [boundary tests](../packages/effna/test/translate_test.zena)
separately check synchronous source start, source and translator throws, success
and typed error identity, and cancellation racing a settled failure. Those
checks do not claim equivalence to Effect's defect or callback semantics.

The runner labels scope cleanup, managed fault, and receipt drain `ADAPTED` and
checks both records against their own expectations
([scope cleanup](cleanup-contracts.ts), [managed disposal](managed-contract.ts),
[receipt drain](map-error-drain-contract.ts)). A
changed payload, channel, callback count, or event order fails even if the
two actual records happen to be equal. For the other cases, `MATCH` requires
strict equality between the two probes' full observations.

The interpreted cases use `Exit`: a failed exit is represented by
`{kind: "failure", value: "cause"}`, with its reason tags and payloads in the
trace. The probes render a thrown `Error` by its message, and read a retagged
string as a string. Traces are recorded in observation order and never sorted.
To add a scenario, register its ID in [the runner](runner.ts), implement it on
both sides with the same inputs and observation format, and document any
adaptation that affects the comparison.

## Check that a mismatch fails

```sh
node conformance/run.ts --negative-control
```

The negative control runs both sides but gives Effect one recurrence instead of
two. It must report `MISMATCH retry-exhaustion` with both values and traces and
exit `1`. The other ordinary cases still report `MATCH`, and all
adapted cases still report `ADAPTED`. A normal run exits `0` only when every
case passes. A missing or wrong dependency, incomplete probe, or invalid
observation exits `2` and reports which side did not complete. A failed
native assertion or missing native record leaves that probe incomplete.
The other side still runs; its output alone is not a comparison.
