---
type: Architecture
title: Where Effect runs an Effect
description: A source tour of the Effect 4.1.4 fiber loop, from flatMap construction to success or failure.
resource: /doc/architecture/upstream-effect-interpreter.md
status: draft
generated: { by: "model:openai/gpt-6.2-sol#high", at: 2026-11-30 }
updated: { by: "model:openai/gpt-6.2-sol#high", at: 2026-12-07 }
sources:
  - { resource: "opencode://ses_dd2028667ffeQbw3l3KpSwvEOK", title: Traced flatMap and the sync runner against the pinned upstream git objects }
  - { resource: "opencode://ses_dad6b766fffeDAr1s5Wx7PdFVo", title: Added the runnable Forma guest dispatch experiment and native-read model }
  - { resource: "opencode://ses_dad5f21c0ffe5K9g2QlLV6okpc", title: Moved the runnable companion to the standalone forma-fiber project }
  - { resource: /design/execution/reviews/implemented-effect-parity0.gpt62s.md, title: "Prior comparison: Runtime, resources and the native boundary" }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L675-L736", title: Fiber interpreter loop at the source pin }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/core.ts#L580-L634", title: Success and failure instruction evaluators at the source pin }
---

# Where Effect runs an Effect

**Start here: [`FiberImpl.runLoop`][loop]** in `packages/effect/src/internal/effect.ts`. Look for `current[evaluate](this)`: on the normal path the fiber calls the current instruction's evaluator, and its return value becomes the next instruction, unless it returns `Yield`. Here `evaluate` is a [string property key][keys]; `Yield` is a symbol. The loop supplies the dispatch; each primitive supplies the behavior. This tour is pinned to [Effect 4.1.4][version] (`82904fe2`).

## Follow one `flatMap`

```typescript
import { Effect } from "effect"

const program = Effect.flatMap(Effect.succeed(20), n => Effect.succeed(n + 1))
Effect.runSync(program) // 21
```

1. **Build the instruction.** [`flatMap`][flat-map] constructs `new ContImpl(self, andThenCont, f)`. [`ContImpl`][on-success] stores `self` in `[args]`, `andThenCont` in `[contA]`, and `f` in `payload`. The callback has not run.
2. **Start the fiber.** [`runSync`][run-sync] goes through `runSyncExitWith`, which starts this program with a synchronous scheduler. [`runForkWith`][run-fork] creates a `FiberImpl` and calls `.evaluate(effect)`, which [enters `runLoop`][evaluate]. A bare `succeed(20)` would take the runner's already-an-`Exit` shortcut; the outer `flatMap` is not an `Exit`.
3. **Push, then evaluate the left side.** Dispatching the `OnSuccess` instruction calls [`evaluateCont`][on-success]: it pushes itself onto the fiber's `_stack` and returns `[args]`, the `succeed(20)` instruction. [`succeed` is `exitSucceed`][constructors]. When the [`Success` primitive][success] runs, it calls [`getCont(contA)`][get-cont]. That method pops frames until it finds a match (also consulting `contAll` hooks). It finds our frame; [`andThenCont`][and-then] calls the stored `f(20)` and returns `succeed(21)` to the loop.
4. **Finish.** The second `Success` finds no continuation and returns `Yield` via [`yieldWith`][yield-with], which stores the `Exit` in `_yielded`. The [loop][loop] recognizes the stored `Exit` and returns it; [`evaluate`][evaluate] records it in `_exit`. The sync runner returns the success value, `21`.

## Take the failure path

Replace the left side with `Effect.fail("nope")` and use `Effect.runSyncExit` to see the result as data. [`fail`][constructors] builds a [`Failure` carrying a typed cause][typed-fail]. Its [evaluator][failure] asks for `getCont(contE)` instead. The `flatMap` frame only has a success continuation, so it is popped and skipped; `f` never runs. With no handler, the failure exits through the same `Yield`/`Exit` path. `runSyncExit` returns that failure; `runSync` would throw the squashed cause.

`Yield` does not always mean *finished*. When the scheduler asks the loop to yield, [`yieldNow`][yield-now] schedules another `evaluate` on the same fiber with the current instruction; the pending stack stays in place. Nor does each continuation require a trip through the loop: [`mapCont`][map-cont] uses [`succeedWith`][succeed-with] to call the next success continuation inline, with a budget check that periodically returns a `Success` instruction to the loop instead.

## Runnable companion

The [Forma guest fiber experiment](file:///home/rektide/src/forma-fiber/README.md) lives in the standalone local project `~/src/forma-fiber`. Run `bash run.sh` there to replay the guest `Return`/`Abort`/`Bind` interpreter and a model of Effna's [native-read stop and drain boundary](native-park.md#offer-settlement-and-drain). Effna's original copy is preserved at `7f1e9e390d8e05b3dda98fb411851a9447c34384`.

[version]: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/package.json#L1-L5
[loop]: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L675-L736
[keys]: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/core.ts#L35-L61
[flat-map]: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L1876-L1890
[on-success]: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L1541-L1576
[run-sync]: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L5901-L5928
[run-fork]: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L5778-L5788
[evaluate]: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L619-L653
[constructors]: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L1025-L1032
[success]: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/core.ts#L580-L588
[get-cont]: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L738-L759
[and-then]: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L1605-L1608
[yield-with]: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L771-L774
[typed-fail]: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/core.ts#L633-L634
[failure]: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/core.ts#L601-L631
[yield-now]: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L775-L785
[map-cont]: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L1601-L1604
[succeed-with]: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L760-L770
