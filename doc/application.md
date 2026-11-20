---
type: Guide
title: Starting and stopping an Effna application
description: Build one service graph for independent submissions and close it only after admitted work settles.
resource: /doc/application.md
status: exploratory
generated:
  by: model:openai/gpt-6.2-sol#high
  at: 2026-11-19
sources:
  - resource: "opencode://ses_e05499a46ffeh9thlPHDvm13vP"
    title: Checked late admission across both shutdown gates and how pinned ManagedRuntime reports a release defect to overlapping disposers
  - resource: "opencode://ses_e0549602dffeQVZUobnuTs6l98"
    title: Verified that overlapping external disposers wait for live-service request cleanup and the same gated release
  - resource: "opencode://ses_e0b30497effedgogm7EyD8qOGZ"
    title: Built explicit application startup and tested peer interruption on disposal and owner close
  - resource: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ManagedRuntime.ts#L325-L345
    title: Effect 4.1.4 registers a request scope that closes before the layer scope
  - resource: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ManagedRuntime.ts#L359-L428
    title: Effect lazily builds once and closes admission before external disposal waits for shutdown
  - resource: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/ManagedRuntime.test.ts#L181-L259
    title: Effect tests request cleanup through a live pool and overlapping external disposal
---

# Starting and stopping an Effna application

`startIn(ownerScope, layer, env, cancelledReleases)` from `rektide:effna/layer` builds the layer eagerly and returns `Future<Exit<Application<S>, E>>`. On success, every submission gets the same typed services `S`. A build failure returns the original `Failure` or `Defect` after partial cleanup; a cleanup fault uses the existing `ScopeCleanupError` contract. If the host is interrupted before publication, an independent starter sees `Interrupted` after cleanup. Cancelling the starter's own wait stays native; even if it misses the handle, the supplied scope owns the graph and will close it.

- `app.submit(program)` admits work synchronously, before any suspension. It returns the worker's [Exit](exit.md), or `AdmissionClosed` if shutdown won the race and the operation never started. Cancelling only the caller's wait does not cancel admitted work.
- `app.dispose()` closes admission synchronously. Both explicit disposal and `ownerScope` closure signal interruption to **all** admitted workers before waiting for any to finish. The graph's [scope](scope.md) then waits for them to settle before releasing services in reverse acquisition order. Repeated disposal calls wait for the same teardown and see the same success or thrown teardown fault; cancelling a waiter doesn't undo disposal. Owner-scope closure uses `cancelledReleases` for faults from native cancellation. Use a fresh sink per application when diagnostic attribution matters.

Like Effect 4.1.4 `ManagedRuntime`, the application reuses a layer across independent calls and cannot reopen after disposal. Effect builds on demand and closes a separate fiber scope before the layer scope. Effna builds eagerly under an explicit owner: service releases register during startup; workers register only after publication, so they are all joined ahead of those releases. `Application` has no raw context accessor. Use services inside submitted work and its cleanup, not as handles to return to the caller. Effna uses one typed environment, has no runtime adapters or shared memo map, and has no special case for work that attempts to dispose its own application.

Dispose from a controller outside the submitted work. B's cleanup can wait for A to receive interruption, because the shutdown signal no longer depends on B finishing. It cannot resolve a cycle where A's cleanup waits for B to finish and B's cleanup waits for A to finish. Services must support concurrent use; the application does not add a semaphore or account for detached work.

There is a useful distinction at admission: while request cleanup was gated,
while service release was gated, and after disposal, Effect 4.1.4's
`runtime.runPromiseExit` rejected the late call with `Die("ManagedRuntime disposed")`.
Effna returns `AdmissionClosed` at all three cuts. In either case the user
operation did not run. Reserve `Interrupted` for a worker that actually started.

Waiting for the same release doesn't always mean getting the same diagnostic.
With a gated layer finalizer that died, the first Effect `disposeEffect`
failed with that defect; an overlapping disposer and a later disposer both
succeeded. Effna's `app.dispose()` observes the stored host exit, so a
repeated call rethrows the same teardown error without retrying release.
Run `node conformance/run.ts` and look for
[`ADAPTED managed-disposal-fault`](../conformance/README.md#what-is-compared)
to see the first, overlapping, and later disposers' outcomes on both runtimes.

Run `zena run examples/dispatch-application.zena`: two submissions share one transport, the late submission never sends, and the single disconnect follows the interrupted journal worker's last gated use. In [the application tests](../packages/effna/test/application_test.zena), two overlapping external disposers wait while a request's cleanup is gated, then keep waiting through a second gate in the service release. The request still uses the shared service before release starts; release runs once and finishes before either disposer returns. Run `zena test --single packages/effna/test/application_test.zena` for this case and the coverage of peer interruption, startup, observer isolation, and teardown faults.
