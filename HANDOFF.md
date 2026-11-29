---
type: Handoff
title: Verified Program resource bracket and one-file caller
description: Verified runner and bracket behavior, plus a staged single-file NDJSON check with a real descriptor.
resource: /HANDOFF.md
status: ready
generated: { by: "model:openai/gpt-6.2-astra#xhigh", at: 2026-11-28 }
updated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-28 }
sources:
  - { resource: "opencode://ses_ddbb6d889ffeupTiGZIDa0f2E9", title: Generalized interruption regions and reproduced and fixed a stop lost during finalizer recovery }
  - { resource: "opencode://ses_dde7c1c83ffeq8w6OxYQnI8g44", title: Qualified the public bracket with a real NDJSON descriptor from the staged source archive }
  - { resource: "opencode://ses_df55df372ffe0n4y1lkV3vMbc2", title: Closed the runner comparison, reviewed the completed bracket, and handed off the one-file consumer }
  - { resource: /design/execution/scope-bracket0.gpt62a.md, title: Implemented lexical bracket and pinned acquisition, use and release traces }
  - { resource: /doc/program.md, title: Public runner, stop and start-hook policies }
  - { resource: /design/execution/effect-interruption-contract0.gpt62s.md, title: Named upstream operations and parity evidence }
  - { resource: /conformance/README.md, title: Reproduction and paired caller scenarios }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4504-L4516", title: The lexical acquireUseRelease operation at the port pin }
---

# Resource bracket and one-file caller verified

`effna-fiber-run-external-cancellation` is **closed**. `rektide:effna/program` ships external stop, the post-start fiber handle, and the pinned Effect default for a throwing start hook. Interrupt-and-drain on hook error is an explicit Effna option, set per application or per run. The callable package entry remains the default.

Use the [Program guide](doc/program.md) to write a caller, the [interruption spec](design/execution/effect-interruption-contract0.gpt62s.md#fixed-examples-and-status) to decide what counts as parity, and the [architecture diagrams](doc/architecture/README.md) to locate a change. Earlier reviews and rendezvous proposals are background; starting the next ticket requires only its upstream implementation and tests.

**Verified baseline: `24958837`.** On Zena 0.0.2-preview.1 and Effect 4.1.4 at `82904fe2`, all 58 paired scenarios met their expectations, including 7 direct mask and 15 bracket matches. The forced workspace tests and kernel negative controls passed. The conformance negative control produced only the expected `retry-exhaustion` mismatch.

**Next: make `Program` the only public `Effect`.** Today `rektide:effna` and `/effect` still export the callable alias; `/program` exports the kernel’s nominal `Effect` under another name. Give the default and `/effect` imports that same kernel type, retire the public `/program` name and callable representation, and put the interpreted `Exit` and `Cause` in their upstream module homes. The first proof is a small installed caller: construct a lazy effect through one import, compose it through the other, run it, and inspect its exit. Then compare the [existing base operations with pinned Effect](ROADMAP.md#base-effect-parity-first) before adding runtime capabilities.

The masking work remains useful evidence about evaluation. `mask-release-recovery` previously observed success after a finalizer handled a pending interruption; the pinned fiber remained interrupted. Both now recover *inside* the protected cleanup and deliver the stop on return.

From the root after [one-time setup](conformance/README.md#one-time-setup):

```sh
export ZENA="$PWD/conformance/.deps/zena/zena"
"$ZENA" test --force
node conformance/run.ts
node design/execution/witness/bracket-reference.ts
```

## Completed: `effna-scope-bracket`

[Program.acquireUseRelease](doc/program.md#close-one-handle-before-returning) owns each successfully acquired handle through exactly one release. If stop arrives during a successful acquisition, Effect still calls `use(handle)` to construct the use program. For an interruptible caller, it skips evaluation of that returned program and releases the handle with `Interrupt`. Put the actual read inside the Program's native leaf. See the [design and executable evidence](design/execution/scope-bracket0.gpt62a.md#acceptance-and-evidence) for inherited masks, factory throws, and release faults.

## Completed: one NDJSON file check

[`checkOneFile`](integration/ndjson/check.zena) uses the public bracket with native open/read/close and the existing scanner. On Zena 0.0.2-preview.1 the [staged consumer](doc/consumer/ndjson.md#one-file-program-with-a-real-descriptor) keeps the original path and line diagnostics. Its gated stop trace shows the last read, one close of the same descriptor, then the live caller's `Interrupt` or ordered `Interrupt, Die(close)` with the original `Error` in the exit and no sink. The [staging command](integration/package/README.md#qualify-the-one-file-ndjson-caller) runs this in CI against the archive and uses pinned Effect for bracket semantics, not host I/O. The callable bounded batch remains unchanged; this does not qualify structured lifetimes for multiple fibers.
