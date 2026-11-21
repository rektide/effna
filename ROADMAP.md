---
type: Roadmap
title: Developing effna as an Effect port
description: Release outcomes, architectural decisions, adoption criteria and stewardship for the Zena port.
resource: /ROADMAP.md
status: proposed
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
updated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
sources:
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

1. **Can `Future<Result<A,E>>` carry enough failure information?** Today a typed body failure plus a thrown release error is preserved in `ScopeCleanupError`; interruption plus release faults requires a caller-owned sink. Exercise both in the second consumer and compare with upstream `Exit`/`Cause`. Prefer the current representation while the caller can recover all required information. If it forces the application to reconstruct causes or loses one, decide on a common outcome representation before adding more cleanup combinators.
2. **How should independently authored services compose?** `flatMapUnion` combines reference-valued errors. Environments are explicit records; a Layer graph can share a recipe by identity. Record the actual wiring required by the second application. Introduce keyed Context/provision if it removes repeated manual wiring across consumers; verify unsatisfied requirements at compile time. Keep explicit records if they do the job better on Zena.

Beyond the core, choose a family with a consumer and a test of the whole job: **state and observation** (`Ref`, `SubscriptionRef`, then stream changes) for a live status view; **data and platform** (filesystem, decoding, error mapping) for an ingest tool; **telemetry** for a host that can actually collect spans. Each is a plausible direction. The second consumer determines which comes first. A new evaluator, broad Schema port or Channel implementation needs a demonstrated blocker that the simpler design cannot meet.

## How work is commissioned and accepted

### Next two worker briefs

1. **Check multiple NDJSON files with bounded concurrency** (`effna-program-traverse`). The [checker](integration/ndjson/main.zena) reads one path at a time and reports in argument order. Give it an opt-in limit of two, retaining one outcome per input, including invalid files. Use pinned `Effect.forEach` with `{ concurrency: 2 }` and per-file typed results as the reference. Gate three inputs: the third cannot start until a slot frees; finishing the second first must not reorder output. In a separate cancellation run, hold both active reads in cleanup: neither implementation may report completion early or start the third. Verify descriptor closure on the Zena host as well. Let the public collection API follow what this caller needs.
2. **Compare a journal deadline with caller cancellation.** The [dispatch timeout example](examples/dispatch-timeout.zena) has already sent the message when the journal stalls. Run its clock and cleanup gates against upstream `Effect.timeout` and Effna. First let the deadline win; then, in a fresh run, let the caller cancel before the deadline. Compare when each observer can finish and what outcome it sees. At the application boundary verify that the deadline identifies the accepted receipt and that recording it does not send the message again. Add both cuts to CI; change the timeout implementation only for a demonstrated discrepancy.

The two workers can proceed independently after the reference scenarios are specified. Each owns its consumer and paired probes; one integration pass registers both in the conformance runner.

### Queued after the active pair

| Order | Worker brief | First comparison and acceptance test |
|---|---|---|
| 1a. After bounded files | **Read NDJSON incrementally.** [Input](integration/ndjson/input.zena) reads a whole file into a string and [validation](integration/ndjson/validate.zena) splits it afterward. Validate complete records as bytes arrive. | Run pinned `Stream.decodeText` and `Stream.splitLines` on the same byte chunks. A one-byte-at-a-time reference run preserved `é`, a split CRLF, an empty line, and an unterminated final record. In both implementations, check physical line numbers and stop pulling chunks after the first bad record; on Zena verify the descriptor closes once. Memory should depend on chunk size and longest unfinished line, not file size. |
| 1b. Independent of file work | **Drain a full notice queue during shutdown.** The [one-slot worker](examples/notice-queue.zena) has distinct waiting, buffered, and in-flight notices. Make it observable which were delivered or refused. | In fresh runs of upstream `Queue.bounded(1)` and Effna, fill the slot, park another offer, then request `end` or `shutdown`. Compare the waiting offer, the values subsequently taken, and the terminal take. Gate delivery so a successful offer cannot be mistaken for a delivered notice. Assert the documented [shutdown outcome difference](doc/queue.md) explicitly. |
| 2a. After journal deadlines | **Recover an accepted receipt when acknowledgement is lost.** Extend [dispatch](examples/dispatch-timeout.zena) with a journal that can commit before the deadline but lose its reply. | Compare both runtimes using `Effect.timeout` on the append with two cuts: before commit, and after commit but before acknowledgement. Then run the same application repair policy: look up the receipt and record it if absent. Repair twice; require one send and one journal entry in either case. The timeout is an Effect behavior; deduplication comes from the journal. |
| 2b. Release check | **Run the quickstart from the package that a caller receives.** Stage the [manifest](packages/effna/zena-package.json)'s publishable files and run a fresh application outside the workspace. | Resolve public imports and run a scoped success, typed refusal and interruption against the staged package; compare their observable results to pinned Effect. Check that omitting a required source file makes the consumer fail. Archive contents and import resolution are Zena packaging checks. |

Commission 1a and 1b as the next parallel pair. The queue worker can start even if the bounded-files change needs more work. Start 2a once the deadline comparison settles which outcome the caller can observe; run 2b on the integrated revision intended for downstream use.

### Acceptance criteria

- For each new or changed public behavior, name the upstream Effect operation in the design and run the same caller scenario against the pinned Effect checkout and Effna. Add or extend a case in the [conformance suite](conformance/README.md) so CI repeats the comparison. For a bug fix, capture what upstream does and how Effna fails before the repair. If the outcomes intentionally differ, assert each and explain the difference; if there is no upstream equivalent (for example, Zebra's process exit code), label the host check separately and compare the underlying Effect behavior wherever it exists.
- The project lead owns the release target, compatibility decisions and downstream acceptance. Give a builder an outcome spanning package, tests and consumer, and let it deliver a series of commits. Keep one implementation writer on a shared surface. Independent comparison and downstream investigation can proceed alongside that writer.
- Review at the points that change the plan: a comparative test disagrees; the second application needs a new abstraction; an upgrade breaks a guarantee; a release candidate is ready. Report those decisions and runnable evidence together. An additional exported function is not a milestone.
- Each upstream or Zena upgrade starts by running the same baseline against the old and proposed pins. Classify differences before changing either expected outputs or public behavior. The pin, examples and support table move together.
- The current work order is **comparison harness → external consumer compatibility and adoption → core decisions and release candidate**. Reorder it for a concrete consumer blocker or an observed contract violation. The [Luffect assessment](design/port/luffect0.gpt61t.md) remains historical evidence for candidate APIs.
