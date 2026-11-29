---
type: PortSpec
title: A lexical bracket for Program
description: A single-resource operation for the interpreted runner, with pinned interruption cuts and a frame-level implementation plan.
resource: /design/execution/scope-bracket0.gpt62a.md
status: implemented
generated: { by: "model:openai/gpt-6.2-astra#high", at: 2026-11-28 }
updated: { by: "model:openai/gpt-6.2-sol#high", at: 2026-11-28 }
sources:
  - { resource: "opencode://ses_dde7c1c83ffeq8w6OxYQnI8g44", title: Implemented and qualified the single-file checker against the staged package }
  - { resource: "opencode://ses_dde9ce34affeSRMhAPF0x9FgZc", title: Traced the clean pin and ported and verified the bracket on the public Program surface }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4504-L4516", title: Normative lexical bracket }
  - { resource: /design/execution/witness/bracket-reference.ts, title: Reproducible Effect-only exit and event assertions }
  - { resource: /HANDOFF.md, title: Single-resource caller and comparison brief }
  - { resource: /design/execution/effect-interruption-contract0.gpt62s.md, title: Runner ownership and interruption contract }
  - { resource: /packages/effna/src/internal/kernel.zena, title: Mask depth and existing finalizer frames }
---

# A lexical bracket for Program

`rektide:effna/program` exports a lexical bracket. Each evaluation owns one successful acquisition until release finishes. **If stop arrives during successful acquisition, call the use factory while still masked.** With an interruptible caller, skip evaluation of its returned Program. This distinction is observable even when release eventually sees `Interrupt` in either design.

## Public boundary

```zena
acquireUseRelease<H, A, E, R>(acquire: Program<H, E, R>,
    use: (h: H) => Program<A, E, R>,
    release: (h: H, used: Exit<A, E>) => Program<null, E, R>): Program<A, E, R>
```

