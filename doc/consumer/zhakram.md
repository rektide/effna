---
type: Report
title: Qualifying the zhakram Zena guest
description: A package-importing control runs as a component, but the pinned fork rejects Effna source before componentization.
resource: /doc/consumer/zhakram.md
status: exploratory
generated: { by: "model:openai/gpt-6.2-sol#high", at: 2026-11-20 }
sources:
  - resource: "opencode://ses_e08c8e396ffeKdME3SnkBPKWuy"
    title: Ran the zhakram component control and reproduced the Effna compiler failure
  - resource: https://github.com/rektide/zhakram/blob/5e90e7d211b7b482c40a4e5e34f926c3cfc57af3/packages/zhakram/README.md
    title: Supported build, transpile and run path with the forked Zena CLI
  - resource: /integration/component/check.sh
    title: Scratch qualification using identical package mapping and WIT for both builds
---

# zhakram: blocked before componentization

zhakram is a **candidate downstream**, not an adopter. The goal was to scope a
guest-owned host resource in Effna so the host could count one release after
success and one after failure. Neither zhakram nor its compiler fork was edited.

The positive control imports `rektide:control` through the fork's
`zena-packages.json` map. The supported `zhakram build` → `transpile` → `run`
pipeline returned `42` from the component export. The second guest imports
`succeed` from the actual `rektide:effna/effect` module using the same namespace
mapping and WIT world. Build resolved the package to Effna's source, then failed:

```text
Compilation failed: …/packages/effna/effect.zena:9: Expected 'let' or 'var' after 'export'. Got Function
```

The control uses the fork's `export let … = …` syntax. No compatibility rewrite
was applied to Effna. This is a parser failure, not evidence about async lowering,
WASI compatibility, or guest release. There was no Effna guest to run or observe.

## Reproduce

Use prepared checkouts of zhakram `5e90e7d211b7b482c40a4e5e34f926c3cfc57af3`
(with workspace dependencies installed) and its compiler fork
`92ab26cedddf71f8cdf2b96412e9964436d55aa8` (with `packages/cli/lib/cli.js`
already built). The fork revision was available locally; the upstream
`elematic/zena` repository did not expose that commit via its GitHub API. This
reproducer requires access to the fork, not a download of the public Zena preview.
Verified with Node 26.6.0, jco 1.33.0 and wasm-tools 1.245.1.

```sh
ZHAKRAM_CHECKOUT=/path/to/zhakram ZENA_FORK_CHECKOUT=/path/to/zena-fork \
  sh integration/component/check.sh
```

The command links `packages/effna/src` into the fork's legacy namespace map in
scratch and retains `effna-build.log`. It
passes only when the control runs and the recorded parser failure is reproduced.
Set `TMPDIR` to a writable disk-backed directory if the default scratch root
`$HOME/.cache/opencode/tmp` is not available. A successful Effna compilation
would invalidate this blocker; it would not yet prove resource release.

The [standalone file checker](ndjson.md) exercises the release and failure
questions on Effna's supported preview without implying that zhakram can use it.
