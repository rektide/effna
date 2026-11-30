---
type: Handoff
title: One public Effect — verified package cut
description: Verified runner and bracket behavior, plus a staged single-file NDJSON check with a real descriptor.
resource: /HANDOFF.md
status: ready
generated: { by: "model:openai/gpt-6.2-astra#xhigh", at: 2026-11-28 }
updated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-30 }
sources:
  - { resource: "opencode://ses_dd5fbadfeffe4wdIC6RZwr3hd6", title: Compared Context and fiber-local provision and established the remaining Scope and Layer prerequisites }
  - { resource: "opencode://ses_dd62f7325ffe2qAA1RoXHITxbG", title: Reproduced the core parity review's mismatches and qualified the corrections against the pinned source and staged package }
  - { resource: "opencode://ses_ddbb6d889ffeupTiGZIDa0f2E9", title: Generalized interruption regions and reproduced and fixed a stop lost during finalizer recovery }
  - { resource: "opencode://ses_dde7c1c83ffeq8w6OxYQnI8g44", title: Qualified the public bracket with a real NDJSON descriptor from the staged source archive }
  - { resource: "opencode://ses_df55df372ffe0n4y1lkV3vMbc2", title: Closed the runner comparison, reviewed the completed bracket, and handed off the one-file consumer }
  - { resource: /design/execution/scope-bracket0.gpt62a.md, title: Implemented lexical bracket and pinned acquisition, use and release traces }
  - { resource: /doc/effect.md, title: Public runner, stop and start-hook policies }
  - { resource: /design/execution/effect-interruption-contract0.gpt62s.md, title: Named upstream operations and parity evidence }
  - { resource: /conformance/README.md, title: Reproduction and paired caller scenarios }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4504-L4516", title: The lexical acquireUseRelease operation at the port pin }
---

# One public Effect

**Current cut: [Context and local provision](doc/context.md).** Runners take `Context<R>`, and native factories take no environment argument. The registry, local restoration and remaining requirement have runtime and compiler tests. The differential suite now has 49 `MATCH` and two line-decoder `ADAPTED` cases. Next: sequential Scope registration and close, including reinstalling registration-time services. The earlier cuts below describe the baselines before Context.

**At `c0973afc` the cut is complete.** Both package entries export the kernel’s `Effect<A,E,R>`. The [installed caller](conformance/base-probe.zena) builds with the root entry and composes with `/effect`: no work during construction, `Success(21)` with one continuation on success, `Fail("bad")` with none on failure. `/program`, `p(null)`, and a private kernel import all fail compilation from the archive. See the [package check](integration/package/README.md).

**Baseline:** Zena 0.0.2-preview.1 and Effect 4.1.4 (`82904fe2`). The forced workspace tests and kernel negative controls passed. The differential gate reported 47 `MATCH` and two `ADAPTED` line-decoder cases; the deliberate upstream change produced only `MISMATCH base-success`. The installed one-file consumer passed its descriptor and shutdown checks. The count excludes comparisons for [retired callable modules](fixtures/callable/README.md).

**Corrected self-stop:** In the [core parity review at `a348f5af`](design/execution/reviews/implemented-effect-parity0.gpt62s.md), a live interruptible callback could report the `Fail` it returned or the `Die` it threw after requesting stop. The [paired self-stop gate](conformance/README.md#what-is-compared) reproduced both at the finalizer and published exit. Both now see only `Interrupt`; masked throws, park draining, and actual cleanup faults retain their separate rules.

**Corrected typed matching:** The review's typed witness failed on the old `fold` at `a348f5af`. The [current caller](conformance/base-probe.zena) compiles against the staged archive and matches Effect: `String` discharges to `never` (`Success(0)`) or is replaced by `i32` (`Fail(7)`). Negative controls reject reissuing a `String` in a `never` handler and dropping `E` from `catchIf`. [`matchEffect` and `matchCauseEffect`](doc/effect.md#handle-or-replace-typed-failures) replace both old exports. The preview compiler needs help with inline generic records and did not resolve the tested generic data-last overload; the shipped shape is data-first, with one common output type per slot and no change to the environment model. To run the original review witnesses unchanged, use the review's revision rather than today's package.

## Completed: `effna-scope-bracket`

[Effect.acquireUseRelease](doc/effect.md#close-one-handle-before-returning) owns each successfully acquired handle through exactly one release. If stop arrives during a successful acquisition, Effect still calls `use(handle)` to construct the use program. For an interruptible caller, it skips evaluation of that returned program and releases the handle with `Interrupt`. Put the actual read inside the native operation. See the [design and executable evidence](design/execution/scope-bracket0.gpt62a.md#acceptance-and-evidence) for inherited masks, factory throws, and release faults.

## Completed: one NDJSON file check

[`checkOneFile`](integration/ndjson/check.zena) uses the public bracket with native open/read/close and the existing scanner. On Zena 0.0.2-preview.1 the [staged consumer](doc/consumer/ndjson.md#one-file-program-with-a-real-descriptor) keeps the original path and line diagnostics. Its gated stop trace shows the last read, one close of the same descriptor, then the live caller's `Interrupt` or ordered `Interrupt, Die(close)` with the original `Error` in the exit and no sink. The [staging command](integration/package/README.md#qualify-the-one-file-ndjson-caller) runs this in CI against the archive and uses pinned Effect for bracket semantics, not host I/O. The former bounded-batch fixture is archived.
