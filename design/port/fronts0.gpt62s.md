---
type: ArchitectureReview
title: Effna's work fronts
description: Compare the directions Effna could take using the existing Beads epics, concrete acceptance cuts, and evidence from consumers.
resource: /design/port/fronts0.gpt62s.md
status: proposed
generated: { by: "model:openai:gpt-6.2-sol#high", at: 2026-11-23 }
sources:
  - { resource: "opencode://ses_e00331a18ffe0ztjjlNnk2RsW2", title: Read the live ticket dispositions and reframed the kernel proposal as one front among several }
  - { resource: /.beads/issues.jsonl, title: Tracked work IDs and recorded dispositions }
  - { resource: /design/port/atlas/README.md, title: Effect 4.1.4 architecture and original ticket inventory }
  - { resource: /design/execution/kernel-decision0.gpt62s.md, title: Interpreted runtime evidence and the file ownership gate }
  - { resource: /doc/consumer/zebra.md, title: Native control and service shutdown in a maintained project, tested locally }
  - { resource: /doc/consumer/ndjson.md, title: Incremental file checking and descriptor lifetime evidence }
  - { resource: "file:///home/rektide/src/rekon/praxis/fronts/README.md", title: Separate strategic options, payoff horizons and tactical moves }
---

# Effna's work fronts

