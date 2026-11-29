---
type: ArchitectureResearch
title: Borrow the admission boundary, not the rendezvous runtime
description: Local OpenCode provenance and an ownership test for Effna on Zena preview.1, with the pinned Effect startup cut isolated.
resource: /design/execution/rendezvous0.gpt62sm.md
status: proposed
generated: { by: "model:openai/gpt-6.2-sol#medium", at: 2026-11-23 }
updated: { by: "model:openai/gpt-6.2-astra#xhigh", at: 2026-11-23 }
sources:
  - { resource: "opencode://ses_df55df372ffe0n4y1lkV3vMbc2", title: Added the later CODEMAX and Openintent findings to the original search record }
  - { resource: "opencode://ses_df532bc5dffe2rB7Z6kOH5zkcr", title: Traced the extracted branch and installed source, ran focused Code Mode and Zena tests, and probed pinned Effect startup }
  - { resource: "file:///home/rektide/ado/logs/2026-11-17/phase2-junction-extract0.glm53max.md", title: Exact junction extraction, preserved parentage and excluded observation work }
  - { resource: "file:///home/rektide/ado/patches.md", title: Junction disposition and independent Code Mode waitUntil feature inventory }
  - { resource: "file:///home/rektide/src/opencode-codemode-waituntil/packages/codemode/src/interpreter/wait-until.ts", title: Executable invocation-owned collector at codemode-waituntil d694ff5e }
  - { resource: /design/execution/kernel-decision0.gpt62s.md, title: Existing Effna decision and evidence required for interpreted ownership }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts", title: Pinned Effect 4.1.4 fiber evaluation, observation, child ownership and runForkWith }
---

# Borrow the admission boundary, not the rendezvous runtime

