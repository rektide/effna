---
type: Roadmap
title: Developing effna as an Effect port
description: Release outcomes, architectural decisions, adoption criteria and stewardship for the Zena port.
resource: /ROADMAP.md
status: proposed
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
updated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-30 }
sources:
  - { resource: "opencode://ses_dd5fbadfeffe4wdIC6RZwr3hd6", title: Qualified context restoration, partial service provision and the remaining scoped acquisition dependency }
  - { resource: "opencode://ses_ddbb6d889ffeupTiGZIDa0f2E9", title: Prioritized the runtime controls and derived the bracket from public masks against Effect 4.1.4 }
  - { resource: "opencode://ses_dde7c1c83ffeq8w6OxYQnI8g44", title: Qualified the one-file caller without changing the batch path }
  - { resource: "opencode://ses_df55df372ffe0n4y1lkV3vMbc2", title: Anchored the lifetime briefs in pinned Effect and distinguished late scope registration from application admission }
  - { resource: "opencode://ses_e00331a18ffe0ztjjlNnk2RsW2", title: Mapped Effna's fronts to native epics and tickets and reconciled their acceptance slices with current evidence }
  - { resource: /design/port/fronts0.gpt62s.md, title: Independent directions, practical entry tickets and what each would buy }
  - { resource: /design/execution/effect-interruption-contract0.gpt62s.md, title: Pinned upstream requirements for interruption, late registration and parent supervision }
  - { resource: /design/execution/kernel-decision0.gpt62s.md, title: Scoped kernel recommendation and the evidence required before a default switch }
  - { resource: /design/port/atlas/dependencies/scheduled.md, title: Original atlas and Core refinements in one mechanically checked schedule }
  - { resource: "opencode://ses_e049c1fa3ffeLeSPXhXzVjKD6E", title: Reproduced premature disconnect against upstream Effect and verified the mapError fix in paired conformance }
  - { resource: "opencode://ses_e05499a46ffeh9thlPHDvm13vP", title: Checked changes CLI shutdown, combined notice and batch lifetimes, and isolated early disconnect in error-translated dispatch }
  - { resource: "opencode://ses_e04ef9b56ffeT48CT5h0Xdd4z7", title: Verified keyed watch shutdown status, the final descriptor read and callable recovery on the supported preview }
  - { resource: "https://github.com/elematic/zena/blob/7e040feb3c2d78aa2479640be43fb4dfecd51946/packages/changes/bin/changes.zena#L288-L302", title: The release-notes CLI consumes the completed Git command, with a local fallback on failure }
  - { resource: "opencode://ses_e0d605ce5ffejkrk9Bh5BN4qZ0", title: Set the development direction after the dispatch application milestone }
  - { resource: /design/port/luffect0.gpt61t.md, title: Original port strategy, upstream drift, and consumer-driven sequencing }
  - { resource: /doc/application.md, title: Current long-lived application boundary }
  - { resource: /doc/exit.md, title: Worker outcome and combined-cause limits }
  - { resource: "https://github.com/Effect-TS/effect/tree/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect", title: Canonical Effect 4.1.4 baseline }
  - { resource: "https://github.com/rektide/zhakram/blob/5e90e7d211b7b482c40a4e5e34f926c3cfc57af3/README.md", title: Candidate downstream with real component resources and host-side observation }
---

# Developing effna as an Effect port

**Target:** a Zena application author can write typed business operations, assemble their services once, and rely on the runtime to stop work and release host resources on shutdown. Effect is the specification for those observable behaviors. Zena tasks are the current implementation. Luffect is a source of porting lessons.

The dispatch application established that these pieces compose in one domain. It remains a regression fixture. The next adoption milestone is a second, independently useful application with a real host resource. Another dispatch example cannot establish that milestone.

The [Effect atlas](design/port/atlas/README.md) maps the full port. The package now ships [one interpreted `Effect`](README.md).

## Base Effect parity first

1. **One public computation type — shipped at `c0973afc`.** The root and `/effect` export the interpreter’s `Effect<A, E, R>`. `/exit` and `/cause` describe its outcomes. The callable representation and `/program` are retired. Use the [module crosswalk](design/execution/layout0.gpt62a.md#crosswalk) for ownership.
2. **Compare the surface that already exists.** Take [Effect.ts at 4.1.4](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts) in one hand and a Zena call site in the other. Check laziness and zero-argument thunks for `sync`/`suspend`; success, error and requirement types through `map`/`flatMap`; typed versus cause recovery (`matchEffect`/`matchCauseEffect`); and the `Exit` received at the runner. Record a Zena adaptation only where a direct translation actually fails.

The test for this milestone is small: an installed caller composes root and `/effect` values without conversion; construction runs nothing; success runs the continuation once, typed failure skips it, and a recovery can change the error type. Compare the exits with the pin. No additional runtime facility is a prerequisite for deciding which type callers import.

## Runtime foundation milestone

**Build the controls a library needs to run work safely.** A public operation belongs in this milestone if it lets a caller compose, start, pause, resume, observe, interrupt or finalize a computation, or change the context in which it runs. Put an operation in the interpreter only when it needs access to the running fiber or its stack. First try deriving it from existing controls, as `acquireUseRelease` now does.

| Chunk | What works now | Completion test |
|---|---|---|
| 1. Composition, outcomes and interruption | Stack-safe bind, cause capture/replay, finalization, interruptible regions and both restore masks. Seven direct mask cases and fifteen bracket cases match the pin. | Expose upstream-shaped typed and cause matching, including changing the error type; preserve the ordered pending interruptors across recovery, nested masks and release. Check mixed causes against the pin. |
| 2. Context and provision | [Typed services](doc/context.md), immutable bindings, lazy references and a per-run restoration frame. | Passed: nested success, outer recovery after a parked override, isolation across runs, and masked releases around an interrupted provision. Child inheritance awaits supervised fork. |
| 3. Host suspension, scheduling and runners | Inline execution can hand the *same run* to a live fiber; native future drain, external stop and start hooks have tests. | Qualify the public callback adapter (inline, parked, late and cancelled), explicit yield, per-run scheduling/options and fork/observe. No double resume, lost release or restarted work across any runner boundary. |
| 4. Structured ownership | A root handle can interrupt and observe one fiber. The lexical bracket releases one handle. | Fork a supervised child; distinguish observing it from joining and replaying its exit. Interrupt the parent with child release held: the parent publishes only after child cleanup. Use the same controls for sequential Scope close and late registration. |

**Exit test:** an installed package exposes one interpreted `Effect`. A library built through public imports supplies a service, supervises a child doing native I/O and releases it under interruption. Compare observer timing, environment restoration and the ordered exit with Effect 4.1.4. Queue, Layer, Stream and application policies then build on these controls. A new opcode for one of those libraries needs a concrete operation that the foundation cannot express.

## Release outcomes

The following application and adoption briefs record the pre-cut experiments. Read their callable capabilities as historical evidence; [the package surface](README.md) and [handoff](HANDOFF.md) describe what ships.

| Stage | Work and dependency | Evidence required to call it done |
|---|---|---|
| Application core — existing baseline | Composition and recovery; scoped services; bounded work, deadlines, retry, worker exits and application shutdown. | The [public package](packages/effna/zena-package.json), [dispatch consumer](fixtures/callable/examples/dispatch-application.zena) and [scope](doc/scope.md), [queue](doc/queue.md) and [application](doc/application.md) contracts are the starting point. They establish behavior on the pinned preview. |
| Compare against Effect — active | The [paired suite](conformance/README.md) covers short-circuiting, retry, release order, a failed body with failed cleanup, and cancellation before and during cleanup. | `node conformance/run.ts` checks both implementations. For deliberate differences it prints both native outcomes and checks each against its own expectation. Missing one side is an incomplete comparison. |
| Adopt outside dispatch — local trial | [zhakram's guest](doc/consumer/zhakram.md) remains parser-blocked. The [NDJSON prototype](doc/consumer/ndjson.md) qualifies real descriptor cleanup. The [Zebra trial](fixtures/callable/integration/zebra/check.sh) applies the public package to an existing service subprocess lifetime on the supported preview. | A host can qualify the local patch, but adoption still requires a maintained downstream to use it. Compare against the smallest correct native implementation and show what the application no longer has to do by hand. |
| Establish the supported core — release candidate | Use those two consumers and the comparison results to decide which exports to support together. Resolve or explicitly constrain the two architectural questions below. | A clean downstream can obtain the declared package files and run the quickstart. CI runs public tests, cross-language comparisons and downstream smoke checks on named toolchain versions. Publish a support table by **behavior**: matched, Zena adaptation, experimental, or absent. A version bump alone does not establish this. |

## Decisions with consequences for the whole port

Choose consumers by **who has to release the handle**. For example, Zena's
[`changes notes --preview`](https://github.com/elematic/zena/blob/7e040feb3c2d78aa2479640be43fb4dfecd51946/packages/changes/README.md)
starts `git tag --list`, but the application only gets a `ProcessResult`.
On the supported preview, a host trace showed `wait4` reaping Git before the
CLI reported the notes path. When Git failed, the CLI warned and still wrote
the notes. Adding an Effna scope there would remove no manual cleanup. A
service subprocess which must outlive its start call poses a different question.

The [local Zebra watch trial](doc/consumer/zebra.md) now reports a service
shutdown failure separately from the build result. After a successful build,
the driver reported `build succeeded (3 ran)`, identified the service that
exited 17, and exited **1**. The host trace showed both children reaped before
the report. Clean shutdown still exited **0**. The [status policy](fixtures/callable/integration/zebra/watch-stop-status.patch)
belongs to the downstream reporter.

On cancellation, callable `flatMap` and `flatMapUnion` wait for the active
operand. The [NDJSON check](doc/consumer/ndjson.md#cancellation-during-a-composed-read)
observed the final read, one close, then interruption. The same ordering holds
through `map`, `catchIf`, `retryOnce`, and sequential `partition`: in a combined
check of the [notice caller](fixtures/callable/examples/test/notice-settlement_test.zena), delivery
made its last use of the mailer before disconnect, and the next item never started.

The [dispatch build](fixtures/callable/examples/dispatch-build.zena) wraps delivery in `mapError`.
That wrapper used to disconnect the journal before it flushed an accepted
receipt. The [paired regression](conformance/README.md) now runs dispatch
both directly and through error translation on Effna and pinned Effect. On
cancellation, both keep the journal open until it flushes receipt `7`, then
disconnect once before the caller observes interruption. Neither translates
cancellation into a typed error.

1. **Where must a combined failure be observable?** Callable Scope preserves a typed body failure plus a release fault in `ScopeCleanupError`; interruption plus release faults can require a caller-owned sink. `Program` already carries a structured `Exit` in paired core cases. The interpreted lifetime gate is whether both cancellation cuts preserve the complete cause after release, for an outer finalizer and an independent observer, without a sink. Cancelling the host owner may still propagate native cancellation; observing a fiber's terminal outcome is a different operation.
2. **How should independently authored services compose?** The interpreted file consumer now gets its path from a typed service. The compiler rejects unmet requirements. Next, test registration-time context when a Scope release outlives its local provider. A shared Layer build additionally needs a memoized result and scope ownership for each observer; the archived callable Layer is evidence, not an implementation of that runtime.

Beyond the core, choose a family with a consumer and a test of the whole job: **state and observation** (`Ref`, `SubscriptionRef`, then stream changes) for a live status view; **data and platform** (filesystem, decoding, error mapping) for an ingest tool; **telemetry** for a host that can actually collect spans. Each is a plausible direction. The second consumer determines which comes first. A new evaluator, broad Schema port or Channel implementation needs a demonstrated blocker that the simpler design cannot meet.

## How work is commissioned and accepted

### Read the atlas as prerequisites, not priority

The [frozen waves](design/port/atlas/dependencies/waves.md) order the original 196 behavior tickets by recorded prerequisites. The [combined schedule](design/port/atlas/dependencies/scheduled.md) also covers 120 Core refinements and can check the snapshot against live Beads. Neither tells us what to build next. A mechanically ready ticket may still need a narrower capability owned elsewhere, and an existing test may already prove the part a consumer needs.

### Fronts worth pursuing

The epics identify owners; the fronts describe what changes for a consumer. These are options, not a release sequence. The [fronts map ⇄](design/port/fronts0.gpt62s.md) gives the entry cut and revisit trigger for each direction, including typed service boundaries.

| Front | Epics and ticket anchors | Next proof and payoff |
|---|---|---|
| **Make shutdown outcomes composable.** Go from waiting for cleanup and reading a separate sink to one outcome that carries interruption and release faults. | `effna-fiber`, `effna-outcome`, `effna-scope`. `effna-scope-cleanup-mixed-exit` closed on the callable adaptation; `effna-scope-on-exit`, `effna-outcome-cause-defect-election`, and `effna-fiber-supervise-parent-lifetime` identify the broader guarantees. | Use a packaged file caller to prove the no-sink outcome. Separately, a gated child release proves structured ownership. Neither proof by itself warrants a default switch. |
| **Make Effna pay its way downstream.** Go from local trials to adoption by a maintained resource-owning application. | `effna-host`, `effna-services`. `effna-services-managed-disposal-order` is closed for eager `Application`; `effna-host-process` describes a wider process-lifetime API, not an adoption ticket. | Take one downstream shutdown path and show what code it can delete versus the smallest correct native solution. Zebra's native shield already wins on a single pool if all it needs is to wait for shutdown. A candidate needs a stronger reason to adopt; it need not wait for `Program`. |
| **Compose typed data pipelines.** Go from one correct bespoke checker to reusable framing, validation and early stop. | `effna-wire`, `effna-schema`, `effna-flow`. `effna-wire-records` and `effna-schema-parse` are starting points; `effna-flow-lifetime` adds owned pull and teardown. | Extract one framing or decoding contract from NDJSON, with tests for chunk boundaries and precise error location. Pure work can proceed without the kernel decision. Require a second boundary or consumer before generalizing to a Stream/Channel API. |
| **Make live work inspectable.** Go from end-of-run reports to a consistent live view of what committed and what is still draining. | `effna-coord`, `effna-observe`. `effna-coord-publish-state-commit` and `effna-coord-publish-state-subscription-lifetime` concern subscribers; `effna-observe-span-scoped-lifetime` concerns recording the owner's exit. | For a live status consumer, compare one snapshot-plus-updates view with two readers and verify that disconnect retires only its reader. If the need is instead a postmortem trace, pair one scoped span with its closing exit before building an exporter. |
| **Recover across process loss.** Go from local receipt repair to resuming work using durable outcomes. | `effna-workflow`, `effna-persistence`, `effna-eventlog`. `effna-workflow-replay` is the starting contract. The lost-ack receipt regression demonstrates local reconciliation, not general workflow replay. | Preserve this as a farther option. Revisit when a consumer needs restart recovery and can demonstrate a committed operation whose result wasn't observed; require the recovery path to avoid repeating the external effect under that consumer's stated storage guarantees. |

**Current priority:** [base Effect parity](#base-effect-parity-first). The broader runtime controls above follow this cut.

### Proposed briefs for the interpreted lifetime front

**Current handoff:** external runner cancellation, the [interpreted resource bracket](design/execution/scope-bracket0.gpt62a.md), and its [first NDJSON file check](HANDOFF.md#completed-one-ndjson-file-check) are verified.

This is a sequence within one front, not a priority order across Effna. These briefs are acceptance slices across waves, conditional on accepting the [scoped kernel direction](design/execution/kernel-decision0.gpt62s.md). Keep one writer on kernel and outcome code; independent framing comparison or downstream qualification can proceed without editing either.

| Slice | Atlas and refinement owners | Evidence to return |
|---|---|---|
| 1. Qualify the existing outcome operations | [`effna-outcome-reasons`](design/port/atlas/dependencies/internals.md#effna-outcome-reasons), [`effna-outcome-exit`](design/port/atlas/dependencies/internals.md#effna-outcome-exit); `effna-outcome-cause-ordered-combine`, `effna-outcome-cause-defect-election`, `effna-outcome-exit-replay` | Start with the three paired `/program` cases and the decoder controls, not a new outcome type. Compare throws and returned cleanup defects; check raw combine vs. election, original payloads, and replay without re-execution. Credit only the exercised subset; do not claim annotations, `Done`, or multi-interruptor parity. |
| 2. Own and drain a root run | [`effna-fiber-async`](design/port/atlas/dependencies/internals.md#effna-fiber-async), [`effna-fiber-run`](design/port/atlas/dependencies/internals.md#effna-fiber-run), [`effna-fiber-observe`](design/port/atlas/dependencies/internals.md#effna-fiber-observe) | External stop and post-start hook: verified (`effna-fiber-run-external-cancellation`, closed). Preserve same-run handoff and drain through cleanup. Full join-as-replay remains a separate fiber-observation contract. |
| 3. Package one resource-owning caller | [`effna-scope-drain`](design/port/atlas/dependencies/internals.md#effna-scope-drain), [`effna-scope-acquire`](design/port/atlas/dependencies/internals.md#effna-scope-acquire), [`effna-scope-on-exit`](design/port/atlas/dependencies/internals.md#effna-scope-on-exit); `effna-scope-cleanup-interrupt-observer` | Use the existing unwinder for a sequential scope. Gate acquisition/registration and close; preserve registration services and exactly-once release. Reuse brief 1's ordered combine and election. From a staged archive, preserve line diagnostics and trace last read, one close, then observation of `Interrupt, Die(close)` with no sink. Pair the cleanup cuts with Effect, including interruption after typed failure while release is parked. |

With the scope drain and observation cuts qualified, [`effna-fiber-supervise`](design/port/atlas/dependencies/internals.md#effna-fiber-supervise) and `effna-fiber-supervise-parent-lifetime` can prove the multi-fiber case: attach a child before its first user step, and hold parent publication until the child's release finishes. That proof is needed before claiming structured parent/child lifetimes, not before the one-file caller.

Keep managed application admission distinct from upstream Scope behavior. At the Effect pin, a finalizer registered after scope close starts runs immediately in the registering computation with the saved close exit. The first closer does not wait for that late registration. Use `IC-SCOPE-LATE` in the [fixed examples](design/execution/effect-interruption-contract0.gpt62s.md#fixed-examples-and-status) when comparing `Scope`; use the separate application contract for refusing submissions.

**Package cut:** promote the interpreted type to `Effect` and retire callable exports. Retain useful caller tests as behavioral evidence. Experimental library coverage can return incrementally; migration of every callable example is not a prerequisite for the cut.

**Adoption remains separate.** NDJSON qualifies a real descriptor, not a maintained downstream. In parallel with the interpreted work, compare a maintained consumer's smallest correct native implementation with the Effna path; show what ownership code disappears and what still needs wiring. Use the [staged package check](integration/package/README.md) at the exact revision it will adopt. Let that result, not the number of ready tickets, select the next library family.

### Completed baseline to retain

The six previous briefs are regression evidence, not queued work: [bounded file traversal](fixtures/callable/conformance/bounded-files-contract.ts), [incremental NDJSON](conformance/incremental-lines-contract.ts), [full queue shutdown](fixtures/callable/conformance/notice-queue-contracts.ts), [journal deadline vs. caller cancellation](fixtures/callable/conformance/journal-deadline-contracts.ts), [lost-acknowledgement reconciliation](fixtures/callable/conformance/receipt-reconcile-contracts.ts), and the [staged callable quickstart](integration/package/README.md). The [workspace CI](.github/workflows/check.yml) runs the comparison suite and negative control alongside package and host checks.

### Acceptance criteria

- For each new or changed public behavior, name the upstream Effect operation in the design and run the same caller scenario against the pinned Effect checkout and Effna. Add or extend a case in the [conformance suite](conformance/README.md) so CI repeats the comparison. For a bug fix, capture what upstream does and how Effna fails before the repair. If the outcomes intentionally differ, assert each and explain the difference; if there is no upstream equivalent (for example, Zebra's process exit code), label the host check separately and compare the underlying Effect behavior wherever it exists.
- The project lead owns the release target, compatibility decisions and downstream acceptance. Give a builder an outcome spanning package, tests and consumer, and let it deliver a series of commits. Keep one implementation writer on a shared surface. Independent comparison and downstream investigation can proceed alongside that writer.
- Review at the points that change the plan: a comparative test disagrees; the second application needs a new abstraction; an upgrade breaks a guarantee; a release candidate is ready. Report those decisions and runnable evidence together. An additional exported function is not a milestone.
- Each upstream or Zena upgrade starts by running the same baseline against the old and proposed pins. Classify differences before changing either expected outputs or public behavior. The pin, examples and support table move together.
- Maintain the comparison harness while qualifying the interpreted lifetime slice and pursuing downstream adoption. Bring the evidence from both to the supported-core review. Reorder for a concrete consumer blocker or an observed contract violation, not a change in topological layer. The [Luffect assessment](design/port/luffect0.gpt61t.md) remains historical evidence for candidate APIs.
