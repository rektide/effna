---
type: ArchitectureReview
title: External-stop review and disposition
description: Joint reading of the three reviews of the public stop contract, its tested limits, and when to reconsider the API.
resource: /design/execution/reviews/README.md
status: reviewed
generated: { by: "model:openai/gpt-6.2-astra#xhigh", at: 2026-11-23 }
sources:
  - { resource: "opencode://ses_df55df372ffe0n4y1lkV3vMbc2", title: Joined the stop reviews and checked which timing differences survive comparing the corresponding pinned Effect adapters }
  - { resource: /design/execution/reviews/external-stop0.gpt62am.md, title: Astra medium — request authority, drain and terminal observation }
  - { resource: /design/execution/reviews/external-stop0.gpt62s.md, title: Sol high — second adapter, early outer teardown and retention }
  - { resource: /design/execution/reviews/external-stop0.glm54max.md, title: GLM 5.4 — mutation checks, offer-to-exit timing and listener invariants }
---

# External-stop review and disposition

**Keep the shipped controller/signal pair.** Its useful generalization is that several independently submitted programs can share a stop request while keeping independent lifetimes, outcomes and observers. A foreign host can bridge its own stop source through the controller. Adding public subscriber callbacks, group membership, or an event bus would give people a different contract. The [architecture guide](../../../doc/architecture/README.md) documents the current one.

Three reviewers examined the [same public document at `3339b254`](https://github.com/rektide/effna/blob/3339b254f44cd9b517180cc79ee1cbd0c1fa7285/doc/program.md#stop-work-and-read-its-exit) and the implementation at `61f417e5`. [Astra medium](external-stop0.gpt62am.md) separated logical listener removal from completion and garbage collection. [Sol high](external-stop0.gpt62s.md) exercised the API from another package, including an adapter whose `finally` ran too soon. [GLM 5.4](external-stop0.glm54max.md) compared competing events and tested which guarantees survive mutations. All returned before synthesis; GLM records a few peer lines incidentally seen in a repository-wide search. None identified a production defect in the current stop delivery path.

| Decision | Consequence for callers and implementers |
|---|---|
| **Correct the drain boundary.** | Sol's ordinary async adapter could finish its `finally` and group join while release was held. Register the actual `runFutureExit` future or shield-drain it in the adapter before resource-dependent teardown. The [public guide](../../../doc/program.md#own-the-run-or-just-observe-it) now distinguishes that future from either an enclosing frame or a fiber observer. |
| **Treat a native offer and a terminal win as different events.** | Effna can interrupt after a native offer and before the driver consumes it. The [upstream control](../witness/host-interrupt-reference.ts) resolves and immediately aborts on the same JS stack: `Effect.callback` returns `Success(42)` after a direct `resume(succeed(42))`, whereas `Effect.promise` over a native Promise returns `Interrupt` after `resolve(42)`. The callback witness is specific to its adapter. Neither case specifies the winner policy of `Effect.race`; compare that operation directly for `effna-program-race`. |
| **Keep callback registration private; leave visit order unspecified.** | The stop audience consists of kernel interrupt requests. A user callback that throws could prevent delivery to later runs if admitted to this implementation. A broader API would need its own error policy. The [reentrancy test](../../../packages/effna/test/external-stop_test.zena) now checks identity removal without fixing the traversal order. |
| **Model registration, delivery and publication independently.** | Stop consumes each registration before requesting; ordinary terminal completion removes its own remaining registration. Zero listeners can coexist with pending releases. A live runner gets the combined cause; a natively cancelled runner future drains but supplies no `Exit` to its waiters. |

Two Sol high companions carry the comparison beyond the signal itself: [native offer, settlement and descriptor release](../../../doc/architecture/native-park.md), and [what a completion group owns](../group-boundaries0.gpt62s.md). The CODEMAX review group owns result slots and their join; it does not own the agents producing them. Scope owns actual cleanup. The proposed member-initiated shutdown test in the group study is a better reason to extract shared admission machinery than the fact that both use a list.

**Next qualification:** before recommending a long-running native-leaf loop, measure preview.1 retention. One active `Park` does not mean one retained native child scope: Sol traced completed child-scope/frame records reachable from a long-lived driver. That finding is from source, not a heap measurement or a leak attributed to the stop signal. Keep interruptor attribution, linked signals and the `effna-fiber-run-external-cancellation` start-hook criterion separate. Reopen the public shape when a concrete caller needs a second stop source, a detachable foreign subscription, or a group *completion* result that today's signal cannot supply.
