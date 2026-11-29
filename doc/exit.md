---
type: Guide
title: Observing worker exits in Effna
description: Read success or complete failure causes from the public runner and fiber.
resource: /doc/exit.md
status: exploratory
generated:
  by: model:openai/gpt-6.2-sol#high
  at: 2026-11-19
sources:
  - { resource: "opencode://ses_ddbb6d889ffeupTiGZIDa0f2E9", title: Cut the package to one interpreted Effect and checked its installed callers against the pin }
  - resource: "opencode://ses_e07eeef43ffe7Pq54HADElYJiS"
    title: Distinguished this native worker observer from the opt-in interpreted Program exit
  - resource: "opencode://ses_e0b30497effedgogm7EyD8qOGZ"
    title: Tested worker versus observer cancellation and replaced the dispatch supervisor's cancellation flag with Exit
  - resource: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Fiber.ts#L198-L230
    title: Fiber.await observes an existing fiber without propagating its outcome or interrupting it
  - resource: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts#L2463-L2506
    title: Effect.exit transforms a description but does not reify interruption of its own running fiber
  - resource: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Cause.ts#L52-L81
    title: Upstream Cause supports multiple reasons, unlike this single-outcome observer
  - resource: https://github.com/elematic/zena/blob/7e040feb3c2d78aa2479640be43fb4dfecd51946/docs/design/cancellation.md#observation-at-the-boundary
    title: Awaiting a cancelled Zena future uses the native cancellation channel
---

# Observing Effect exits

`rektide:effna/exit` exports `Exit<A,E>`, `Success<A>` and `Failure<E>`. Await `runFutureExit(effect, env)` to observe the whole run. For a fiber already running, await `fiber.awaitExit()`. A successful exit carries the value; a failed exit carries a `Cause<E>`. `Fail`, `Die` and `Interrupt` are reasons inside that cause, so interruption and a cleanup defect can both be reported.

See the [worked example](program.md#observe-the-whole-cause) and the [installed caller](../conformance/base-probe.zena). The former callable worker observer is archived with its [tests](../fixtures/callable/packages/effna/test/exit_test.zena).
