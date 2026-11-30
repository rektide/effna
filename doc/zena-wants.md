---
type: Proposal
title: Zena wants
description: Language and compiler capabilities Effna would like from Zena, with examples that show when each request is met.
resource: /doc/zena-wants.md
status: proposed
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-30 }
sources:
  - { resource: "opencode://ses_dd5fbadfeffe4wdIC6RZwr3hd6", title: Identified and tested the difference between checking a caller-named remainder and computing it }
  - { resource: /design/execution/reviews/context-provision0.gpt62s.md, title: Comparison of service requirement types on Zena preview.1 and pinned Effect }
---

# Zena wants

## Infer which services a program still needs

**Ask:** Let a library function express “take the services this program needs and remove the ones I just supplied” in its return type. The compiler should work out the answer at the call site.

For example, a file checker needs a reader and a logger. A test supplies an in-memory reader. The resulting checker should need only a logger. If the checker later also needs a clock, the same test helper should leave both the logger and the clock for the caller to supply, without anyone having to rewrite the helper or name what remains.

**Today (Zena 0.0.2-preview.1):** Providing the reader already works at runtime. The caller can write “`Logger` remains,” and Zena can check that answer for distinct service identifiers. The gap is computing the answer in the type system. Upstream Effect expresses it as [`Exclude<R, I>`](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts#L6802-L6820), where `R` is the program’s requirements and `I` is the supplied service. Any Zena spelling with that behavior would meet the need.

**Acceptance example:** Given a checker requiring `Reader | Logger`, `let p = provideService(checker, reader, memoryReader)` infers `Logger` as the requirement, with no result annotation, cast, or extra argument naming `Logger`. Running `p` with just a logger compiles; running it with no services is rejected. Supplying the logger next leaves `never` (no requirements). Supplying an unrelated service leaves the requirements unchanged.

Scope is another use for the same rule: `scoped` owns cleanup at runtime; its return type should remove `Scope` and preserve everything else the program needs. The [Context guide](context.md#what-partial-provision-means-for-a-caller) documents the current workaround and links to runnable compiler examples.
