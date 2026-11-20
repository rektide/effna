---
type: Guide
title: Resource scopes in Effna
description: Pair acquisition with release, await teardown in reverse order, and keep cancellation distinct from cleanup failure.
resource: /doc/scope.md
status: exploratory
generated:
  by: model:openai/gpt-6.2-sol#high
  at: 2026-11-19
updated:
  by: model:openai/gpt-6.2-sol#high
  at: 2026-11-19
sources:
  - resource: "opencode://ses_e0549602dffeQVZUobnuTs6l98"
    title: Compared mixed outcomes and both cancellation cuts against the pinned Effect runtime
  - resource: "opencode://ses_e0b30497effedgogm7EyD8qOGZ"
    title: Ported explicit scope-owned workers and checked startup cancellation and disconnect ordering
  - resource: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L5701-L5768
    title: Effect 4.1.4 forkIn registers scope-owned interruption, and forkScoped supplies the current scope
  - resource: "opencode://ses_e0c604042ffeAkP503ZU3oKuTP"
    title: Tested the acquisition and observation cuts and scoped the queued mailer
  - resource: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts
    title: Effect 4.1.4 implementation of scoped, acquireRelease, and scope close
  - resource: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Scope.test.ts
    title: Order, awaited close, and finalizer failure tests at the Effect pin
  - resource: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Effect.test.ts
    title: Interruption during acquisition and combined use and release failure at the Effect pin
  - resource: https://github.com/elematic/zena/blob/7e040feb3c2d78aa2479640be43fb4dfecd51946/docs/design/cancellation.md
    title: Checkpoints, shields, and native cancellation in Zena 0.0.2-preview.1
  - resource: /packages/effna/test/scope_test.zena
    title: Public scope tests using gated acquisition, use, and release
  - resource: /examples/notice-queue.zena
    title: Worker using a session over a connection until the queue drains, fails, or is cancelled
---

# Resource scopes in Effna

Use `rektide:effna/scope` when an effect needs a resource to stay open until its work ends. The [queued mailer](../examples/notice-queue.zena) acquires a connection, then a session over it. Whether the worker drains the queue, returns a mailbox rejection, or is cancelled, it logs out first and waits for disconnect before its own future settles.

## Open, use, close

- `scoped<A, E, R>(body, cancelledReleases)` returns a lazy `Effect<A, E, R>`. Each run creates a new `Scope`, passes it to `body` to build the effect, and runs that effect with the caller's environment. Keep a fresh `GrowableArray<Error>` with the run's supervisor to receive cleanup faults if the body is cancelled.
- `acquireRelease<A, E, R>(scope, acquire, release)` returns a lazy `Effect<A, E, R>`. Supply an acquisition **description**, not a future started in advance. If acquisition succeeds, the scope registers the release before exposing the result to the body. The release callback is `(resource: A, env: R) => Future<void>` and receives the exact resource and the environment of that acquisition. A returned acquisition failure or a thrown acquisition error does not register a release; acquisitions that allocate before failing must clean up their own partial state.

A scope accepts one acquisition at a time. Start and await each in the body, and use the handles only within that lifetime. Overlapping or late acquisitions are rejected before the acquisition effect runs. Releases run once in reverse registration order, each awaited before the next begins, including after a release fault. Use finite acquisitions and releases: the library waits for them and does not add a timeout.

## Cancellation and the acquisition boundary

The pinned Effect 4.1.4 [`acquireRelease`](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4242-L4257) masks acquisition and registration by default. Effna does the same with a Zena shield around **starting** the acquisition, reading its result, and registering its release. If cancellation comes before the acquisition settles, it can still acquire and register; close waits for that attempt. If the raw acquisition has settled but its caller has not read it, the shield makes registration safe. If registration has finished but the body has not read the paired result, the release is already registered. In all three cases the cancelled body need not read the handle for close to release it. Effna does not provide Effect's optional interruptible acquisition mode.

`scoped` starts the body in the original cancellable scope and shields only its own observation of that future. This prevents a cancelled observer from running cleanup while the body's own shielded work is still using resources. The guarantee applies to the **actual body future** and workers explicitly registered with `forkIn`. The body must itself wait for any other helpers or child tasks still using the resource, including on cancellation. For a task group boundary, `spawn(() => program(env))` directly registers the scoped future whose settlement waits for release; an extra async wrapper can itself be cancelled before that future settles. Observe it or join its owning group from outside the cancelled scope.

## Forking a scope-owned worker

