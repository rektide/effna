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
    title: Built explicit application startup and tested peer interruption on disposal and owner close
  - resource: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ManagedRuntime.ts#L196-L280
    title: Effect 4.1.4 ManagedRuntime reuses layer resources and joins concurrent disposal callers
---

# Starting and stopping an Effna application

`startIn(ownerScope, layer, env, cancelledReleases)` from `rektide:effna/layer` builds the layer eagerly and returns `Future<Exit<Application<S>, E>>`. On success, every submission gets the same typed services `S`. A build failure returns the original `Failure` or `Defect` after partial cleanup; a cleanup fault uses the existing `ScopeCleanupError` contract. If the host is interrupted before publication, an independent starter sees `Interrupted` after cleanup. Cancelling the starter's own wait stays native; even if it misses the handle, the supplied scope owns the graph and will close it.

- `app.submit(program)` admits work synchronously, before any suspension. It returns the worker's [Exit](exit.md), or `AdmissionClosed` if shutdown won the race and the operation never started. Cancelling only the caller's wait does not cancel admitted work.
- `app.dispose()` closes admission synchronously. Both explicit disposal and `ownerScope` closure signal interruption to **all** admitted workers before waiting for any to finish. The graph's [scope](scope.md) then waits for them to settle before releasing services in reverse acquisition order. Repeated disposal calls wait for the same teardown and see the same success or thrown teardown fault; cancelling a waiter doesn't undo disposal. Owner-scope closure uses `cancelledReleases` for faults from native cancellation. Use a fresh sink per application when diagnostic attribution matters.

Like upstream `ManagedRuntime`, the application reuses a layer across independent inputs and cannot reopen after disposal. Unlike upstream, it has explicit eager startup, one typed environment, no runtime adapters or shared memo map, and no special case for work that attempts to dispose its own application. Dispose from a controller outside the submitted work. B's cleanup can wait for A to receive interruption, because the shutdown signal no longer depends on B finishing. It cannot resolve a cycle where A's cleanup waits for B to finish and B's cleanup waits for A to finish. Services must support concurrent use; the application does not add a semaphore or account for detached work.

Run `zena run examples/dispatch-application.zena`: two submissions share one transport, the late submission never sends, and the single disconnect follows the interrupted journal worker's last gated use. `zena test --single packages/effna/test/application_test.zena` also covers the A/B cleanup dependency on both shutdown paths, startup failure and interruption, admission ordering, observer isolation, repeated disposal, and teardown faults.
