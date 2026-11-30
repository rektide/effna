---
type: Proposal
title: Zena wants
description: Language and compiler capabilities Effna would like from Zena, with examples that show when each request is met.
resource: /doc/zena-wants.md
status: proposed
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-30 }
sources:
  - { resource: "opencode://ses_dd5fbadfeffe4wdIC6RZwr3hd6", title: Tested caller-named remainders and collected related composition, inference and compiler issues }
  - { resource: /design/execution/reviews/context-provision0.gpt62s.md, title: Comparison of service requirement types on Zena preview.1 and pinned Effect }
---

# Zena wants

## Infer which services a program still needs

**Ask:** Let a library function express “take the services this program needs and remove the ones I just supplied” in its return type. The compiler should work out the answer at the call site.

For example, a file checker needs a reader and a logger. A test supplies an in-memory reader. The resulting checker should need only a logger. If the checker later also needs a clock, the same test helper should leave both the logger and the clock for the caller to supply, without anyone having to rewrite the helper or name what remains.

**Today (Zena 0.0.2-preview.1):** Providing the reader already works at runtime. The caller can write “`Logger` remains,” and Zena can check that answer for distinct service identifiers. The gap is computing the answer in the type system. Upstream Effect expresses it as [`Exclude<R, I>`](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts#L6802-L6820), where `R` is the program’s requirements and `I` is the supplied service. Any Zena spelling with that behavior would meet the need.

**Acceptance example:** Given a checker requiring `Reader | Logger`, `let p = provideService(checker, reader, memoryReader)` infers `Logger` as the requirement, with no result annotation, cast, or extra argument naming `Logger`. Running `p` with just a logger compiles; running it with no services is rejected. Supplying the logger next leaves `never` (no requirements). Supplying an unrelated service leaves the requirements unchanged.

Scope is another use for the same rule: `scoped` owns cleanup at runtime; its return type should remove `Scope` and preserve everything else the program needs. The [Context guide](context.md#what-partial-provision-means-for-a-caller) documents the current workaround and links to runnable compiler examples.

## Infer what two steps need when they are put together

Reading a file needs a reader; logging its length needs a logger. Writing `flatMap(readFile, logLength)` should give me a program that needs **both**, without changing the declared type of either step. This is the other half of the first request: composition adds requirements; provision removes them. The [current two-service test](../packages/effna/test/service_test.zena) has to widen each step to `Reader | Count` before combining them. [Upstream `flatMap`](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L1876-L1885) takes separate requirement types and returns their union.

**Acceptance:** infer both requirements, collapse duplicate requirements, and allow a step needing no services to compose without annotation. Running the result with only one of two distinct required services must still be rejected. This is a goal for the library signature and compiler together; the current single-`R` signature alone does not establish a missing Zena language feature.

## Keep different failure types when composing steps

If opening a file can fail with a numeric code and parsing it can fail with a text message, callers should be able to recover **either original error**. Upstream `flatMap` infers a union of the two error types. Preview.1 cannot form an ordinary `i32 | String` union; Effna's [`flatMapWiden`](../packages/effna/src/internal/kernel.zena) asks callers to choose a common error type and supply two conversion functions. **Acceptance:** combine the two steps without writing either conversion, while a handler can still distinguish a code from a message and recover its original value. A tagged representation would be fine if callers don't have to build it themselves.

## Preview.1 compiler reports

These have smaller reproductions than the language requests above. I'd report the cast trap first because the compiler accepts the program.

| Caller | Observed on preview.1 | Expected |
|---|---|---|
| [Read a `Box<Reader>` through `Box<Reader \| Rest>` with `Rest = never`](../design/execution/witness/context-remainder/collapsed-union.zena) | Compiles, then traps on a Wasm cast. This example uses no Effna code. | Print `disk`: removing `never` should preserve the box's type at runtime. |
| [Add the first service to `empty()`, or merge `empty()` with a one-service context](../design/execution/witness/context-review/compiler.ts) | Omitting the type arguments produces an internal compiler error; the explicit calls run. | Infer the one-service result, or issue an ordinary diagnostic if inference is insufficient. |
| [Pass a `Reference<String>` directly to `service`](../design/execution/witness/context-review/compiler.ts) | Inference fails; assigning the same reference to `Service<never, String>` first works. | Infer the value type and empty requirement from the declared parent type. |

A related [matcher example](effect.md#handle-or-replace-typed-failures) needs explicit type arguments for an inline record of callbacks even though separately binding the annotated handlers can work. That's a smaller inference request. The [service-key identity pitfall](context.md) belongs with the registry design: both Zena and pinned Effect can accept a related identifier type whose runtime key string is missing.
