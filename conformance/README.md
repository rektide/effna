---
type: Guide
title: Run the Effna differential contract suite
description: Compare three public Effna behaviors with live executions of pinned Effect source.
resource: /conformance/README.md
status: exploratory
generated:
  by: model:openai/gpt-6.2-sol#high
  at: 2026-11-20
sources:
  - resource: "opencode://ses_e084447bbffeZMOFcT19UmsYvu"
    title: Reran the comparison against the relocated core package
  - resource: "opencode://ses_e08c8e396ffeKdME3SnkBPKWuy"
    title: Implemented and exercised the three live comparisons, negative control, and missing-side handling
  - resource: https://github.com/Effect-TS/effect/tree/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect
    title: The exact Effect 4.1.4 source used as the reference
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
through [its workspace manifest](zena-package.json) and exercises public
callable programs, not the private interpreter.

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

| Scenario | Observable contract | Adaptation |
| --- | --- | --- |
| `typed-short-circuit` | Lookup fails with `missing`; the delivery continuation never runs. | Effect has no service requirement; Effna runs with a `null` environment. |
| `retry-exhaustion` | Two zero-delay recurrences give three ordered attempts and return the last typed failure, `busy:3`. | Each probe uses its runtime's public `retry` and `Schedule.recurs(2)` / `recurs(2)`. No timer or clock comparison. |
| `scope-close` | Socket and session acquire in order; after the body, the session finishes closing before the socket begins closing; both releases finish before the caller sees `used`. | Effect supplies a scope through its environment and yields during release. Effna passes the scope explicitly, supplies a run-local cancellation fault sink, and awaits a microtask during release. Neither probe uses wall-clock delays or observes a release exit. |

See the Effna [retry guide](../doc/retry.md) and [scope guide](../doc/scope.md)
for the timing and cancellation contracts outside these comparisons.

Both probes emit one `CONTRACT ` JSON line per scenario with `{id, outcome: {kind, value}, trace}`.
`Effect.result` and Effna's `Result` tuple supply the outcome tag and string value;
the trace is an array of events recorded as they occur, never sorted. Defects or
probe errors do not count as typed failures. To add a scenario, register its ID
in [the runner](runner.ts) and implement it in both probes with the same inputs
and observation format. Document any adaptation that affects what can be compared.

## Check that a mismatch fails

```sh
node conformance/run.ts --negative-control
```

The negative control runs both sides but gives Effect one recurrence instead of
two. It must report `MISMATCH retry-exhaustion` with both values and traces and
exit `1`. The other two scenarios should still match. A normal run exits `0`
only if every scenario matches. A missing or wrong dependency, incomplete probe,
or invalid observation exits `2` and reports which side did not complete. The
other side still runs; its output alone is not a comparison.
