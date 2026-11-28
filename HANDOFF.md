---
type: Handoff
title: Program runner closeout and the next resource operation
description: Verified runner behavior, the documents to use, and a bounded brief for porting acquireUseRelease.
resource: /HANDOFF.md
status: ready
generated: { by: "model:openai/gpt-6.2-astra#xhigh", at: 2026-11-28 }
sources:
  - { resource: "opencode://ses_df55df372ffe0n4y1lkV3vMbc2", title: Closed the public same-turn comparison and checked the next recommendation against its Beads ticket and pinned implementation }
  - { resource: /doc/program.md, title: Public runner, stop and start-hook policies }
  - { resource: /design/execution/effect-interruption-contract0.gpt62s.md, title: Named upstream operations and parity evidence }
  - { resource: /conformance/README.md, title: Reproduction and paired caller scenarios }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4504-L4516", title: The lexical acquireUseRelease operation at the port pin }
---

# Runner closed; next, bracket one resource

`effna-fiber-run-external-cancellation` is **closed**. `rektide:effna/program` ships external stop, the post-start fiber handle, and the pinned Effect default for a throwing start hook. Interrupt-and-drain on hook error is an explicit Effna option, set per application or per run. The callable package entry remains the default.

Use the [Program guide](doc/program.md) to write a caller, the [interruption spec](design/execution/effect-interruption-contract0.gpt62s.md#fixed-examples-and-status) to decide what counts as parity, and the [architecture diagrams](doc/architecture/README.md) to locate a change. Earlier reviews and rendezvous proposals are background; starting the next ticket requires only its upstream implementation and tests.

**Verified baseline: `6ffa9b54`.** With Node 26.6.0, Zena 0.0.2-preview.1, and Effect 4.1.4 at `82904fe2`, the workspace passed and all 36 paired scenarios met their `MATCH` or `ADAPTED` expectations. The negative control exited 1 with only `retry-exhaustion` mismatched. The final case, `IC-SAME-TURN`, resolves a real host result and immediately stops its runner: both public future/Promise adapters report `Interrupt`. Direct callback resumption has a different timing contract.

From the root after [one-time setup](conformance/README.md#one-time-setup):

```sh
export ZENA="$PWD/conformance/.deps/zena/zena"
"$ZENA" test --force
node conformance/run.ts
bd show effna-scope-bracket
```

## Recommended next ticket: `effna-scope-bracket`

Give an interpreted caller one `acquireUseRelease` operation: acquire a handle, use it, and finish its release before returning. This is the operation a single-file checker needs. It can be implemented and tested without first designing a public scope registry. Use the [pinned implementation](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4504-L4516) and its [upstream tests](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Effect.test.ts#L2700-L2741): acquisition and installation of release are protected; use inherits the caller's interruptibility; release receives the use exit. Existing `onExit` handles release faults, but a plain interruptible `flatMap(acquire, …)` can leave a gap before the release frame is installed.

**Start with the paired caller.** Run with no ambient resource scope. Record acquisition, use, release entry and release completion. Use separate gates to interrupt during acquisition and during use. Use a live owner with an external stop for the paired exit; separately exercise native owner cancellation on Zena.

**Finish when:** failed acquisition invokes neither use nor release; successful use returns its value after release; a throw constructing use reaches release as a defect; and interruption cannot strand a successful acquisition or publish before its exactly-once release finishes. Compare the use/release exits with the pin and run the caller through a public `/program` import. Commit the comparisons with the implementation and record the evidence on the ticket.

**Then put it to use:** port one [NDJSON file check](integration/ndjson/check.zena) with native open/read/close at the leaves. The existing [descriptor trace](doc/consumer/ndjson.md) supplies the acceptance order: last read, one close, then caller observation. Treat long-running native-frame retention as a separate measurement before recommending a long-lived ingest worker. The single-file case can proceed now.
