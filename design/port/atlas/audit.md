---
type: EvidenceReport
title: Effect atlas evidence and audit method
description: Source retrieval, kernel trace, comparison boundaries and commands for reproducing the ledger.
resource: /design/port/atlas/audit.md
status: draft
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e08bcc178ffedVnH9dAJj9hwEj", title: Verified guide, manifest expansion and local status assessment }
  - { resource: /design/port/luffect0.gpt61t.md, title: Historical comparison, superseded as an inventory of Effna }
  - { resource: "https://github.com/rektide/effna/blob/9db1d51a7e7be75519a1dbfa5af8950fd2392584/zena-package.json", title: Effna package boundary at the atlas baseline }
---

# Pin and evidence

Retrieved 2026-11-20 UTC (Nov 19 local). No tracked `llms.txt` at the pin (`git ls-files '*llms.txt'`); GET `https://effect.website/llms.txt` returned **404**. The [guide actually read](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md) was `~/a/Effect-TS/effect/LLMS.md` (`~/archive/Effect-TS/effect/LLMS.md` resolves to the same checkout), version **4.1.4**, commit `82904fe2d693f175e1cad7e0d755d6538ae8490a`. Its 40 local `ai-docs/` examples describe consumer behavior. Its one link to `main` for `packages/effect/SCHEMA.md` is resolved at this exact commit in the [crosswalk](guide.md), rather than mixing releases. For instance, SQL, AI and cluster are real `effect/sql`, `effect/ai` and `effect/cluster` imports: “unstable” is a stability annotation, not another directory prefix.

## One run through the kernel

Consider `scoped(acquire → use → release)`, with `use` waiting for a callback. Each seam below can fail while the program still appears to work on the happy path.

