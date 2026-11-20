---
type: Report
title: Scoping a Zebra watch session
description: A pinned downstream trial compares Effna with native shutdown and verifies Zebra’s exit status when a service stops uncleanly.
resource: /doc/consumer/zebra.md
status: exploratory
generated: { by: "model:openai/gpt-6.2-sol#high", at: 2026-11-20 }
updated: { by: "model:openai/gpt-6.2-sol#xhigh", at: 2026-11-20 }
sources:
  - resource: "opencode://ses_e04ef9b56ffeT48CT5h0Xdd4z7"
    title: Measured the driver’s process exit and correlated the full report with both host reaps
  - resource: "opencode://ses_e05499a46ffeh9thlPHDvm13vP"
    title: Traced the tool name to the upstream Zena package rename
  - resource: https://github.com/elematic/zena/commit/09224918021af15f0414bf6c4ef88219fe35410e
    title: Zena renamed its zb build runner to zebra
  - resource: "opencode://ses_e05486098ffebEeIbT3wckgk2n"
    title: Compared Zebra watch ownership on Linux and traced a real service stop fault back to the pool catch
  - resource: https://github.com/elematic/zena/blob/7e040feb3c2d78aa2479640be43fb4dfecd51946/packages/zebra/src/runner.zena#L834-L933
    title: Pinned watch loop and manual pool teardown
  - resource: https://github.com/elematic/zena/blob/7e040feb3c2d78aa2479640be43fb4dfecd51946/packages/zebra/src/builder.zena#L471-L605
    title: Readiness, process handle transfer, and the unexpected-exit error in stop
  - resource: https://github.com/elematic/zena/blob/7e040feb3c2d78aa2479640be43fb4dfecd51946/packages/workflow/src/engine.zena#L55-L119
    title: Pinned pool drains in reverse startup order and discards each stop error
  - resource: /integration/zebra/check.sh
    title: Original, Effna, and native shield comparison on a running subprocess
  - resource: /integration/zebra/check-fault.sh
    title: Successful and failed builds with a gated service exit, plus clean shutdown and policy controls
---

# Zebra: a successful build can still exit 1 after failed shutdown

