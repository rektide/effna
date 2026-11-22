---
type: Roadmap
title: Developing effna as an Effect port
description: Release outcomes, architectural decisions, adoption criteria and stewardship for the Zena port.
resource: /ROADMAP.md
status: proposed
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
updated: { by: "model:openai/gpt-6.2-sol#high", at: 2026-11-21 }
sources:
  - { resource: "opencode://ses_e00331a18ffe0ztjjlNnk2RsW2", title: Reconciled the roadmap with the reviewed atlas, live schedule and current Program evidence }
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

The [Effect atlas](design/port/atlas/README.md) maps the full port; this roadmap selects the next work from it. The callable API remains the default. [`Program`](doc/program.md) already ships opt-in; the [kernel review](design/execution/kernel-decision0.gpt62s.md) recommends building the next lifetime slice there without switching either default import.

## Release outcomes

| Stage | Work and dependency | Evidence required to call it done |
|---|---|---|
| Application core — existing baseline | Composition and recovery; scoped services; bounded work, deadlines, retry, worker exits and application shutdown. | The [public package](packages/effna/zena-package.json), [dispatch consumer](examples/dispatch-application.zena) and [scope](doc/scope.md), [queue](doc/queue.md) and [application](doc/application.md) contracts are the starting point. They establish behavior on the pinned preview. |
| Compare against Effect — active | The [paired suite](conformance/README.md) covers short-circuiting, retry, release order, a failed body with failed cleanup, and cancellation before and during cleanup. | `node conformance/run.ts` checks both implementations. For deliberate differences it prints both native outcomes and checks each against its own expectation. Missing one side is an incomplete comparison. |
| Adopt outside dispatch — local trial | [zhakram's guest](doc/consumer/zhakram.md) remains parser-blocked. The [NDJSON prototype](doc/consumer/ndjson.md) qualifies real descriptor cleanup. The [Zebra trial](integration/zebra/check.sh) applies the public package to an existing service subprocess lifetime on the supported preview. | A host can qualify the local patch, but adoption still requires a maintained downstream to use it. Compare against the smallest correct native implementation and show what the application no longer has to do by hand. |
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
the report. Clean shutdown still exited **0**. The [status policy](integration/zebra/watch-stop-status.patch)
belongs to the downstream reporter.

On cancellation, callable `flatMap` and `flatMapUnion` wait for the active
operand. The [NDJSON check](doc/consumer/ndjson.md#cancellation-during-a-composed-read)
observed the final read, one close, then interruption. The same ordering holds
through `map`, `catchIf`, `retryOnce`, and sequential `partition`: in a combined
check of the [notice caller](examples/test/notice-settlement_test.zena), delivery
made its last use of the mailer before disconnect, and the next item never started.

The [dispatch build](examples/dispatch-build.zena) wraps delivery in `mapError`.
That wrapper used to disconnect the journal before it flushed an accepted
receipt. The [paired regression](conformance/README.md) now runs dispatch
both directly and through error translation on Effna and pinned Effect. On
cancellation, both keep the journal open until it flushes receipt `7`, then
disconnect once before the caller observes interruption. Neither translates
cancellation into a typed error.

1. **Where must a combined failure be observable?** Callable Scope preserves a typed body failure plus a release fault in `ScopeCleanupError`; interruption plus release faults can require a caller-owned sink. `Program` already carries a structured `Exit` in paired core cases. The interpreted lifetime gate is whether both cancellation cuts preserve the complete cause after release, for an outer finalizer and an independent observer, without a sink. Cancelling the host owner may still propagate native cancellation; observing a fiber's terminal outcome is a different operation.
2. **How should independently authored services compose?** Environments are explicit records; a callable Layer graph can share a recipe by identity. Keep an explicit environment for the first interpreted file consumer, and test that release sees the service supplied at registration. Record the actual wiring in the maintained downstream. Introduce keyed Context/provision if it removes repeated manual wiring across consumers and lets the compiler reject unmet requirements.

Beyond the core, choose a family with a consumer and a test of the whole job: **state and observation** (`Ref`, `SubscriptionRef`, then stream changes) for a live status view; **data and platform** (filesystem, decoding, error mapping) for an ingest tool; **telemetry** for a host that can actually collect spans. Each is a plausible direction. The second consumer determines which comes first. A new evaluator, broad Schema port or Channel implementation needs a demonstrated blocker that the simpler design cannot meet.

## How work is commissioned and accepted

### Read the atlas as prerequisites, not priority

The [frozen waves](design/port/atlas/dependencies/waves.md) order the original 196 behavior tickets by recorded prerequisites. The [combined schedule](design/port/atlas/dependencies/scheduled.md) also covers 120 Core refinements and can check the snapshot against live Beads. Neither tells us what to build next. A mechanically ready ticket may still need a narrower capability owned elsewhere, and an existing test may already prove the part a consumer needs.

### Proposed next briefs, in order

These are acceptance slices across waves, not instructions to finish entire epics. The interpreted briefs are conditional on accepting the [scoped kernel direction](design/execution/kernel-decision0.gpt62s.md). Keep one writer on kernel and outcome code; an independent comparison or downstream qualification can proceed without editing either.

| Slice | Atlas and refinement owners | Evidence to return |
|---|---|---|
| 1. Qualify the existing outcome operations | [`effna-outcome-reasons`](design/port/atlas/dependencies/internals.md#effna-outcome-reasons), [`effna-outcome-exit`](design/port/atlas/dependencies/internals.md#effna-outcome-exit); `effna-outcome-cause-ordered-combine`, `effna-outcome-cause-defect-election`, `effna-outcome-exit-replay` | Start with the three paired `/program` cases and the decoder controls, not a new outcome type. Compare throws and returned cleanup defects; check raw combine vs. election, original payloads, and replay without re-execution. Credit only the exercised subset; do not claim annotations, `Done`, or multi-interruptor parity. |
| 2. Own and drain a run | [`effna-fiber-async`](design/port/atlas/dependencies/internals.md#effna-fiber-async), [`effna-fiber-run`](design/port/atlas/dependencies/internals.md#effna-fiber-run), [`effna-fiber-observe`](design/port/atlas/dependencies/internals.md#effna-fiber-observe), [`effna-fiber-supervise`](design/port/atlas/dependencies/internals.md#effna-fiber-supervise); `effna-fiber-run-external-cancellation`, `effna-fiber-supervise-parent-lifetime` | Preserve same-run handoff and one-shot resumption. Gate native teardown to distinguish host-owner cancellation from a cancelled observer. For structured children, register before the child's first user step and observe parent completion only after the child's gated release. Start with passive observation; implementing join requires saved-exit replay. Use the minimal lifetime owner needed for this cut; shared Scope close is qualified in the next brief. |
| 3. Package one resource-owning caller | [`effna-scope-drain`](design/port/atlas/dependencies/internals.md#effna-scope-drain), [`effna-scope-acquire`](design/port/atlas/dependencies/internals.md#effna-scope-acquire), [`effna-scope-on-exit`](design/port/atlas/dependencies/internals.md#effna-scope-on-exit); `effna-scope-cleanup-mixed-exit`, `effna-scope-cleanup-interrupt-observer` | Use the existing unwinder for a sequential scope. Gate acquisition/registration and close; preserve registration services and exactly-once release. Consume ordered combine and election from brief 1 before counting mixed cleanup, regardless of the ready flag. From a staged archive, run an isolated interpreted one-file NDJSON path: preserve line diagnostics and trace the last read, one close, then observation of `Interrupt, Die(close)` with no sink. Pair the cleanup cuts with Effect, including an interrupt after typed failure while release is parked. |

**Qualification is not a cutover.** Keep the current callable quickstart, bounded checker, and dispatch and Zebra checks running while qualifying the candidate. Before changing a default import, require a separate review: the packaged candidate runs the public composition, retry and scope comparisons (and a deliberate mismatch fails), exported dependents build and retain their behavior, and the behavior support table names the remaining adaptations. Decide the migration from real callers rather than keeping two public runtime APIs indefinitely by default.

**Adoption remains separate.** NDJSON qualifies a real descriptor, not a maintained downstream. In parallel with the interpreted work, compare a maintained consumer's smallest correct native implementation with the Effna path; show what ownership code disappears and what still needs wiring. Use the [staged package check](integration/package/README.md) at the exact revision it will adopt. Let that result, not the number of ready tickets, select the next library family.

### Completed baseline to retain

The six previous briefs are regression evidence, not queued work: [bounded file traversal](conformance/bounded-files-contract.ts), [incremental NDJSON](conformance/incremental-lines-contract.ts), [full queue shutdown](conformance/notice-queue-contracts.ts), [journal deadline vs. caller cancellation](conformance/journal-deadline-contracts.ts), [lost-acknowledgement reconciliation](conformance/receipt-reconcile-contracts.ts), and the [staged callable quickstart](integration/package/README.md). The [workspace CI](.github/workflows/check.yml) runs the comparison suite and negative control alongside package and host checks.

### Acceptance criteria

- For each new or changed public behavior, name the upstream Effect operation in the design and run the same caller scenario against the pinned Effect checkout and Effna. Add or extend a case in the [conformance suite](conformance/README.md) so CI repeats the comparison. For a bug fix, capture what upstream does and how Effna fails before the repair. If the outcomes intentionally differ, assert each and explain the difference; if there is no upstream equivalent (for example, Zebra's process exit code), label the host check separately and compare the underlying Effect behavior wherever it exists.
- The project lead owns the release target, compatibility decisions and downstream acceptance. Give a builder an outcome spanning package, tests and consumer, and let it deliver a series of commits. Keep one implementation writer on a shared surface. Independent comparison and downstream investigation can proceed alongside that writer.
- Review at the points that change the plan: a comparative test disagrees; the second application needs a new abstraction; an upgrade breaks a guarantee; a release candidate is ready. Report those decisions and runnable evidence together. An additional exported function is not a milestone.
- Each upstream or Zena upgrade starts by running the same baseline against the old and proposed pins. Classify differences before changing either expected outputs or public behavior. The pin, examples and support table move together.
- Maintain the comparison harness while qualifying the interpreted lifetime slice and pursuing downstream adoption. Bring the evidence from both to the supported-core review. Reorder for a concrete consumer blocker or an observed contract violation, not a change in topological layer. The [Luffect assessment](design/port/luffect0.gpt61t.md) remains historical evidence for candidate APIs.
