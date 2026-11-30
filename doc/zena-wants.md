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

The open typing question is how to infer which services remain after provision. On Zena `0.0.2-preview.1`, prototypes already infer two distinct service requirements and preserve different failure values. The compiler reports below cover the cases that still fail.

## The TypeScript we want callers to be able to write

This example is checked against Effect 4.1.4. `Effect<A, E, R>` describes a success value, possible typed errors, and required services. `Reader` and `Logger` are distinct service identifiers; `reader` and `logger` are their keys.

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

## Preview.1 compiler reports

The cast trap is the first one to report: the compiler accepts the program and emits code that fails at runtime.

| Caller | Observed on preview.1 | Expected |
|---|---|---|
| [Read a `Box<Reader>` through `Box<Reader \| Rest>` with `Rest = never`](../design/execution/witness/context-remainder/collapsed-union.zena) | Compiles, then traps on a Wasm cast. This example uses no Effna code. | Print `disk`: removing `never` should preserve the box's type at runtime. |
| [Compose two steps with `Reader \| Reader` or `Reader \| never`](../design/execution/witness/wants/requirements.sh) | The same `bind` that infers two distinct services hits a compiler error when the result simplifies to one. | Infer `Reader` in both cases and run with a reader alone. |
| [Add the first service to `empty()`, or merge `empty()` with a one-service context](../design/execution/witness/context-review/compiler.ts) | Omitting the type arguments produces an internal compiler error; the explicit calls run. | Infer the one-service result, or issue an ordinary diagnostic if inference is insufficient. |
| [Pass a `Reference<String>` directly to `service`](../design/execution/witness/context-review/compiler.ts) | Inference fails; assigning the same reference to `Service<never, String>` first works. | Infer the value type and empty requirement from the declared parent type. |

A related [matcher example](effect.md#handle-or-replace-typed-failures) needs explicit type arguments for an inline record of callbacks even though separately binding the annotated handlers can work. That's a smaller inference request.

## Already demonstrated in Zena

- **Combining distinct service requirements:** A [prototype `bind`](../design/execution/witness/wants/requirements.sh) inferred `Reader | Logger` from independently typed steps and rejected a reader-only context. Effna's shipped `flatMap` still takes one common requirement; the compiler report above identifies the cases that failed with the proposed signature.
- **Preserving both errors:** A [prototype `bindEither`](../design/execution/witness/wants/tagged-errors.zena) preserved both `42` and `"syntax"` without caller-written conversions. Zena handlers inspect `First<i32>` or `Second<String>` to recover the value. TypeScript handlers can inspect a raw `number | string` directly; Zena rejects `i32 | String`, but Effna can preserve the errors with tags today.