**Zebra** is Zena's incremental build runner. Zena's maintainers [renamed
`packages/zb` to `packages/zebra`](https://github.com/elematic/zena/commit/09224918021af15f0414bf6c4ef88219fe35410e).
We tried it here because its watch mode keeps service subprocesses alive across builds.

This is a **local downstream trial**, not upstream adoption. In scratch copies
of `elematic/zena` at `v0.0.2-preview.1`, Zebra compiled against a path dependency
on Effna. The checks invoke Zebra's maintained `watchTarget` and `reportBuild`
from its own package. The drivers supply fixtures and control when watch ends;
they do not replace the runner, workflow engine, or host process implementation.

## What Effna replaced, and what it didn't

Zebra's authors constructed a `ServicePool` at the start of `watchTarget` and
manually awaited `stopAll()` in `finally`. The [Effna patch](../../integration/zebra/effna.patch)
pairs pool acquisition with `stopAll` through public `sync` and `provideScoped`.
It starts the scoped effect in the caller's task scope, then shields observation
of that **actual** future so `watchTarget` cannot settle before its close.

Zebra still spawns the subprocess, waits for readiness, hands an unmanaged
`Process` to its `ServiceHandle`, and decides when to pin or replace each
service. `stopAll` still traverses the pool in reverse startup order;
`ZbServiceHandle.stop` still adopts the process and owns the host stop/wait and
the unexpected-exit policy. No Effna process wrapper or ownership-transfer
API was needed. A failing Zebra build is still a `BuildOutcome` value with a
failed step, not an Effna typed failure.

## Single service: wait for teardown before reporting

The dependent runs twice against the same PID. The first iteration's callback
changes an app input, not a service input. The second callback either returns
`false` or parks at a `Completer` so an independent task can cancel watch.
On a normal watch exit the driver calls `reportBuild` after `watchTarget`
returns. This is not the CLI's continuous reporting of watch iterations,
which intentionally happens while services are still alive.
For cancellation, the independent observer emits its marker as soon as it
observes cancellation, before the supervisor finishes joining the tasks.

| Second iteration and exit | Original | Effna trial | Native shield only |
| --- | --- | --- | --- |
| Dependent succeeds, callback ends watch | SIGTERM, reap, success report | Same | Same |
| Dependent exits 23, callback ends watch | SIGTERM, reap, failure report | Same | Same |
| Native `TaskGroup` cancellation at callback gate | SIGTERM and child exit 0, but watch traps: `cannot remove owned resource while borrowed` | SIGTERM, reap, observer reports native cancellation | Same as Effna |

The original cancellation trace sometimes contained a reap, sometimes only the
child exit. A signal or a child exit is not a guarantee that the watch call
waited for reaping. The positive checks correlate the PID from both dependent
uses with a process-group `kill(-pid, SIGTERM)`, a successful `wait4` returning
that PID with status 0, and a later stdout report. As a negative control, a
scratch-only no-op release still produced `WATCH_RETURN=0`; the trace check
rejected it because it saw neither a stop nor a reap. The one-pass loop in the
[native shield control](../../integration/zebra/native-shield.patch) puts the
shield in a statement position accepted by this preview. That smaller native
change is preferable for this one pool if the only goal is to await shutdown
on task cancellation. The trial did not exercise POSIX signal handling by the
Zebra CLI, cancellation during startup, or the root foreground service.

## Two services: the missing fact is discarded before Effna sees it

Both services are live when the dependent exits 0 or 23. Only after the iteration
has settled, its callback uses a Linux pidfd to signal the second-started
service and wait for the kernel to report its exit. That service exits 17
**before** watch drains the pool. This is a real loss of the service, not a
throw injected after a successful finalizer. The trace records exit 17 and
reap for that PID, then SIGTERM and reap for the surviving service, then the
report. The crasher is first in reverse startup order.

- **Effna with the unchanged pool:** the report contains the app's exit 23,
  but no stop fault. `ZbServiceHandle.stop` detects the already-exited child,
  obtains its result, and throws `service ":crasher" exited unexpectedly
  (exit 17)`. The catch in `ServicePool.stopAll` discards it and keeps draining,
  so Effna's `pool.stopAll()` finalizer still reports success.
- **Effna with the [retention patch](../../integration/zebra/retain-stop-faults.patch):**
  the same catch collects the service key and original `Error` without
  aborting the drain. The final watch outcome carries the collected faults to
  Zebra's report. It prints a separate `watch shutdown: :crasher: stop failed`
  with exit 17, but the unchanged report status still depends only on the build.

The [local status patch](../../integration/zebra/watch-stop-status.patch) returns
1 if the build failed **or** the final watch outcome contains any stop faults.
It does not turn a shutdown fault into a failed build step. All three variants
report a build failure and exit 1 for app exit 23 plus service exit 17.

| Successful dependent (exit 0) | Build footer | Shutdown diagnostic | Process exit |
| --- | --- | --- | --- |
| Unchanged pool, crasher exits 17 | `build succeeded … (3 ran)` | None | 0 |
| Retention only, crasher exits 17 | `build succeeded … (3 ran)` | One, keyed to `:crasher` with exit 17 | 0 |
| Retention and status patch, crasher exits 17 | `build succeeded … (3 ran)` | Same | **1** |
| Retention and status patch, both services stop cleanly | `build succeeded … (3 ran)` | None | 0 |

The fault driver calls the real `reportBuild` and passes its return value to
`zena:cli.exit`: on this preview, `zena run` otherwise prints the guest's
returned integer and exits 0. The shell asserts the process status under
`strace`, not a printed status. The trace requires the crasher to be reaped
at 17, then one SIGTERM and one successful reap at 0 for the survivor, then
the report. The clean control requires both stops and reaps in reverse startup
order before publication. The existing `128 + sig` branch and continuous
iteration reports are untouched; this is a normal watch-return driver, not a
POSIX signal test or upstream adoption.

Workflow retains the error where it occurs, and Zebra decides whether the
invocation succeeded. An Effna-wide cleanup report could not recover what the
pool had already discarded. This trial does not specify fault reporting during
native cancellation or change startup, eviction, or Effna's scope API.

## Reproduce

Use the [Zena `0.0.2-preview.1` toolchain](../../conformance/README.md#one-time-setup),
a local clone containing commit `7e040feb3c2d78aa2479640be43fb4dfecd51946`, and
Linux with `strace`, GNU `timeout`, and Python 3. The fault check additionally
requires `os.pidfd_open` and `signal.pidfd_send_signal` (Python 3.9+ and Linux
5.3+). Verified on x86-64 Linux with strace 6.13 and Python 3.14.6. The scripts
use `git archive` to extract the pinned packages and do not
modify the source clone. They leave separate logs and traces in the printed
scratch directories; set `TMPDIR` for a different disk-backed location.

```sh
export ZENA=/path/to/zena
export ZENA_CHECKOUT="$HOME/archive/elematic/zena"
integration/zebra/check.sh
integration/zebra/check-fault.sh
```
