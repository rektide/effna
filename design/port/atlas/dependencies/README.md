---
type: ArchitectureReview
title: What underpins each Effect behavior
description: How to use the implementation traces, evidence qualifications and reviewed ticket graph.
resource: /design/port/atlas/dependencies/README.md
status: draft
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e08bcc178ffedVnH9dAJj9hwEj", title: Commissioned and reconciled four reviews against pass-one tickets }
  - { resource: "opencode://ses_e08a80cecffewkyXypTKmMbJIk", title: Terra High — runtime, lifetimes, services, time and persistence }
  - { resource: "opencode://ses_e08a80ce5ffeexXEQLYWPI0KkN", title: Terra High — values, collections, wire formats, crypto, CLI and GraphQL }
  - { resource: "opencode://ses_e08a80ccaffeCoSklK3FjiFmFK", title: Terra High — streams, coordination, host, transactions, RPC, cluster and workflows }
  - { resource: "opencode://ses_e08a80cbdffefukyRscjB15Zga", title: Terra High — schemas, telemetry, AI, HTTP, SQL, event log and chat }
  - { resource: /design/port/atlas/pass-two.md, title: Dependency review brief }
  - { resource: "opencode://ses_e085af84affeDyMDs5aXq80j6O", title: Separated snapshot scheduling across both ticket cohorts from the frozen atlas review }
---

# What underpins each Effect behavior

**[Read the 196 implementation notes](internals.md)** or use `bd show <ticket-id>`. Each note follows an operation through Effect 4.1.4 to the code responsible for its observable behavior. It cites exact source ranges and identifies the cut a Zena implementation must preserve. Where the source supports a narrower claim than the provisional acceptance case, use the qualification on the ticket when designing the port test.

For example, [`effna-services-memo`](internals.md#effna-services-memo) traces how a layer memo entry publishes a deferred *before* construction finishes, counts consumers in their scopes, and releases the acquisition only when the last consumer leaves. Interrupting a later waiter and interrupting the initiating builder are different tests. The [reviewed graph](waves.md) records both shared completion and lifetime ownership as prerequisites.

[`effna-scope-acquire`](internals.md#effna-scope-acquire) makes the complementary distinction: `uninterruptibleMask` is exactly how upstream protects registration, but the whole nested masking API need not precede acquire/release if the target supplies an atomic shield for that handoff. Dropping the guarantee would be a port bug; implementing it with a different primitive need not be.

## How to read a wave

The waves below describe only the **original 196 atlas contracts**. To see both those tickets and the Core refinements, use the separate [scheduled-work view and read-only live check](scheduled.md). Mechanical readiness in that view is not semantic readiness.

Four Terra High reviewers worked one epic at a time. All 29 [epic receipts](reviews/) remain as written. The [lead decisions](decisions.json) record changes to proposed edges and clarifications after the four reviews were joined. The 95 proposed edges became 112 after reconciliation; eight redundant direct edges were removed because a prerequisite already reaches the same ticket. The resulting graph has **104 direct prerequisites and six waves**. Each arrow runs from dependent to prerequisite. The notes retain the underlying reason even for a transitive dependency.

The first wave is large: 111 tickets have no *whole-ticket* blocker in this graph. That does not make them inexpensive or production-ready. For example, one can test static HTTP responses against a fake filesystem and metadata provider; the actual filesystem, ETag and conditional-response call path is on the ticket. Wave membership alone is insufficient guidance for choosing what to build.

Other important qualifications include [ScopedCache shutdown](internals.md#effna-scope-cache), [RPC interruption versus observed remote cleanup](internals.md#effna-rpc-session), [which flags actually appear in CLI completions](internals.md#effna-cli-help), and [when workflow replay can repeat an external effect](internals.md#effna-workflow-replay).

## Reproduce

```sh
python -B design/port/atlas/atlas.py --verify-pass-one
python -B design/port/atlas/dependencies/graph.py --render --verify
```

The first command checks the frozen pass-one inventory. The second validates one review per original child, checks every cited range against the pinned tree, rejects cyclic graphs, reduces redundant edges, and renders the original notes and waves. Its live check requires the generated implementation note to be present (appended notes are allowed); it checks direct blockers within atlas IDs and the epic parent. It does not cover refinement records or readiness. An implementation trace is a source observation, not a claim of tested Effna parity.
