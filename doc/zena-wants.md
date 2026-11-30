---
type: Proposal
title: Zena wants
description: Language and compiler capabilities Effna would like from Zena, with examples that show when each request is met.
resource: /doc/zena-wants.md
status: proposed
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-30 }
sources:
  - { resource: "opencode://ses_dd5fbadfeffe4wdIC6RZwr3hd6", title: Type-checked the upstream caller and tested requirement unions, explicit remainders and lossless tagged errors on preview.1 }
  - { resource: /design/execution/reviews/context-provision0.gpt62s.md, title: Comparison of service requirement types on Zena preview.1 and pinned Effect }
---

# Zena wants

## The TypeScript we want callers to be able to write

Here is one example covering all three requests, checked against Effect 4.1.4. `Effect<A, E, R>` describes a success value, possible typed errors, and required services. `Reader` and `Logger` are distinct service identifiers; `reader` and `logger` are their keys.

```ts
import * as E from "effect/Effect"

declare const readFile: E.Effect<string, number, Reader>
declare function parseAndLog(text: string): E.Effect<RecordData, string, Logger>

const load = E.flatMap(readFile, parseAndLog)
// inferred: E.Effect<RecordData, number | string, Reader | Logger>

const report = E.match(load, {
  onFailure: err => typeof err === "number" ? err.toFixed(0) : err.trim(),
  onSuccess: data => `rows: ${data.rows}`,
})
const local = E.provideService(report, reader, "memory")
// inferred: E.Effect<string, never, Logger>
// E.runSync(local)                      // type error: still needs Logger
E.runSync(E.provideService(local, logger, () => {}))  // OK
```

How the library tells the compiler what to do (data-first signatures, shortened):

```ts
declare function flatMap<A, E1, R1, B, E2, R2>(
  first: E.Effect<A, E1, R1>, next: (a: A) => E.Effect<B, E2, R2>
): E.Effect<B, E1 | E2, R1 | R2>

declare function provideService<A, E1, R, I, S>(
  program: E.Effect<A, E1, R>, key: Context.Key<I, S>, value: S
): E.Effect<A, E1, Exclude<R, I>>
```

The caller never writes the unions. TypeScript infers each input type, then evaluates the return type. `typeof` narrows the error for each handler branch. `Exclude<R, I>` uses a distributive conditional type (`R extends I ? never : R`) to remove matching union members. The [complete type test](../design/execution/witness/wants/typescript.ts) checks the inferred types for equality and verifies that the missing-logger call is rejected.

## Infer which services a program still needs

**Ask:** Let a library function express “take the services this program needs and remove the ones I just supplied” in its return type. The compiler should work out the answer at the call site.

For example, a file checker needs a reader and a logger. A test supplies an in-memory reader. The resulting checker should need only a logger. If the checker later also needs a clock, the same test helper should leave both the logger and the clock for the caller to supply, without anyone having to rewrite the helper or name what remains.

**Today (Zena 0.0.2-preview.1):** Providing the reader already works at runtime. The caller can write “`Logger` remains,” and Zena can check that answer for distinct service identifiers. The gap is computing the answer in the type system. Upstream Effect expresses it as [`Exclude<R, I>`](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts#L6802-L6820), where `R` is the program’s requirements and `I` is the supplied service. Any Zena spelling with that behavior would meet the need.

**Acceptance example:** Given a checker requiring `Reader | Logger`, `let p = provideService(checker, reader, memoryReader)` infers `Logger` as the requirement, with no result annotation, cast, or extra argument naming `Logger`. Running `p` with just a logger compiles; running it with no services is rejected. Supplying the logger next leaves `never` (no requirements). Supplying an unrelated service leaves the requirements unchanged.

Scope is another use for the same rule: `scoped` owns cleanup at runtime; its return type should remove `Scope` and preserve everything else the program needs. The [Context guide](context.md#what-partial-provision-means-for-a-caller) documents which Zena signatures we tried. We have a working explicit remainder and no verified generic inferred subtraction; those tests do not rule out another encoding.

## Infer what two steps need when they are put together

Reading a file needs a reader; logging its length needs a logger. Writing `flatMap(readFile, logLength)` should give me a program that needs **both**, without changing the declared type of either step. This is the other half of the first request: composition adds requirements; provision removes them. The [current two-service test](../packages/effna/test/service_test.zena) has to widen each step to `Reader | Count` before combining them. [Upstream `flatMap`](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L1876-L1885) takes separate requirement types and returns their union.

**Acceptance:** infer both requirements, collapse duplicate requirements, and allow a step needing no services to compose without annotation. Running the result with only one of two distinct required services must still be rejected. This is a goal for the library signature and compiler together; the current single-`R` signature alone does not establish a missing Zena language feature.

**What Zena already does:** In an isolated copy of the kernel, a `bind` with two input requirement types and return type `Effect<B,E,I | J>` inferred `Reader | Logger`, ran with both bindings, and correctly rejected a reader-only context. The *same* implementation hit a compiler lowering error when called with `Reader | Reader` or `Reader | never`. The narrower ask is for those valid specializations to compile as reliably as the distinct-key case. Reproduce all four with `sh design/execution/witness/wants/requirements.sh` ([probe](../design/execution/witness/wants/requirements.sh)).

## Keep different failure types when composing steps

**The behavioral request is achievable in Zena today.** A [tested library helper](../design/execution/witness/wants/tagged-errors.zena) accepts `bindEither(read, parse)` with no type arguments or caller-written conversions. It uses the existing `flatMapWiden` and returns `First<i32> | Second<String>`. Both failures keep their values: the test recovers `42` from the first branch and `"syntax"` from the second. Run `zena run --no-cache design/execution/witness/wants/tagged-errors.zena`.

**The remaining difference is the type the handler receives.** In the TypeScript example `err` is the original `number | string`; the handler narrows it directly with `typeof`. The tagged Zena handler tests `First` or `Second` and reads `.value`. The specific declaration `type Mixed = i32 | String;` is rejected on preview.1: `Union types cannot mix primitive types with reference types`. A raw mixed union would match the TypeScript interface more closely; keeping both errors without caller conversions does **not** require it.

## Preview.1 compiler reports

These have smaller reproductions than the language requests above. I'd report the cast trap first because the compiler accepts the program.

| Caller | Observed on preview.1 | Expected |
|---|---|---|
| [Read a `Box<Reader>` through `Box<Reader \| Rest>` with `Rest = never`](../design/execution/witness/context-remainder/collapsed-union.zena) | Compiles, then traps on a Wasm cast. This example uses no Effna code. | Print `disk`: removing `never` should preserve the box's type at runtime. |
| [Add the first service to `empty()`, or merge `empty()` with a one-service context](../design/execution/witness/context-review/compiler.ts) | Omitting the type arguments produces an internal compiler error; the explicit calls run. | Infer the one-service result, or issue an ordinary diagnostic if inference is insufficient. |
| [Pass a `Reference<String>` directly to `service`](../design/execution/witness/context-review/compiler.ts) | Inference fails; assigning the same reference to `Service<never, String>` first works. | Infer the value type and empty requirement from the declared parent type. |

A related [matcher example](effect.md#handle-or-replace-typed-failures) needs explicit type arguments for an inline record of callbacks even though separately binding the annotated handlers can work. That's a smaller inference request. The [service-key identity pitfall](context.md) belongs with the registry design: both Zena and pinned Effect can accept a related identifier type whose runtime key string is missing.
