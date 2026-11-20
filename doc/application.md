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
  - resource: "opencode://ses_e0b30497effedgogm7EyD8qOGZ"
    title: Composed Layer, forkIn and Exit into explicit application startup and tested shutdown admission
  - resource: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ManagedRuntime.ts#L196-L280
    title: Effect 4.1.4 ManagedRuntime reuses layer resources and joins concurrent disposal callers
---

# Starting and stopping an Effna application

`startIn(ownerScope, layer, env, cancelledReleases)` from `rektide:effna/layer` builds the layer eagerly and returns `Future<Exit<Application<S>, E>>`. On success, every submission gets the same typed services `S`. A build failure returns the original `Failure` or `Defect` after partial cleanup; a cleanup fault uses the existing `ScopeCleanupError` contract. If the host is interrupted before publication, an independent starter sees `Interrupted` after cleanup. Cancelling the starter's own wait stays native; even if it misses the handle, the supplied scope owns the graph and will close it.

- `app.submit(program)` admits work synchronously, before any suspension. It returns the worker's [Exit](exit.md), or `AdmissionClosed` if shutdown won the race and the operation never started. Cancelling only the caller's wait does not cancel admitted work.
- `app.dispose()` closes admission synchronously. The graph's [scope](scope.md) then interrupts and awaits admitted workers in reverse registration order before releasing the services. Repeated calls wait for the same teardown and see the same success or thrown teardown fault; cancelling a waiter doesn't undo disposal. Closing `ownerScope` is a fallback and uses `cancelledReleases` for faults from native cancellation. Use a fresh sink per application when diagnostic attribution matters.

Like upstream `ManagedRuntime`, the application reuses a layer across independent inputs and cannot reopen after disposal. Unlike upstream, it has explicit eager startup, one typed environment, no runtime adapters or shared memo map, and no special case for work that attempts to dispose its own application. Dispose from a controller outside the submitted work. Since shutdown visits workers sequentially, no worker's cleanup should wait for another admitted worker to be interrupted. Services must support how submitted effects use them concurrently; the application does not add a semaphore or account for detached work.

Run `zena run examples/dispatch-application.zena`: two submissions share one transport, the late submission never sends, and the single disconnect follows the interrupted journal worker's last gated use. `zena test --single test/application_test.zena` also covers startup failure and interruption, admission ordering, repeated disposal, and teardown faults.
