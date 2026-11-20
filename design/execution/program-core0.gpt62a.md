---
type: ImplementationDesign
title: One unwind rule for interpreted programs
description: Construction, typed recovery, cause handling and replay on the existing engine, with tests against Effect 4.1.4.
resource: /design/execution/program-core0.gpt62a.md
status: proposed
generated: { by: "model:openai/gpt-6.2-astra#high", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e07f8bcdcffePTLXDGkoidnOlO", title: Designed the interpreted-core steps and checked mixed-cause recovery at the pin }
  - { resource: /design/execution/migration0.gpt62a.md, title: Constructor and decoder boundaries, ownership, and the coordinated public switch }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L2957-L3009", title: Conditional recovery reissues the whole cause on a predicate miss }
---

# One unwind rule for interpreted programs

An independently authored operation should return a description. Its caller can bind it, recover an expected error, or inspect its entire exit without knowing whether the operation used a native leaf. Only the runner starts evaluation. Use the current kernel's continuation stack for all these paths.

1. **Store outcomes once.** A pure internal module owns `Success(A)`, `Failure(Cause<E>)` and ordered reasons. Raw combination deduplicates equal reasons in encounter order. Defect election is a separate operation: when combining a failed body with a dying release, preserve both payloads, retagging ordinary failures as defects. Appending a pending interrupt must not run user equality code. Data inspection never runs a program.
2. **Compose on that representation.** A bind supplies the decoder for its source's success slot. A cause continuation supplies the decoder for its source's errors. Derive value mapping, typed and selective recovery, capture, and replay through those boundaries. Widen by mapping and repacking *each* typed reason into the declared common type, on either branch. Reinterpreting an erased box as the wider type is unsound. A handler throw is a defect in the same run, so installed outer finalizers still run.
3. **Prove it through a library import.** Use one thin, opt-in interpreted entry while the callable package has real Scope, Layer and worker consumers. Export typed operations and outcome data, never raw nodes, slots, or a second evaluator. Do not present the existing four-way native-worker `Exit` as a combined cause. The coordinated switch of the default package remains subject to the [owned-runner, scope and standalone-consumer gates](migration0.gpt62a.md#serial-slices-and-the-first-public-gate).

## Cases that distinguish the rules

| Input | Observer | Required observation |
|---|---|---|
| `Fail(a), Fail(b)` | Conditional typed handler | Predicate sees only `a`; if it declines, both reasons survive in order. |
| Recorded `Interrupt, Fail(a)` | Typed handler in an otherwise running fiber | `a` is recoverable. A recorded reason is not an active request to interrupt this fiber. |
| `Fail(a), Die(d)` | Raw cause handler / typed handler | Raw handler sees the original tags. Typed handler is skipped and propagates `Die(a), Die(d)`. |
| External interruption during evaluation | Outer handler and finalizer | Ordinary recovery cannot swallow interruption. Finalizers run; their faults are observable. An error-changing continuation cannot leak a box of the abandoned source type. |
| `fail(a)` with release construction throwing `close` | Outer capture, then replay | Both see `Die(a), Die(close)`; replay performs no acquisition, body, or release. |

Compare reason tags and event order with the pinned implementation. Separately check payload identity, value-type decoding, compile-time type rejection, and the existing deep-bind and gated handoff witnesses in Zena: a JSON trace alone cannot prove those properties.