The kernel implements this against internal `Effect`; [program.zena](../../packages/effna/src/program.zena) re-exports it alongside `onExit`. The [Effect signature][public] unions three error and three requirement types; its release observes only the **use** exit. Zena adaptation: callers choose one error type at the boundary. Inject distinct typed failures with `mapError` on the respective Programs (a reference union, or a tagged wrapper when primitive/reference types cannot form a union). Release thus sees the use error *after* injection. Keep `Die` and `Interrupt` as reasons. Use one explicit `R` for all leaves, projecting fields inside leaf factories when different services are needed. See the [public file-check example](https://github.com/rektide/effna/blob/dfb278eaeec9f149835fa63c8170b07f8807f9f3/doc/program.md#close-one-handle-before-returning).

The [single-file checker](../../integration/ndjson/check.zena) chooses `<Input, i32, Problem, String>`: lift `openInput` with `fromFutureResult`, widen `InputProblem` to `Problem` with `mapError`; wrap `checkInput(h, read)` as the use leaf; in the release leaf await `closeInput(h, path)` then return `(true, null)`. Keep native work inside the leaf factory, not in the use constructor. The [staged consumer evidence](../../doc/consumer/ndjson.md#one-file-program-with-a-real-descriptor) traces last read, one close, then observation. This is not a port of the batch CLI.

## What the pin actually does

Normative: clean **Effect 4.1.4, `82904fe2d693f175e1cad7e0d755d6538ae8490a`**. The [bracket][bracket] is `uninterruptibleMask(restore => flatMap(acquire, h => onExitPrimitive(suspend(() => restore(use(h))), x => release(h,x), true)))`. Inside the [suspended thunk][suspend], JS evaluates the argument `use(h)` *before* calling `restore`. The [mask][mask] uses identity for an already masked caller. Otherwise entering the restored effect checks for a pending request and pushes a frame to re-mask on either exit. `true` on [onExitPrimitive][onexit] suppresses its extra mask; the outer mask is already in force for release. A factory throw becomes `Die` under the installed frame ([run-loop catch][runloop]). The [upstream tests][tests] establish inherited masking and interrupted-use release; the [mask test][masktest] establishes deferred delivery. None of those tests counts factory calls during interrupted acquisition.

Successful release replays the use exit. A failed release after success supplies its own cause. Two failures [combine][finalcause] in body-then-release order, [deduplicating][dedup] and [electing ordinary Fail to Die][elect] if a Die is present. On restoring interruptibility a pending request can still affect the terminal exit: [interrupts on failure][append] append without discarding defects. The release argument is the use exit *before* that final restoration.

## Kernel transitions

Use the same `Run`, interpreter stack, environment box and [park/drain loop](../../packages/effna/src/internal/kernel.zena#L354-L400). Two private instructions suffice: `Bracket` and `EnterUse(savedDepth, bodyNode)`. One frame `RestoreMask(depth)` serves both directions. The following is a lowering per evaluation; callbacks on the reusable description must not store a handle or mask depth.

1. **Enter.** In one `Run.step`, save `m = run.mask`, push `RestoreMask(m)`, set `mask = m+1`, select `Bind(acquire, acquired)`. If acquire fails, `Bind` skips `acquired` and restoration unwinds the failure. No release is armed. A partial acquisition's own cleanup belongs to the acquiring Program.
2. **Own.** On success, `acquired(h)` selects `OnExit(Suspend(_ => EnterUse(m, use(h).raw)), saved => release(h, decode<A,E>(saved)).raw)`. Here `h` is unpacked at its declared type; `.raw` denotes the private node accessor. `Bind` builds only kernel descriptions. `OnExit` pushes its frame **before** `Suspend` invokes user code. From acquisition success through installation and use construction `mask > 0`, even if the budget ends between any two steps. A construction throw goes straight to release as `Die`, without entering `EnterUse`.
3. **Run use.** In one step push `RestoreMask(m+1)` and restore `m`. If `m == 0` and interruption was requested, select `Failure(Interrupt)` **instead of** the returned instruction and consume pending delivery. In particular, do not first install an unevaluated `fail("unrun")` and let `deliverInterrupt` append to its cause. Otherwise select the body. At `m > 0` leave pending alone; a native use can suspend and finish. Both outcomes unwind through `RestoreMask(m+1)` before release. An interruptible parked use follows today's owned native cancellation/drain path.
4. **Release and leave.** Popping the one `OnExit` transfers ownership to the existing [RestoreExit and masked release path](../../packages/effna/src/internal/kernel.zena#L467-L484); it covers invocation, returned Program, and throws. Its extra mask depth here is harmless. `RestoreExit` [combines](../../packages/effna/src/internal/kernel.zena#L268-L274) and restores `m+1`. The bottom `RestoreMask(m)` reinstates the caller's depth on *both* exits. At a restoration to zero, an outstanding request replaces success or appends one distinct `Interrupt` to an already evaluated failure; keep `#requested` for the existing recovery-skip rule. At positive depth propagate the outcome unchanged. Only then can an outer continuation observe it. No second release path in `Park.stop`, `leavePark`, or the host runner.

At a budget yield the handle is either on a still-masked acquisition-to-use path or guarded by its release frame (or already being released). The driver checks delivery [before each instruction](../../packages/effna/src/internal/kernel.zena#L515-L537); no correctness rule depends on a whole bracket fitting in a slice. An acquire or release that never completes can hold the caller indefinitely.

## Acceptance and evidence

Ran `node design/execution/witness/bracket-reference.ts` with Node 26.6.0: **15 pinned reference cases**, direct callback gates, no sleeps. The [witness](witness/bracket-reference.ts) checks exact calls, resource, release input, pending target and joined `runPromiseExit` result. **All 15 matched** in `node conformance/run.ts` against the [public Program probe](../../conformance/bracket-probe.zena) on Zena 0.0.2-preview.1. The traces record factory **and** first body evaluation, release input and completion, and terminal observation under live-owner `runFutureExit`/`StopSignal`. They compare event order at gates, not callback vs future dispatch latency.

| Cut | Release input → joined result |
| --- | --- |
| No stop; success or typed use failure | `Success(42) → Success(42)` or `Fail(read) → Fail(read)`; caller continues after close in its still-open lifetime. |
| Acquire fails; repeat with first stop in acquire | Neither callback called. `Fail(open)` or `Fail(open), Interrupt`. |
| Stop in successful acquire, inherited depth zero | Factory once, body never. `Interrupt → Interrupt`, **also** for a factory returning an immediate typed failure. |
| Same stop, bracket inside an outer `onExit` release | Factory and body run. Inner release sees `Success(42)`; outer runner exits `Interrupt` after both masks unwind. |
| Use factory throws; repeat with stop held from acquire | `Die(build) → Die(build)`; with pending stop, `Die(build) → Die(build), Interrupt`. |
| Stop in parked use | `Interrupt → Interrupt` after one release; a synchronous release throw instead yields `Interrupt, Die(close)`. |
| Successful use; stop in parked release | `Success(42) → Interrupt` after release finishes. |
| Release faults | Success then typed close failure: `Fail(close)`. Two typed failures: `Fail(read), Fail(close)`. Typed use failure + release defect with stop first arriving during release: release saw `Fail(read)`, terminal `Die(read), Die(close), Interrupt`. |

**[Five local checks](../../packages/effna/test/bracket_test.zena).** Budget 1: schedule stop just before acquisition `sync` returns `h`, or just before its use factory returns an immediate failure. Both cuts close once with just `Interrupt`. Re-evaluate nested brackets with distinct handles, explicitly map the open leaf's `i32` error into `String`, and check the composite environment and inner-before-outer release. Cancel the native owner of the **actual runner** during use or release: runner and independent fiber observer stay pending at the close gate; after drain the owner is natively cancelled and the independent observer gets the stored exit. `Cancelled` in `effna-scope-bracket` names that host settlement; the release argument on interrupted use is `Failure(Interrupt)`. See [runner ownership](effect-interruption-contract0.gpt62s.md#host-runner-and-race). `IC-SCOPE-ACQUIRE` concerns scope registration, not this lexical use factory. Use the pin and witnessed exits to resolve either shorthand.

[public]: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts#L7217-L7221
[bracket]: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4504-L4516
[suspend]: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L1048-L1057
[mask]: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4673-L4741
[onexit]: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4272-L4321
[runloop]: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L713-L731
[tests]: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Effect.test.ts#L2700-L2741
[masktest]: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Effect.test.ts#L2807-L2845
[finalcause]: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4071-L4077
[dedup]: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/core.ts#L283-L323
[elect]: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L184-L191
[append]: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/core.ts#L611-L629
