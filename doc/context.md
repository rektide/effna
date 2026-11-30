---
type: Guide
title: Context and service requirements
description: How to bind a service, discharge its requirement, and distinguish fiber-local provision from resource ownership.
resource: /doc/context.md
status: exploratory
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-30 }
sources:
  - { resource: "opencode://ses_dd5fbadfeffe4wdIC6RZwr3hd6", title: Ported Context, compared with the pin, and checked exact, conservative and rejected partial-provision callers }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Context.ts", title: Key evaluation, lookup, reference defaults and merge }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Context.test.ts", title: Pinned observable behavior and implementation-specific tests }
---

# Context and service requirements

`R` is the list of services a program still needs. For example, a file checker might need a reader and a logger. A test can supply an in-memory reader now and leave the choice of logger to the caller. The checker hasn't run yet; the test has just made one of those two choices. The `Context` holds the actual services that the checker will use when it runs.

Export one canonical key per service. Give each required key its own unrelated `final` identifier type; use a union only to describe a program needing multiple services. The compiler checks identifier **types**, while the registry looks up **strings**. If one identifier inherits from another, the compiler can accept the parent key when the program needs the child; at runtime the child's string is missing. The [independent review](../design/execution/reviews/context-provision0.gpt62s.md) reproduces this in both Effna and upstream Effect. Reserve `never` as a key identifier for references with defaults.

```zena
import {Service, empty, make} from 'rektide:effna/context';
import {Effect, provideService, runFutureExit, service} from 'rektide:effna';

final class Reader {}
let reader = new Service<Reader, String>('app/Reader');

export async function main(): Future<void> {
  let read: Effect<String, never, Reader> = service(reader);
  await runFutureExit(read, make(reader, 'disk'));
  let local: Effect<String, never, never> = provideService(read, reader, 'memory');
  await runFutureExit(local, empty());
}
```

The same `read` description ran twice. `runFutureExit(read, empty())` is a compile error. Unlike a key in TypeScript, a Zena key isn't itself an Effect: `service(key)` builds the lazy read. Use `serviceAs<I,S,E>(key)` when composing with an existing error channel. A missing binding is still a defect, never a typed failure.

## Using Context without a runner

- `empty()` has type `Context<never>`; `make(key, value)` has type `Context<I>`. `add<R,I,S>(ctx, key, value)` and `merge<R,I>(left, right)` return `Context<R | I>`. Pass the input type arguments on preview.1: a named, bounded result type lets the compiler lower unions that simplify, such as `never | Reader`.
- `get(ctx, key)` requires `I extends R`. `getUnsafe(ctx, key)` does the same lookup without the static membership check. Missing a required service throws `Service not found: <id>`. A separately constructed key with the same string reads the binding. Reusing a string with an incompatible declared shape is a programming error; the Zena implementation checks the boxed shape before returning a value.
- `keys()` follows insertion order. Replacing a service keeps its position, and the right operand wins a merge. Neither operand changes. Merging with `empty()` returns the original context in the ordinary union-result type.
- A `Reference<S>` is a `Service<never,S>`. Bind it at that type for generic argument inference: `let label: Service<never, String> = new Reference<String>('label', () => 'default');`. A present value, even `null`, suppresses the default. An absent reference calls its factory on first read and caches the successful result **on the reference**, across contexts and runs. A thrown default can be retried. Another reference with the same string shares explicit bindings but has its own default cache.

## What happens during provision

[Effect 4.1.4](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L2273-L2295) saves the fiber's previous context, installs the updated one, and restores the previous context on exit. Effna's `LocalContext` instruction pushes a `RestoreContext` frame on that run's existing stack. A parked run keeps the frame. A finalizer inside the provision sees the override; a finalizer or recovery outside sees the previous context. `provideContext` merges bindings into the current context; it doesn't discard unrelated ambient services.

