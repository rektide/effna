---
type: Guide
title: Run the Effna differential contract suite
description: Compare callable and interpreted Effna scenarios with live executions of pinned Effect source.
resource: /conformance/README.md
status: exploratory
generated:
  by: model:openai/gpt-6.2-sol#high
  at: 2026-11-20
updated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-30 }
sources:
  - { resource: "opencode://ses_dd5fbadfeffe4wdIC6RZwr3hd6", title: Compared Context registry and parked local provision with pinned Effect }
  - { resource: "opencode://ses_dd62f7325ffe2qAA1RoXHITxbG", title: Compared fresh self-stop at finalization and publication, and ran the changed-channel matcher caller with pinned Effect }
  - { resource: "opencode://ses_ddbb6d889ffeupTiGZIDa0f2E9", title: Verified public interruption regions including redelivery after protected finalizer recovery }
  - resource: "opencode://ses_dde9ce34affeSRMhAPF0x9FgZc"
    title: Compared fifteen lexical acquireUseRelease cases including pending stops during acquisition
  - resource: "opencode://ses_ddecdebc9ffeNo3QZnoQ3mREzX"
    title: Compared the start hook at both pins, including synchronous throws, and tested listener order with a negative control
  - resource: "opencode://ses_df55df372ffe0n4y1lkV3vMbc2"
    title: Compared pre-stopped, interrupted and completed public runs with Effect's AbortSignal runner
  - resource: "opencode://ses_e048991dfffeXdTQ55eQ1ruNkG"
    title: Verified graceful draining and forced shutdown with a full queue and a parked notice producer
  - resource: "opencode://ses_e048ffa3fffeJVeYyWmS4kW68N"
    title: Verified bounded file traversal against Effect.forEach and traced descriptor release
  - resource: "opencode://ses_e048ffa36ffermC7D6cMi9a0Lq"
    title: Compared the dispatch journal deadline with caller cancellation against pinned Effect
  - resource: "opencode://ses_e05499a46ffeh9thlPHDvm13vP"
    title: Integrated the deadline comparisons into the main runner
  - resource: "opencode://ses_e049c1fa3ffeLeSPXhXzVjKD6E"
    title: Compared direct and mapped dispatch receipt cleanup against pinned Effect before and after the callable fix
  - resource: "opencode://ses_e0549602dffeQVZUobnuTs6l98"
    title: Compared native cleanup outcomes at both cancellation cuts and after a fault in managed disposal
  - resource: "opencode://ses_e07f5b1f2ffeGmFjJUZGWs6MbU"
    title: Added the three interpreted-program scenarios and wired them into the pinned comparison
  - resource: "opencode://ses_e084447bbffeZMOFcT19UmsYvu"
    title: Reran the comparison against the relocated core package
  - resource: "opencode://ses_e08c8e396ffeKdME3SnkBPKWuy"
    title: Implemented and exercised the three live comparisons, negative control, and missing-side handling
  - resource: https://github.com/Effect-TS/effect/tree/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect
    title: The exact Effect 4.1.4 source used as the reference
  - resource: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4272-L4304
    title: Effect onExit handles both callback throws and returned cleanup effects
  - resource: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Effect.test.ts#L3374-L3392
    title: Effect's outer onInterrupt sees interruption after an inner finalizer throws
  - resource: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ManagedRuntime.ts#L401-L428
    title: Effect closes admission, then signals external waiters when disposal finishes, even on a fault
  - resource: https://registry.npmjs.org/-/npm/v1/attestations/effect@4.1.4
    title: Provenance tying the npm tarball to an earlier commit
  - resource: https://github.com/elematic/zena/releases/tag/v0.0.2-preview.1
    title: Pinned Zena compiler and runtime release
---

# Differential contract suite

Run `node conformance/run.ts` from the repository root. The runner executes the
[Effect source probe](effect-probe.ts) and the [Effna Zena probe](effna-probe.zena)
and compares their observations. This complements `zena test`; a match covers
only these scenarios, not general Effect compatibility.
The Zena probe depends on [the core package](../packages/effna/zena-package.json)
through [its workspace manifest](zena-package.json). The base check deliberately crosses the public root and `/effect` imports. No probe imports private Effna modules.

## One-time setup

Use Git, Node 24 or newer (verified with 26.6.0), and Zena **0.0.2-preview.1**.
Fetch the exact Effect **4.1.4** source into the ignored dependency directory:

```sh
git init conformance/.deps/effect
git -C conformance/.deps/effect fetch --depth=1 https://github.com/Effect-TS/effect.git 82904fe2d693f175e1cad7e0d755d6538ae8490a
git -C conformance/.deps/effect checkout --detach FETCH_HEAD
```

Alternatively, set `EFFECT_CHECKOUT` to an existing Git checkout at that commit,
with no modifications in `packages/effect`. No npm install or upstream build is
needed: Node loads these TypeScript modules directly. The npm `effect@4.1.4`
tarball came from `289a53f7`, not `82904fe2`.

Get Zena from the [preview release](https://github.com/elematic/zena/releases/tag/v0.0.2-preview.1)
and put `zena` on `PATH`, or set `ZENA` to the binary path. For example, on x86-64 Linux:

```sh
mkdir -p conformance/.deps/zena
asset=zena-v0.0.2-preview.1-x86_64-unknown-linux-gnu.tar.gz
curl -fsSL "https://github.com/elematic/zena/releases/download/v0.0.2-preview.1/$asset" -o "conformance/.deps/$asset"
printf '90af3ae232d8d864665d51dc5afc4453447ffe48e4b77e71d39f2351e18ad430  conformance/.deps/%s\n' "$asset" | sha256sum -c - &&
  tar -xzf "conformance/.deps/$asset" -C conformance/.deps/zena
export ZENA=conformance/.deps/zena/zena
node conformance/run.ts
```

## What is compared

The active suite covers 51 scenarios: the [base call sites](base-probe.zena) for success, typed short-circuit and `matchEffect`; cause replay, recovery and defective finalizers; seven runner/stop cases; fifteen resource-bracket cuts; seven mask cases; eight self-stop cases; six incremental line-reader cases; and two [Context cases](context-probe.zena) for aliases/defaults and local recovery across a park. `MATCH` means both traces and outcomes agree; `ADAPTED` checks the two explicit line-decoding differences against separate expectations. The [runner](runner.ts) rejects missing, duplicate and unexpected records. Previous callable library comparisons survive as [fixtures](../fixtures/callable/README.md).

The [Effect base reference](base-reference.ts) and the installed-package test use the same success and typed-error examples. That includes matching a `String` failure, either discharging its typed channel or replacing it with `i32`. [Bracket traces](bracket-reference.ts) include a stop arriving during acquisition and a fault during release. [Mask traces](mask-reference.ts) check whether a pending stop survives protected cleanup. Use the [staged package check](../integration/package/README.md) for real host file reads and closes.

The [self-stop reference](self-stop-reference.ts) and [Effna caller](self-stop-probe.zena) park first to attach the signal, then synchronously stop from inside the resumed computation. They compare ordered causes at `onExit` and at publication. An interruptible callback's returned failure or throw is replaced; masked and pending-factory throws survive, and a separate cleanup fault is still retained after interruption.

## Check that a mismatch fails

`node conformance/run.ts --negative-control` changes only the upstream continuation from `n + 1` to `n + 2`. Expect exit 1 and exactly `MISMATCH base-success`.
