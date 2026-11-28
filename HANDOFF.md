---
type: Handoff
title: Program resource bracket and the next file caller
description: Verified runner and bracket behavior, the documents to use, and how to qualify one real file check.
resource: /HANDOFF.md
status: ready
generated: { by: "model:openai/gpt-6.2-astra#xhigh", at: 2026-11-28 }
sources:
  - { resource: "opencode://ses_df55df372ffe0n4y1lkV3vMbc2", title: Closed the runner comparison, reviewed the completed bracket, and handed off the one-file consumer }
  - { resource: /design/execution/scope-bracket0.gpt62a.md, title: Implemented lexical bracket and pinned acquisition, use and release traces }
  - { resource: /doc/program.md, title: Public runner, stop and start-hook policies }
  - { resource: /design/execution/effect-interruption-contract0.gpt62s.md, title: Named upstream operations and parity evidence }
  - { resource: /conformance/README.md, title: Reproduction and paired caller scenarios }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4504-L4516", title: The lexical acquireUseRelease operation at the port pin }
---

# Resource bracket verified; next, check one file

`effna-fiber-run-external-cancellation` is **closed**. `rektide:effna/program` ships external stop, the post-start fiber handle, and the pinned Effect default for a throwing start hook. Interrupt-and-drain on hook error is an explicit Effna option, set per application or per run. The callable package entry remains the default.

Use the [Program guide](doc/program.md) to write a caller, the [interruption spec](design/execution/effect-interruption-contract0.gpt62s.md#fixed-examples-and-status) to decide what counts as parity, and the [architecture diagrams](doc/architecture/README.md) to locate a change. Earlier reviews and rendezvous proposals are background; starting the next ticket requires only its upstream implementation and tests.

**Verified baseline: `15c9057a`.** On Zena 0.0.2-preview.1 and Effect 4.1.4 at `82904fe2`, all 51 paired scenarios met their expectations, including 15 exact bracket matches. The forced workspace tests passed. The negative control produced only the expected `retry-exhaustion` mismatch.

From the root after [one-time setup](conformance/README.md#one-time-setup):

```sh
export ZENA="$PWD/conformance/.deps/zena/zena"
"$ZENA" test --force
node conformance/run.ts
node design/execution/witness/bracket-reference.ts
```

## Completed: `effna-scope-bracket`

[Program.acquireUseRelease](doc/program.md#close-one-handle-before-returning) owns each successfully acquired handle through exactly one release. If stop arrives during a successful acquisition, Effect still calls `use(handle)` to construct the use program. For an interruptible caller, it skips evaluation of that returned program and releases the handle with `Interrupt`. Put the actual read inside the Program's native leaf. See the [design and executable evidence](design/execution/scope-bracket0.gpt62a.md#acceptance-and-evidence) for inherited masks, factory throws, and release faults.

## Next: qualify one NDJSON file check

Use the public bracket in one [NDJSON file check](integration/ndjson/check.zena) with native open/read/close at the leaves. Run the candidate from a [staged package](integration/package/README.md), retain existing line diagnostics, and use the [descriptor trace](doc/consumer/ndjson.md) to verify the order: last read, one close, then caller observation. Stop a parked read and inject a defect after closing the descriptor; a live observer should get `Interrupt, Die(close)` without a cleanup-fault sink.