1. **Description → execution.** Constructing the program must neither acquire the resource nor allocate a running child. The interpreter encounters a primitive implementing the [evaluation and continuation protocol](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/core.ts). [effna-fiber-evaluate](strata/fiber.md#effna-fiber-evaluate) owns instruction dispatch and thrown defects; [effna-fiber-continuations](strata/fiber.md#effna-fiber-continuations) owns selecting success, error and unconditional frames. Repeated `flatMap` cannot borrow unbounded host call stack.
2. **Progress → suspension.** [FiberImpl.runLoop](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L675) checks the scheduler budget, including inlined success steps. After automatic yield the saved instruction gets to run; a tiny budget must not produce infinite redispatch. This is [effna-fiber-dispatch](strata/fiber.md#effna-fiber-dispatch), separate from clock sleep. At a real async boundary [callback registration](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L1208) may resume inline, later, or after cancellation. [effna-fiber-async](strata/fiber.md#effna-fiber-async) owns the single winner and cancellation cleanup.
3. **Acquired → owned.** [acquireRelease](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4242) masks the gap between success and registration, captures the release environment, and optionally restores interruptibility for acquisition. [effna-scope-acquire](strata/scope.md#effna-scope-acquire) tests that gap. [effna-fiber-mask](strata/fiber.md#effna-fiber-mask) owns remembering the interrupt and delivering it on restoration; releasing later cannot repair a handle that was never registered.
4. **Interrupted → finalized.** The [scope close implementation](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4042) changes state to Closed *before* running releases. It remembers the exit for late registration, detaches from its parent, and for sequential close drains in reverse order. [effna-scope-drain](strata/scope.md#effna-scope-drain) owns that state transition and drain. [effna-scope-on-exit](strata/scope.md#effna-scope-on-exit) owns what an outer observer sees if cleanup also fails. A Cause can contain several reasons; an Exit has exactly one success/failure branch.
5. **Finished → observable.** [FiberImpl.evaluate](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L619) handles suspended work and interrupts supervised children before publishing the terminal exit and notifying observers. [effna-fiber-supervise](strata/fiber.md#effna-fiber-supervise) and [effna-fiber-observe](strata/fiber.md#effna-fiber-observe) distinguish stopping the work from merely stopping one observer's wait. None of these tickets prescribes a TypeScript-style interpreter as the Zena implementation.

## What the comparison establishes

Luffect's [original plan](https://github.com/rektide/luffect/blob/cd8359a/PORTING.md) split passive primitives from interpreter, scheduler and synchronization. Its [foundation completion](https://github.com/rektide/luffect/blob/2a44841d0ddc4f6652b87e529ed56b337aca382d/design/foundation-completion/completion0.gpt6a.md) makes a useful finer distinction: replacing a scoped value must keep the old acquisition live on failure. Its [observable-state completion](https://github.com/rektide/luffect/blob/2a44841d0ddc4f6652b87e529ed56b337aca382d/design/observable-state/completion0.gpt6a.md) found a lost-publication problem below the reader, in PubSub admission. We assign these to `effna-scope-refresh` and `effna-coord-fanout`, rather than declaring a whole module complete when its constructors work. The original plan targeted effect-smol; the later foundation receipt used `64093976…`. Neither selects APIs or port order at this pin.

Effna baseline `9db1d51a` exports [nine package modules](https://github.com/rektide/effna/blob/9db1d51a7e7be75519a1dbfa5af8950fd2392584/zena-package.json). Its [Effect](https://github.com/rektide/effna/blob/9db1d51a7e7be75519a1dbfa5af8950fd2392584/src/effect.zena) calls native `Future<Result>` programs; [Layer](https://github.com/rektide/effna/blob/9db1d51a7e7be75519a1dbfa5af8950fd2392584/src/layer.zena) memoizes by recipe identity in a scoped build. The [scope tests](https://github.com/rektide/effna/blob/9db1d51a7e7be75519a1dbfa5af8950fd2392584/test/scope_test.zena) distinguish acquisition cuts, reverse releases and native cancellation; the [layer tests](https://github.com/rektide/effna/blob/9db1d51a7e7be75519a1dbfa5af8950fd2392584/test/layer_test.zena) distinguish identity from structural equality, but exercise sequential merge. These are partial/adapted contracts. Each positive cut links its own evidence. “Absent” means absent as that *public Effna capability*, not impossible in Zena. No issue is marked complete on name matching. The [comparison harness](../../../conformance/README.md) is useful for future acceptance; neither port's implementation suite was rerun for this documentation audit.

## Reproduce the coverage result

From `~/src/effna`, with the Effna baseline `9db1d51a` present in local Git history and `EFFECT_ROOT` optionally overriding the upstream checkout location:

```sh
python -B design/port/atlas/atlas.py --render
python -B design/port/atlas/ledger.py
python -B design/port/atlas/atlas.py --verify
python -B design/port/atlas/atlas.py --verify-pass-one
rkt check --okf design/port/atlas/*.md design/port/atlas/strata/*.md
```

The [catalog](contracts/) records each epic's purpose, invariant and boundary; each child has a proposed acceptance observation, source files and an upstream test or documented invariant. [atlas.py](atlas.py) checks pinned files and specified line anchors and renders the same descriptions that went into Beads. `--verify` reads **live `bd export`**, checks exact ID, type, title, body, acceptance and each edge. `--create` is for deliberate population of a matching empty tracker: it skips existing IDs and never rewrites their histories. The tracker was empty (`bd list --all --limit 0 --json` → `[]`), prefix `effna`. The tracked `.beads/issues.jsonl` is a snapshot; Dolt is the live tracker.

[ledger.py](ledger.py) enumerates the workspace globs from `pnpm-workspace.yaml`, matches the tracked manifests, expands export targets against tracked files, then applies the winning exact or most-specific wildcard rule (including null exclusions). This is why nested helpers exposed by `./*` count and internal targets shadowed by null rules do not. It checks headings by source range, outbound guide links individually, actual `@category` sets for broad modules, unmapped imports, and the reverse path from every ticket to at least one public module. External JS hosts, vendor driver/provider packages, UI bindings and developer tooling have individual package rows and expanded keys; their runtime-independent counterparts remain in scope. This is a source-export audit, not a test of packed npm tarballs or Zena conformance.

The [subsequent implementation review](dependencies/README.md) appended findings and prerequisites. `--verify-pass-one` checks the frozen, parent-only tracker at `d9ff6860`. `--verify` now checks the live tracker against the reconciled notes and direct prerequisites as well as the original ticket content.

**Result:** 32 headings, 41 guide references, 52 workspace packages and 834 import paths have dispositions; 10 bin declarations are accounted for separately. Of 462 `effect` import paths, 431 point to behavior contracts, four have named module exclusions, and 27 are namespace or manifest routes. The reverse check covers every child. The actionable uncertainties are [in the pass-two brief](pass-two.md).