The [paired caller](../conformance/context-probe.zena) and [upstream reference](../conformance/context-reference.ts) exercise a parked override: the concurrent reader gets `disk`, the resumed inner reader gets `memory`, and its outer handler recovers `bad` by reading `disk`. [Service tests](../packages/effna/test/service_test.zena) also cover nested success, interruption between releases and two different requirements.

## What partial provision means for a caller

The language request and its acceptance example are recorded in [Zena wants](zena-wants.md#infer-which-services-a-program-still-needs).

A program with `R = Reader | Count` needs **both** services. Supplying `Reader` locally should leave the caller responsible only for `Count`. Upstream's [`provideService`](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts#L6802-L6820) returns `Exclude<R,I>`: TypeScript computes `Count` from the program and the key. Effna's `provideServiceRemaining` instead requires `R extends I | Rest`. You choose `Rest`; the compiler checks that what you supply plus what you leave covers the original requirements.

| `Rest` after providing `Reader` | Consequence |
|---|---|
| `Count` | Accepted. Run with `make(count, 42)`. |
| `never` | Rejected: nothing supplied `Count`. |
| `Reader \| Count` | Accepted but imprecise. The runner still demands both keys; the local reader wins over the redundant outer binding. |

This distinction matters for reusable providers. A concrete application can write the [six type arguments](../packages/effna/test/service_test.zena) once inside a helper like `withDiskReader`. If the program later needs `Clock`, its old `Rest = Count` is rejected until the signature accounts for `Clock`. A generic library cannot promise “remove `Reader` from any `R` and infer the rest” with the current API. Also, `provideContext(p, ctx)` currently requires `ctx` to cover **all** of `p`'s requirements, whereas [upstream](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts#L6450-L6458) can partially provide a whole context. These are limits on the public types; both runtimes can merge the local bindings and restore them on exit.

`widenServices` lets invariant inputs to `flatMap` declare a common requirement before composition. Use distinct final reference-type identifiers for unions; service values may still be primitives. The [negative controls](../packages/effna/typetest/kernel-negative.ts) exercise distinct identifiers.

Two [preview.1](https://github.com/elematic/zena/releases/tag/v0.0.2-preview.1) experiments distinguish API friction from a compiler dependency. A [prototype helper](../design/execution/witness/context-remainder/token.zena) takes a `Remaining<Count>` token: the caller names just `Count`, and the compiler infers the other five type arguments and still checks the bound. This is a potential library improvement, not automatic subtraction. A shortcut using `Effect<A,E,Reader | Rest>` directly failed when `Rest = never`; the [standalone compiler witness](../design/execution/witness/context-remainder/collapsed-union.zena) reproduces the cast trap with an ordinary box and no Effna code. Run either file with `zena run --no-cache <path>`.

## Deferred upstream tests and dependencies

| Upstream behavior | What is still needed here |
|---|---|
| `fiberCached` invalidation; depth/rebase and warm/cold overlay tests | Effna uses a private copy-on-write ordered map. Lookups are hash-based; add copies the table and nonempty merge copies both. There is no fiber service cache or overlay representation to invalidate or rebase. |
| `mapUnsafe`, pick/omit, equality, JSON and Redactable | Only typed lookup, size and ordered keys are exposed. The other collection operations and the Equal/Redactable protocols aren't part of this port. |
| Inherited context in a forked child | Independent root runs are tested. Parent-supervised fork and inherited child runtime state aren't implemented. |
| [Scoped acquisition](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4242-L4257) | Next: a sequential Scope that registers multiple releases, closes with the owner's `Exit`, and handles late registration. Capture the current context at registration and reinstall it at release. The lexical bracket owns one handle; local provision alone does not register cleanup. |
| [Shared Layer build](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Layer.ts#L236-L274) | Needs Scope ownership plus a memo map with a shared, effect-aware deferred result and observer lifetime. A Zena `Completer` can wake waiters; by itself it does not implement those ownership rules. |