**Follow-up to the search:** [What a group owns, and what a join proves](group-boundaries0.gpt62s.md#the-review-precedent-owning-a-join-without-owning-its-producers) identifies the CODEMAX variant's **implemented retained review group**: one promise slot per reviewer, with terminal reports transferred manually. It also locates Openintent's design for gating release of a prompt outcome. The negative search result below concerns an *automatic* cross-agent promise bridge; it should not be read as absence of an executable group primitive.

**Keep Zena tasks and Effna's single-driver continuation kernel underneath the
runtime.** Borrow a reserve-before-start rule and an explicit admission/close/drain
boundary for an interpreted Scope or structured children. Keep dependency records
above it as diagnostics if needed. Neither the extracted OpenCode feature nor the
actual Code Mode collector supplies the authority and outcome model Effna needs.
The pre-cancelled start difference is a runner contract choice, not a reason to
replace the execution model.

## The local leads resolve to different systems

### Extracted in November: `junction`, not a multi-agent wait

[`ado/p#junction-preserved`](file:///home/rektide/ado/patches.md#junction-preserved)
matches the distinctive **extraction** clue. The [extraction receipt](file:///home/rektide/ado/logs/2026-11-17/phase2-junction-extract0.glm53max.md)
names bookmark `junction` at `331652212ab0` in `~/archive/anomalyco/opencode`,
the unchanged parent `5f48b9934844` and the duplicated originals
`68c4a04ab135`/`f34bc33314db` → `72b97e3dd244`/`331652212ab0`.
The original feature reached selfuse through net-tree carrier `5f7d127162b5`, not
ancestry; retirement is `338d1210ff67`. The receipt expressly leaves out the
later observation-grounding wave. The [intent explainer §2](file:///home/rektide/ado/logs/2026-11-17/phase2-junction0.glm53max.md#2-the-operators-memory--orchestrating-and-waiting-for-multiple-sessions)
already investigated the operator's memory of waiting across sessions and found no
such junction mechanism. To inspect the preserved bytes without creating a
workspace:

```sh
jj --ignore-working-copy -R ~/archive/anomalyco/opencode file show -r junction root:packages/selfuse-session/junctions.md
```

- **Actual sequence:** `createJunction` admits a durable steer with an ID; reads
  of delivered junctions do not find it yet. The active step and its tools settle;
  the same ID becomes a user message (default `.`); the next assistant response
  follows it. A fork can restart at that boundary. `resume:false` suppresses
  waking an idle session, not ongoing execution. Core owns admission and identity;
  opt-in `selfuse.complete` asserts that a task completed, without verifying the
  evidence or promising a second session's result.
- **Tests on that revision:** `packages/core/test/session-runner.test.ts:2195`
  holds a tool before admitting the junction and asserts the sequence;
  `packages/core/test/plugin/session-junction.test.ts` covers same-ID first
  payload, cancellation while pending, projection, forks and both plugin
  adapters; `packages/server/test/session-junction.test.ts` covers HTTP,
  import/export, ordering and invalid IDs/cursors. Pending/absent `get` is not
  found; cancelling pending input is inbox cancellation, not interrupt-and-join.
  A tool must return before its own junction can deliver. There is no wait-edge
  registry, cycle handling or close-time cleanup admission in this feature. The
  branch guide records 298 focused Core tests, HTTP and root checks; not rerun here.
- **Installation nuance:** parked extraction and opt-in plugin are not evidence
  that the older Core code never shipped. `opencode --version` returned
  `0.0.0-local-202611111645`; `/usr/local/bin/opencode` and its dated twin both
  hash to `83853ac520015bddb03693de706a7aaa22a6399a21f7e9db56ec24f3fa31c9e1`.
  The [deployment receipt](file:///home/rektide/ado/patches-log.md#november-11-local-channel-recovery--deployed)
  maps those bytes to `64981def6ca6`. Its `packages/core/src/session/junction.ts`
  **and** `packages/selfuse-session/src/completion.ts` are byte-identical to
  the preserved branch files. `completion.ts` is not in that build's bundled
  plugin registrations; no matching entry found in the inspected user config.
  The later remake candidate `7604dd2d` lacks the two files. Thus: Core present
  in installed build source by an older route, optional example unwired in
  checked scope, extracted branch latent. Not a live endpoint test.

### Actual `waitUntil`: Code Mode contributions, not persistent peer edges

[`ado/p#codemode-waituntil`](file:///home/rektide/ado/patches.md#codemode-waituntil)
leads to `~/src/opencode-codemode-waituntil`, bookmark `codemode-waituntil`
at `d694ff5e49a2` (newer than the inventory's teaching checkpoint `541f9801`).
Base `45920000`, initial implementation `719bce8f`, after-work `33f50f26`,
registered-source interruption repair `13041c01`, names `83165509`. See the
[design home and linked verification receipt](file:///home/rektide/src/opencode-codemode-waituntil/design/codemode-waituntil/README.md).
Admitted to the intended working set, **not composed or deployed**: the installed
source `64981def` lacks `packages/codemode/src/interpreter/wait-until.ts`, and
`719bce8f` is not in its ancestry. This is an interpreter intrinsic, not a plugin
whose absence from config proves anything.

`WaitUntil.register/reserve` reserve a slot before calling a thunk (including
reentrant registration), or immediately observe an eager promise. Main finishes
or fails → drain active work including newly registered descendants → start fixed
after-work waves → notify listeners with a fixed cutoff, join their returned
work → repeat while there is more → close before JSON copy-out. Names can repeat;
they label slots, not dependency edges, and `waitUntil` returns `undefined`.
The invocation owns the drain. `onSettled` listeners are joined contributors
with delivery cursors, not passive subscriptions with independent detach.
Ordinary rejection is a registration-ordered outcome alongside sibling successes;
main failure takes precedence over listener failure after joining admitted work.
Timeout or interruption instead stops execution and awaits owned host cleanup,
not an all-settled report of everything. `13041c01` is important: observing
registered interruption while main was suspended had previously surfaced as a
stuck promise, not cancellation. A contributor may add work after main returns;
even `toJSON` cannot add work after closure. These are different cuts.

`waitAfter` is a global barrier, not “run after this producer.” Immediate work
that waits on an after-wave can deadlock; an `onSettled` handler that keeps
contributing can keep the loop alive. The stuck-registration test checks “can
never settle,” not graph cycle detection, and the branch does not establish a
general cycle policy. I ran `TZ=UTC bun test test/wait-until.test.ts test/settle.test.ts`
from `packages/codemode` using installed dependencies: **58 pass, 0 fail**.
Inspect `wait-until.test.ts` at “includes registrations created by registered
jobs,” “registration closes before final boundary conversion,” “waitUntil
interruption,” and “named registrations” for the above cuts.

### Nearby precedents

- [`evented` at `c081be02`](file:///home/rektide/src/opencode-selfuse/.design/selfuse/coordination-event-trace0.glm53fx.md#waituntil-semantics-scope-and-limitations)
  is implemented for identity occasions on its preserved, undeployed line despite
  the planning heading in the inventory. Inspect `doc/evented/README.md`,
  `packages/core/src/session/identity/occasion.ts`,
  `packages/util/src/extendable/collection.ts` and
  `packages/core/test/session-selection.test.ts` via `jj file show -r evented`.
  Publish canonical facts → snapshot listeners for dispatch → collect
  provide/consider/act participation outside the transaction. Dynamic per-participant
  admission while open, shared one-second budget after readiness, reject late
  registrations and fence late writes; abort is cooperative and may leave
  arbitrary promises running. A plugin disposer controls registrations, not the
  canonical operation's lifetime. Not a cross-session dependency graph or a
  teardown guarantee; prompt and TUI occasions are not implemented on that line.
- [`term-v2`](file:///home/rektide/src/opencode-selfuse/.design/selfuse/coordination-event-trace0.glm53fx.md#waituntil-semantics-scope-and-limitations)
  is the distinct TUI precedent: collector `waitUntil` during synchronous
  dispatch, four-second shared window, freeze retained output before teardown.
  Its [November stack receipt](file:///home/rektide/ado/logs/2026-11-06/README.md)
  records the epilogue composition and tests. A bounded collection window is not
  proof that cancellation actually drained the collected work.
- [Flights](file:///home/rektide/src/rekon/praxis/flights/README.md) (`4ee5354e6ca6`
  last touching the guide at inspection) explicitly call an agent promise a
  **conceptual commitment**. A failed required slot holds its evidence gate;
  a human can authorize partial release; arrivals after release are addenda.
  That is a dependency-and-decision practice, not scheduler or cancel authority.
  [`aside.md` §§ Awaitable messages and Background ownership](file:///home/rektide/ado/aside.md)
  distinguish proposed awaitable message cursors from the implemented
  terminal-gated fork reader and host-owned delivery. Existing session idle wait
  returns void and does not prove successful work. Neither is generalized
  peer-promise rendezvous. I did not locate an additional executable feature
  that both records promises between independent agents and waits on those
  edges; failure propagation, cycle rejection and late admission for such a
  system remain unverified, not properties to infer from its name.
- The identically named [`handle-off` rendezvous](file:///home/rektide/src/handle-off/doc/rendezvous/implementation0.glm53max.md)
  (`a4dfb8f2`, `c1db60b8`, 22 unit checks in receipt) is Unix endpoint selection.
  First yielding source wins; address resolution neither connects nor executes
  anything. It is not the concurrency precedent.

## Separate five contracts in Effna

| Concern | Keep or borrow |
| --- | --- |
| Dependency recording | Optional tracing/diagnostics. An edge meaning “I need your exit” conveys no ownership and is not a scheduling change. No global wait graph for the file slice. |
| Admission and drain | Borrow reserve-before-start and explicit closing. Put obligations in the owner's private Scope/child registry; seal ordinary entry before starting close and drain everything admitted. Release may use its own scoped native waits under the mask; a holder of the old admission capability must not reopen the closing set. Don't import repeatable notification, after-waves or all-settled output. |
| Observation and unsubscribe | Await the existing driver completion independently. A cancelled Zena awaiter abandons its wait; the tests establish isolation, not physical removal of callback subscriptions. If we expose real callback observation later, require idempotent unsubscribe and stored-outcome replay for late observers. No owner interrupt from detaching. |
| Owner authority and delivery | An owned child must be recorded before executing its prefix. Owner interruption may seal and cancel an unmasked park; the one driver delivers at a safe cut, drains native teardown, and unwinds masked cleanup. A stale resume has no authority over a new ticket. |
| Terminal outcome | Publish only after drain and unwind; preserve the combined `Exit` and existing finalizer-election rules. A failed admission is a separate result, not another reason appended to the owning run. A native-cancelled host owner does not itself return the `Exit`; a surviving observer of the live fiber can read it. |

These rules follow [kernel-decision0](kernel-decision0.gpt62s.md), the
[Program owner/handoff contract](https://github.com/rektide/effna/blob/dfb278eaeec9f149835fa63c8170b07f8807f9f3/doc/program.md#own-the-run-or-just-observe-it),
[`runFutureExit`](../../packages/effna/src/internal/run-future.zena), and
[`kernel.zena`](../../packages/effna/src/internal/kernel.zena) (`Park.stop`,
`nativeMember`, `Run.requestInterrupt/deliverInterrupt/unwind`, `drive`, `Fiber`).
Current `Park` is a single owned register/drain pair, not an open set. The
existing callable [`scope.zena`](../../packages/effna/src/scope.zena) provides a
closer *local* admission precedent (`registerRelease`, `closeScope`,
register child before start) but its diagnostic channel is not the interpreted
`Exit`. Don't introduce an interpreter-wide barrier to fix one runner boundary.

### The startup parity cut

At pinned Effect `82904fe2d693f175e1cad7e0d755d6538ae8490a`,
[`runForkWith`](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L5778-L5802)
evaluates first using its scheduler's budget; terminal inline returns before
looking at the signal. If still live, an already-aborted signal requests interrupt
immediately; otherwise install the listener and remove it on exit. `onFiberStart`
comes after signal handling on the non-inline path. The initial slice may reach
park or a yield; this is not “always execute at least one user callback” under
every scheduler. Contrast Effna `runFutureExit`: ambient `checkCancellation()`
before `fork` means a pre-cancelled owner runs no prefix. After start, host
cancellation of the owner requests interruption and shield-drains the same fiber,
then propagates native cancellation.

Executed with Node `26.6.0` importing the confirmed pin from `conformance/.deps/effect`,
using `runFork` and `AbortSignal.abort()` in all three cases: `sync` executed and
returned `Success` without `onFiberStart`; `sync → callback parked` under `ensuring`
traced `prefix, registered, unregistered, release, start-hook` before an observed
`Failure[Interrupt]`; `sync → yieldNow → sync` traced `prefix` only and observed
`Failure[Interrupt]`. Separately, Effect's `fiberAwait` (lines 866–875) installs an
observer and returns the unlink action as cancellation cleanup; it never calls
the target's `interruptUnsafe`. `evaluate` drains owned children before publishing
(637–665); `forkUnsafe` attaches before evaluation/dispatch (5620–5640). Those are
the relevant precedents for ownership, independent of its AbortSignal order.

**Recommendation:** retain and document Effna's ambient no-start guarantee.
If a caller needs literal Effect external-signal parity, pin the three cuts above
as a separate explicitly external stop adapter contract; don't silently change
native ownership or translate the owner's native cancellation into success with
an `Exit`. Default observation and cancel-and-drain do not depend on which start
contract is chosen.

## Discriminating test for the next interpreted Scope slice

Use gates, not timeouts or sleeps. This is a **proposed** test, not evidence of
a completed Scope registry. Use the test-only live handle of the same run for a
surviving peer observation (do not start a second run). Hold body native teardown
at `bodyDrain`; reserve an owner cleanup before body start, then hold that release
at `releaseGate`. Instrument its entry and one descriptor-close counter.

1. Once body is parked, cancel only observer W's task. Assert W leaves by native
   cancel, peer P still pending, worker still parked, both teardown counters zero.
   Run the control with no owner interrupt: the same worker can complete normally.
2. Cancel owner O while parked (or interrupt the retained handoff in the kernel
   variant). Assert early body resume now returns `false`. Wait for the native
   cancellation handler's entered gate: until `bodyDrain` opens, neither release
   nor terminal observation may run. After opening it, admitted release enters
   once with `Interrupt`, masked. The owner future and P remain pending.
3. While release is held, attempt **fresh ordinary registration with a lazy
   thunk** against that closing scope. Assert an explicit closed/refused result,
   zero thunk starts, no extra cleanup and no mutation of terminal reasons. An
   old park callback must still return `false`, even while the cleanup's new park
   is live. Fresh *observation* while closing is allowed and remains pending.
4. Open `releaseGate`; close the resource once, then defect with a unique `close`
   object. Assert `body:drained → release:closed → outer:Interrupt,Die(close)`
   before both O's host-native `cancel` notification (not `return` or `throw`)
   and P's `Exit.Failure[Interrupt, Die(close)]`. Do not assert ordering between
   those notifications. A post-terminal observer sees the same ordered reasons
   and exact defect payload, not a re-execution. A post-terminal admission also
   refuses. Include close-before-registration and registration-before-close
   variants to test the ownership cut, not only registration after publication.

Evidence in hand: with Zena `0.0.2-preview.1`, the package's filtered suites
`run-future_test`, `kernel-async_test`, `effect-run_test`, and `exit_test` passed
(run each `zena test -f FILTER` from `packages/effna`). The
[owner test](../../packages/effna/test/run-future_test.zena) pins the order
`parked;interrupted;drained;releasing;released;cancelled;` and the zero-prefix
pre-cancel cut. The [kernel test](../../packages/effna/test/kernel-async_test.zena)
pins cancelled observer isolation, both unreleased gates, stale offers, and
`Interrupt, Die(close)` including a throw while constructing the finalizer.
Neither test proves fresh registry admission or child supervision. A negative
control for the proposed test should treat W's withdrawal as target cancellation,
publish before release, or start before reserving/refusing; each must fail on a
different assertion. No wall-clock grace period substitutes for a gated drain.

**What would change the decision:** if two real consumers need dynamically
admitted work beyond lexical ownership, prototype only a private admission/drain
helper first. A rendezvous substrate would have to preserve observer detach,
owner-only interrupt and real drain, stable combined outcome and exactly one
driver under the gated cuts, including a self/back-edge that cannot keep an owner
waiting on its own publication. It would also have to simplify those consumers
without reintroducing global phases into per-resource cleanup. Until then, an
unresolved user wait is not automatically a graph error, and an optional tracing
graph cannot substitute for ownership. A passing all-settled demo is not evidence
for replacing this kernel.