`forkIn<A, E, R>(scope, program)` returns a lazy `Effect<ScopedWorker<A, E>, E, R>`. It has no typed failure of its own. Running it registers a stop-and-join finalizer **before** starting the worker. A cancellation during startup can prevent the forker from receiving the handle, but the scope still owns the worker. A closing or closed scope returns an interrupted handle without running user work. `ScopedWorker.awaitExit()` uses [Exit observation](exit.md); waiting for an exit neither cancels the worker nor propagates its failure.

This is Effect 4.1.4's explicit `forkIn` form of `forkScoped`: ownership is by scope, not by the forker. In Effna the worker starts immediately in a private, initially cancellable task group; there is no implicit current `Scope`, scheduling option, or interruptibility option. Finished workers remove their finalizer and can still be observed through their handles. Closing the scope interrupts and awaits remaining workers in reverse registration order, interleaved with resource releases. Acquire a resource **before** forking any worker that uses it. Do not give a worker resources acquired later in the same scope or make it wait for that scope's completion. As with other finalizers, shielded cleanup can delay close, and detached help not awaited by the worker is outside the guarantee.

A child failure or defect is reported on the child's handle, not promoted to the parent outcome or counted as an additional release fault. The owner can inspect the child's exit and choose what to return. [The dispatch example](../examples/dispatch-workers.zena) returns from the owner body while the journal worker is active. The connection stays open through gated worker cleanup, then disconnects; the completed and defective workers are still observable afterward.

## What the caller observes

| Body outcome | All releases succeed | At least one release faults |
|---|---|---|
| Returned success or typed failure | Original `Result` | Throws `ScopeCleanupError<A, E>` with `bodyResult` and `releases` |
| Threw an `Error` | Throws the original `Error` | Throws `ScopeCleanupError<A, E>` with `bodyError` and `releases` |
| Native cancellation | Future cancels natively | Future still cancels natively; faults are appended to `cancelledReleases` before it settles |

`ScopeCleanupError` retains the original body result or error and the release `Error` objects in the order the releases ran. If a release itself ends on the native cancellation channel (for example, it was waiting on an already-cancelled future), it contributes a `ReleaseCancelled` marker and remaining releases still run. This does not cancel a body that had already returned or thrown. If the owner cancels **after the body settles**, cleanup still runs and the scoped future follows the table for that body outcome. An unshielded caller in the cancelled owner can still miss that outcome at its own `await`; use an independent observer for diagnostics.

An outer finalizer around the callable scope can inspect the returned `Err` or catch the thrown `ScopeCleanupError` before further unwinding. When a body returns `Err` and cleanup faults, both the `Err` and the exact cleanup `Error` are available in that one throw. A successful body plus faulty cleanup retains the successful `Result` for diagnostics, not as another failure. The [differential cleanup probes](../conformance/README.md#what-is-compared) compare these observations with Effect 4.1.4 `onExit`, where a failing body plus a cleanup defect yields two `Die` reasons instead. Neither a synchronous throw from the release callback nor an asynchronously rejected release future lets the outer observer run before cleanup.

Effect's [sequential close](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4079-L4102) awaits releases in reverse order, and its [combined failure test](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Effect.test.ts#L3470-L3480) observes both failures through `Cause`. Zena's [native cancellation tag](https://github.com/elematic/zena/blob/7e040feb3c2d78aa2479640be43fb4dfecd51946/docs/design/cancellation.md#the-cancellation-exception-tag) cannot carry an `Error` payload. The caller-owned array preserves release faults without replacing cancellation with a throw. Read it when an independent observer first sees the worker settle; no separate join is needed to see the faults. Don't share the array between unrelated runs if you need to attribute faults.

The same probes show where the timing matters: when the body is cancelled, Effect carries interruption and cleanup defect in one cause, while Effna reports `Interrupted` with the defect in the sink. When the owner is cancelled during cleanup **after an `Err`**, the probes see two `Die` reasons followed by `Interrupt` on Effect, and a `ScopeCleanupError` with both original facts and no terminal interruption on Effna. Callable release callbacks still don't take an exit, and these rules do not cover traps or process termination.

## Run the cases

```sh
zena test --single packages/effna/test/scope_test.zena
zena test --single packages/effna/test/fork_test.zena
zena run examples/notice-queue.zena
zena run examples/dispatch-workers.zena
```

The tests gate the inner and outer releases separately and inspect the scoped future before either gate opens. They also cancel at three acquisition cuts (pending, acquired but not registered, and registered but not observed by the body). In a scratch copy, removing the acquisition/registration shield failed the pending and acquired cases; at the acquired cut the raw acquisition succeeded but no release ran.