**The choice is which promise to make useful next, not which wave to start.** The atlas names what Effect does. Beads records work and its evidence. The [roadmap ⇄](../../ROADMAP.md#fronts-worth-pursuing) compares near-term priorities. The fronts below group existing epics by what an application author gains; the same epic can serve more than one front. They are not new parent tickets or release commitments.

## Put the foundation to use

**Adopt Effna for host-owned applications** — [`effna-host`](atlas/strata/host.md), [`effna-services`](atlas/strata/services.md), [`effna-scope`](atlas/strata/scope.md). The payoff is a maintained tool that doesn't have to coordinate admission, the last use of each handle, and teardown by hand. `effna-host-process` and `effna-services-managed` bound two shapes of that problem. `effna-services-managed-disposal-order` is already closed for callable Application; it doesn't establish lazy ManagedRuntime parity. First move: qualify one watch/service lifecycle on a maintained consumer revision against the smallest correct native version. Zebra is a candidate and a useful negative result: the native shield already fixes one pool's cancellation; an Effna dependency needs to remove more than that. If it doesn't, take the native fix and ask what another consumer would actually need. This front can advance without choosing an interpreter.

**Make interpreted shutdown composable** — [`effna-program`](atlas/strata/program.md), [`effna-fiber`](atlas/strata/fiber.md), [`effna-outcome`](atlas/strata/outcome.md), [`effna-scope`](atlas/strata/scope.md). The payoff is a caller that can stop work, await all its cleanup and still explain why it failed, without carrying a fault sink through each wrapper. `effna-fiber-run-external-cancellation` separates owner from observer; `effna-fiber-supervise-parent-lifetime` asks whether a parent can settle before its child's release. `effna-outcome-cause-ordered-combine` and `effna-outcome-cause-defect-election` own different rules; `effna-scope-on-exit` consumes them. First move: qualify gated host-owner vs observer cancellation through `/program`. A packaged one-file NDJSON candidate would combine that proof with sequential scope and both mixed-cause cancellation cuts. Once those observation and drain rules hold, add the child-drain proof for structured parent/child lifetimes. None of this needs a default import switch, keyed Context, or a new scheduler. The native closure of `effna-scope-cleanup-mixed-exit` is regression evidence, not the interpreted exit-aware contract.

## Compose adjacent capabilities

**Turn ingest into reusable data tools** — [`effna-wire`](atlas/strata/wire.md), [`effna-schema`](atlas/strata/schema.md), [`effna-flow`](atlas/strata/flow.md), [`effna-host`](atlas/strata/host.md). An ingest author should be able to reuse framing and decoding while choosing file-specific error and delimiter policy. Start with the NDJSON portion of `effna-wire-records`: split a UTF-8 character and a CRLF across pulls, observe valid records before a later bad one, then stop. Compare the actual pinned NDJSON codec here; today's checker comparison is with `Stream.decodeText` and `Stream.splitLines`, and the checker deliberately rejects bare CR as a separator. The existing fixture is app evidence, not a public codec or the JSON-array half of the ticket. `effna-schema-parse` buys reusable path-aware validation if a second format needs it. `effna-flow-source` and `effna-flow-lifetime` become worthwhile when two sources need the same demand and release contract. The framing probe doesn't need a new runtime or general Channel.

**Expose live state safely** — [`effna-coord`](atlas/strata/coord.md), [`effna-flow`](atlas/strata/flow.md), [`effna-reactive`](atlas/strata/reactive.md). A watch or worker-status caller could get a consistent snapshot and subscribe without missing the next committed update or interfering with another reader. `effna-coord-publish-state` and its `effna-coord-publish-state-commit` and `effna-coord-publish-state-subscription-lifetime` cuts specify the useful boundary. First move if a live-status reader appears: race registration with one update, cancel one reader, and show a second reader continues. The current queue tests show handoff and shutdown, not broadcast. Revisit `effna-reactive-registry` when a consumer actually needs derived-state invalidation; don't build it for a single status feed.

**Explain what happened in a running application** — [`effna-observe`](atlas/strata/observe.md) with [`effna-fiber`](atlas/strata/fiber.md) and [`effna-scope`](atlas/strata/scope.md). State answers *what is true now*; tracing answers *which run did this, and how did it end*. `effna-observe-spans` owns ancestry and terminal observation; `effna-observe-span-scoped-lifetime` makes the key distinction between the exit of a wrapped region and its owning scope. First move with a diagnostic caller: local tracer, fixed clock, completed body, still-open owner, gated finalizer, one span end with the owner's exit. An exporter (`effna-observe-export`) matters when there is somewhere to send that trace and a host willing to observe flush on shutdown. It isn't necessary for the first proof.

## Change what Effna can be used to build

**Define a service boundary once** — [`effna-api`](atlas/strata/api.md), [`effna-http`](atlas/strata/http.md), [`effna-rpc`](atlas/strata/rpc.md), [`effna-schema`](atlas/strata/schema.md). The payoff is a shared typed client/server contract. If an actual client and handler need it, `effna-api-execute` offers a bounded test: one declaration, one in-memory call, one typed rejection on the same path. Hold networking and `effna-rpc-session` until a caller needs transport or concurrent conversations. A local fiber sees local cleanup; it doesn't prove remote cancellation has finished.

**Resume across a durable boundary** — [`effna-workflow`](atlas/strata/workflow.md), [`effna-persistence`](atlas/strata/persistence.md), [`effna-eventlog`](atlas/strata/eventlog.md). Here the caller wants to resume after losing the process, not merely cancel a live fiber safely. Dispatch's lost-acknowledgement reconciliation shows why recorded success and observed success differ; it is not durable workflow replay. `effna-workflow-replay` is an entry point if a real workflow must restart: record A's result durably, interrupt during B, then resume the same execution without redoing A. A crash before A's result was recorded still needs external idempotency or an atomic integration. Neither cluster placement nor exactly-once side effects belong in that first promise.

## Suggested next moves

- **For real use now:** qualify the host/adoption front against the native control. Its result can justify Effna use or tell us to leave that consumer native. Beads has host and lifetime contracts, not a ticket that proves a maintainer will adopt the package.
- **For core leverage:** keep the interpreter recommendation open for decision. The next useful witness is owner vs observer, not more constructor surface. Parent vs child is the later multi-fiber cut. See the [proposed briefs](../../ROADMAP.md#proposed-briefs-for-the-interpreted-lifetime-front).
- **For independent implementation work:** the narrow `effna-wire-records` comparison can expose a useful reusable boundary without waiting on either decision. Hold live state, tracing, typed transport and durable replay until their named caller or acceptance cut is in view.

The fronts differ along three axes: **where ownership ends** (run, scope, process, remote peer, durable record), **what the caller needs to observe** (final outcome, ordered data, current state, or history), and **who validates the payoff** (paired probe, packaged consumer, or maintainer). A win on one axis doesn't settle the others.
