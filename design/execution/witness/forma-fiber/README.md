---
type: Experiment
title: A guest fiber and native-read race in Forma
description: Executable guest dispatch and a deterministic model of Effna's offer, stop, drain, and release ordering.
resource: /design/execution/witness/forma-fiber/README.md
status: exploratory
generated: { by: "model:openai/gpt-6.2-sol#high", at: 2026-12-07 }
sources:
  - { resource: "opencode://ses_dad6b766fffeDAr1s5Wx7PdFVo", title: Promoted the Forma scratch probe and checked deterministic native-read event replays against the Effna witnesses }
  - { resource: /packages/effna/test/external-stop_test.zena, title: Accepted native offer loses to same-turn stop before ticket consumption }
  - { resource: /packages/effna/test/effect-run_test.zena, title: Real descriptor and separate body-drain and release gates }
  - { resource: "https://github.com/bjacobso/forma/blob/535cd41ec7f81f3229b810df6f374ebfa04c16c7/preludes/system.lisp", title: System vocabulary at the experiment's Forma pin }
  - { resource: "https://github.com/bjacobso/forma/blob/c4959192837e289943f363dd9775fad42ed8d78c/preludes/cluster.lisp", title: Later Cluster prelude that emits native Effect code }
---

# A guest fiber and native-read race in Forma

[`fiber.lisp`](fiber.lisp) runs `Return`, `Abort`, and `Bind` as guest instructions. `drive` pushes a `Bind` continuation, applies it to a `Return` value, or discards it on `Abort`. [`probe.ts`](probe.ts) asserts the inferred `List<Result<Int, String>>` and the actual `Ok(21)` and `Err("nope")`. This demonstrates guest dispatch: Forma's TypeScript evaluator uses Effect on the host, but the guest `Bind` is handled by the Forma code's own stack and `match`.

## Run and replay

From the Effna root, with Bash, Git, tar, and Bun on `PATH` (verified with Bun 1.4.4 on Linux), and access to GitHub and the npm registry:

```sh
bash design/execution/witness/forma-fiber/run.sh
```

The [runner](run.sh) fetches and verifies Forma commit `535cd41ec7f81f3229b810df6f374ebfa04c16c7`, then extracts its TypeScript sources and preludes into a fresh directory under `${XDG_CACHE_HOME:-$HOME/.cache}/effna-forma-fiber`. Set `FORMA_REPO` to an absolute path to an existing Forma Git repository to use its commit object instead of fetching from GitHub. The runner installs `effect@4.1.1` there, checks the loaded package's version, and removes the run directory on exit. This is [Forma's host development dependency][host-effect]. Effna's separate [upstream behavior pin][effect-tour] is Effect **4.1.4**. The experiment needs no Zena install or Effna build.

Replay uses the literal input lists at the bottom of [`read-race.lisp`](read-race.lisp). The same command reruns guest typechecking, evaluation, and all assertions. The runner checks each step's phase and emitted events, visibility of the terminal exit, and the exit's payload. A mismatch exits nonzero.

## The modeled race

Initially there is one run, with a resource already open and one pending read ticket. `Offer` reserves the first answer. `Stop` in the gap makes the answer ineligible. `Settle` represents the native member having drained; it chooses the body exit and begins release, leaving terminal publication pending. `Close` is the input that lets release finish successfully; it emits one close before publishing the terminal exit. An early or repeated close input is rejected.

```text
stopped: offer:accepted -> offer:rejected -> stop -> offer:rejected
         -> close:rejected -> native:settled -> release:start
         -> release:close -> exit:published(Interrupted) -> close:rejected
happy:   offer:accepted -> offer:rejected -> native:settled -> release:start
         -> release:close -> exit:published(Success("chunk"))
```

The `close:rejected` events are test inputs that never reach the modeled descriptor. The happy path verifies that the duplicate offer does not replace `"chunk"`. Neither replay starts native work, closes a real descriptor, or uses timers. The model covers stop in the offer-to-settlement gap and successful release. It leaves other stop cuts, defects, cancellation delivery, multiple tickets, scheduling, and a fully self-hosted interpreter unimplemented.

## What Effna actually witnessed

The [kernel's `Park`](../../../../packages/effna/src/internal/kernel.zena#L344-L394) accepts one answer, seals the ticket on stop, and selects interruption over the offered answer after drain. The [native-park walkthrough](../../../../doc/architecture/native-park.md#interruption-and-terminal-publication) follows the driver from that decision through masked release to terminal publication.

- [`external-stop_test.zena`](../../../../packages/effna/test/external-stop_test.zena#L266-L284) accepts an offer and stops in the same native callback, before the driver consumes the ticket. The observer gets interruption and the success continuation never runs.
- [`effect-run_test.zena`](../../../../packages/effna/test/effect-run_test.zena#L127-L165) uses a real WASI descriptor. Its delayed case proves the offer leaves the descriptor open until the read settles; an observer then gets success after one close. Its interrupted case uses separate gates for native drain and release: the exit stays pending through both, then the observer sees `Interrupt, Die(close)` after one close. That test injects the defect after closing; the model takes the successful-release branch.

Both test files passed against Effna `02f5644b` on Zena `0.0.2-preview.1` (13 and 3 tests, respectively). Run them from `packages/effna`:

```sh
zena test --single test/external-stop_test.zena
zena test --single test/effect-run_test.zena
```

These tests witness complementary cuts of the actual kernel. The Forma replays combine the ordering into an expected trace; they are not an end-to-end differential test or evidence of matching host scheduling.

## System vocabulary

Forma's [System prelude][system-source] gives the useful distinction between a definition and its execution record. Here it is a vocabulary for reading the witness, with no System entities instantiated:

| System entity | Analogue in the experiment |
| --- | --- |
| `Process` | The reusable definition: `step` and the initial state. |
| `ProcessRun` | One replay of that definition, with its own state and eventual terminal exit. |
| `EffectExecution` | A host action receipt: `native:settled` stands for completion of a read action; `release:close` stands for completion of a different action. An offer alone is neither receipt. |
| `NodeExecution` | A run's logical workflow-node record. The whole read/use phase could be such a node; individual `Bind` frames are interpreter bookkeeping and don't need node records here. |

The prelude describes record types, not scheduling or drain semantics. The separate [Cluster prelude][cluster-source] was added after this Forma pin; its linker emits native Effect `Entity.make` and `toLayer` code. Neither supplies the guest interpreter or transition rules above.

[host-effect]: https://github.com/bjacobso/forma/blob/535cd41ec7f81f3229b810df6f374ebfa04c16c7/packages/ts/package.json
[effect-tour]: ../../../../doc/architecture/upstream-effect-interpreter.md
[system-source]: https://github.com/bjacobso/forma/blob/535cd41ec7f81f3229b810df6f374ebfa04c16c7/preludes/system.lisp
[cluster-source]: https://github.com/bjacobso/forma/blob/c4959192837e289943f363dd9775fad42ed8d78c/preludes/cluster.lisp
