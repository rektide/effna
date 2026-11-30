---
type: Guide
title: Check the Effna release archive from a clean downstream
description: Assemble the preview publisher's source archive without publishing and compare the downstream quickstart to pinned Effect.
resource: /integration/package/README.md
status: exploratory
generated: { by: "model:openai/gpt-6.2-sol#high", at: 2026-11-21 }
updated: { by: "model:openai/gpt-6.2-sol#xhigh", at: 2026-11-30 }
sources:
  - { resource: "opencode://ses_dd62f7325ffe2qAA1RoXHITxbG", title: Verified the changed-channel matcher and rejection of unhandled typed errors against the staged archive }
  - { resource: "opencode://ses_ddbb6d889ffeupTiGZIDa0f2E9", title: Cut the package to one interpreted Effect and checked its installed callers against the pin }
  - resource: "opencode://ses_dde7c1c83ffeq8w6OxYQnI8g44"
    title: Compiled and traced the one-file Program consumer against the staged source archive
  - resource: "opencode://ses_e048991adffeoBE6u0CNqQdBqa"
    title: Ran the archive-based quickstart and verified the missing private import diagnostic
  - resource: "https://github.com/elematic/zena/blob/7e040feb3c2d78aa2479640be43fb4dfecd51946/packages/cli/zena/pkg/publish.zena"
    title: The preview publisher's source file collection and packing path
  - resource: "https://github.com/elematic/zena/blob/7e040feb3c2d78aa2479640be43fb4dfecd51946/packages/package-manager/src/files.zena"
    title: Manifest rules for publishable paths
  - resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts"
    title: Pinned Effect scoped acquisition, release, and typed failure API
---

# Downstream release check

Run `node integration/package/check.ts` from the Effna root on the revision
you intend a downstream to use. The check needs Node 24+, Git, `tar`, and
Zena **0.0.2-preview.1** (package manager **0.0.1-preview.1**). Use the
[conformance setup](../../conformance/README.md#one-time-setup) for the Zena
binary and Effect **4.1.4** source at `82904fe2d693f175e1cad7e0d755d6538ae8490a`.
Also fetch the source for the matching Zena preview (the binary has no offline
pack command):

```sh
git init conformance/.deps/zena-source
git -C conformance/.deps/zena-source fetch --depth=1 https://github.com/elematic/zena.git 7e040feb3c2d78aa2479640be43fb4dfecd51946
ZENA=conformance/.deps/zena/zena node integration/package/check.ts
```

`ZENA` defaults to `zena` on `PATH`. Override `ZENA_CHECKOUT` and
`EFFECT_CHECKOUT` if you already have the pinned commits in local Git
repositories. The driver snapshots the specific commits, so those repositories
need not be checked out at the pins. After setup the check is offline, with no
npm install, login, registry calls, or publication.

## Packaging controls

The [driver](runner.ts) reads the current
[Effna manifest](../../packages/effna/zena-package.json) and uses the preview
publisher's `sourceFiles` / `addFiles` and `PublishedFiles` rules. This includes
ordered manifest globs and exclusions, the special root files, and the walk's
exclusion of nested packages, hidden paths, symlinks, `node_modules`, and the
root lockfile. The [staging helper](stage.zena) uses the real `packSource` and
`unpackSource`; `PACK` lines list files actually unpacked, not merely files the
fixture imported. The package manifest bytes are unchanged: this is a source
archive and public import check, not a test of release metadata, a registry
install, or admission to the registry.

- **Intact:** the [consumer](consumer/main.zena) and [base call site](../../conformance/base-probe.zena) use the root, `/effect`, `/exit`, `/cause` and `/fiber`. Compare `Success(21)`, a skipped continuation after `Fail("bad")`, and the construction/run counts with pinned Effect. The same caller compiles `matchEffect` with `F = never` and `F = i32` and compares `Success(0)` and `Fail(7)`.
- **Fixture assembly:** the runner copies `consumer/main.zena` and `conformance/base-probe.zena` into the same scratch `app/`. That gives `main.zena` its relative `./base-probe.zena` import. The fixture uses `acquireUseRelease` from the unpacked package through a path dependency.
- **Rejected:** calling the value as `p(null)`, importing `/program` or `/internal/kernel`, or importing the retired `fold` or `foldCause` must fail compilation for the expected reason. A matcher that reissues the old typed error cannot declare `F = never`; neither can `catchIf` hide its predicate-miss error.
- **Withdrawn:** a second copy omits only `src/internal/future-result.zena`. The same consumer must fail compilation because `fromFutureResult` no longer resolves through the public entry.

The two apps run from separate directories outside the workspace, each with a
fresh home and Zena cache and with `--no-cache`. The printed scratch directory
retains `archive/effna.car`, both trees, and `full.log` and `effect.log` for
inspection. Scratch defaults to `~/.cache/opencode/tmp`; set
`PACKAGE_CHECK_SCRATCH` to use another existing directory outside any Zena package.

## What the caller sees

The [Effect reference](effect-reference.ts) runs `Effect.scoped` and
`Effect.acquireRelease` from pinned source. Both sides acquire one mailer and the
body uses it once. An explicit gate holds release in each case: the worker and
independent observer must both stay pending while the gate is closed, and the
single release must finish before observation. In the interruption case, the
driver first waits for the send to park, then requests interruption, then reaches
the same release gate. No wall-clock sleeps establish the ordering.

| Scenario | Effna | Effect |
| --- | --- | --- |
| Success | `Success(receipt:7)` | `Exit.Success(receipt:7)` |
| Mailbox refusal | `Failure([Fail(mailbox-full)])` | `Exit.Failure` with only `Fail(mailbox-full)` |
| Interruption | `Failure([Interrupt])` | `Exit.Failure` with only `Interrupt(23)` |

`MATCH` means the trace matched on both sides and each native outcome matched
its own assertion. Zena's native interruption has no interruptor ID. The check
does not claim parity for cleanup defects or unexercised exports.

## Qualify the one-file NDJSON caller

On Linux with `strace` and `timeout`, add `--ndjson` (as CI does):

```sh
ZENA=conformance/.deps/zena/zena node integration/package/check.ts --ndjson
```

A separate `ndjson/app` depends directly on `archive/package`, with its own
home and cache. The check builds with `--no-cache` and traces the binaries.
Inspect `ndjson/{success,invalid,stop,stop-fault}.{log,strace}` in the printed
scratch directory. The [consumer account](../../doc/consumer/ndjson.md#one-file-program-with-a-real-descriptor)
separates the descriptor evidence from the modeled bracket cut in `effect.log`.
