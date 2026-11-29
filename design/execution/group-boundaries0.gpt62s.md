---
type: ArchitectureResearch
title: What a group owns, and what a join proves
description: The retained CODEMAX review recipe clarifies which admission cuts transfer to Effna and which belong to observation or release policy.
resource: /design/execution/group-boundaries0.gpt62s.md
status: proposed
generated: { by: "model:openai/gpt-6.2-sol#high", at: 2026-11-24 }
sources:
  - { resource: "opencode://ses_df514a369ffd6uo70hEkDl0JQ5", title: Compared callable ownership and interpreted observation with the CODEMAX review recipe and Openintent; ran the two focused CODEMAX suites }
  - { resource: /design/execution/rendezvous0.gpt62sm.md, title: Earlier Code Mode and junction research; reserve-before-start and single-driver ownership }
  - { resource: /packages/effna/src/scope.zena, title: Callable acquisition reservation and scoped worker lifetime }
  - { resource: /packages/effna/src/layer.zena, title: Application submission and service graph shutdown }
  - { resource: /packages/effna/src/internal/kernel.zena, title: Interpreted continuation and completion observation }
  - { resource: "file:///home/rektide/src/opencode-codemax/packages/codemax/doc/participation.md", title: Implemented portable context and group contracts }
  - { resource: "file:///home/rektide/src/rekon/agents/review/README.md", title: Manual terminal-result bridge for independent reviews and the separate release practice }
  - { resource: "file:///home/rektide/src/openintent/README.md", title: Design-only prompt occurrence and retrospective release gate }
---

# What a group owns, and what a join proves

[Rendezvous](rendezvous0.gpt62sm.md) found a useful reserve-before-start rule in
Code Mode and made the case for keeping Effna's single-driver kernel. The missing
precedent is **CODEMAX's explicit retained review group**: it can join named
results across evaluations, even though it does not own the reviewers producing
them. That distinction is more useful to event architecture than a shared
`Group` type. This companion is research, not a runtime decision or an API proposal.

## Four boundaries, four different obligations

| Boundary | What it admits or waits for | What its completion establishes |
| --- | --- | --- |
| **Effna callable Scope and Application · implemented** | `scoped` owns its resource lifetime. `acquireRelease` claims the single acquisition slot before acquiring, and an acquisition already admitted can register its release while close waits. `forkIn` records the stop-and-join obligation before user work can start; on a closed scope its cancelled child reaches no user code. `Application.submit` checks the stop/host state before `forkIn`; cancelling the submission's wait does not stop the worker. | `scoped` first lets the body finish using resources, then shield-drains releases in reverse order. Application shutdown closes request admission, signals every admitted peer before joining any, then releases the shared graph. A refused request is `AdmissionClosed`, not an interrupted worker. Worker defects stay on worker handles; callable cleanup faults have their own diagnostics. |
| **Effna interpreted Program · implemented for one run** | The driver owns a continuation and at most one current native park; it is not a membership registry. `runFutureExit` owns the run, whereas `Fiber.awaitExit` just waits on driver completion. The live handoff also has an explicit interrupt operation; that authority is not exercised by waiting. | A live observer reads the program's combined `Exit` after owned teardown and unwind. A cancelled owning task drains the same run and leaves by native cancellation. Cancelling only an observer abandons that wait. This does not establish interpreted scope admission, child supervision or a general subscription API. |
| **CODEMAX explicit group · implemented** | The context owns a separately addressable group and any group-local host capability. `waitUntil` admits a thunk or a Promise; reserving before a thunk starts is meaningful, but admitting an already-running Promise does not claim its producer. `close` cuts off initial entry; admitted callbacks can still contribute within their scoped admission. Explicit groups outlive the evaluation that created them, unlike its implicit group. | Current work settles, then registered after-work and its contributions settle, then managed completion includes host cleanup. Observers can leave and late observers can read the retained completion. Cooperative group cancellation is not forced cancellation of a Promise producer; an unresolved slot can hold drain open. |
| **Openintent · design only** | A prompt occurrence is a potential undertaking, not a task handle. A proposed gate can add conditions after issue or even after completion, but only before the particular downstream release it protects. | Evidence can be ready while release is still blocked. Revision and release would have to serialize at the selected consumer/host boundary. Observing events cannot enforce such a hold; nothing in the README is a shipped capture service or continuation gate. |

Effna witnesses: [`scope.zena`](../../packages/effna/src/scope.zena),
[`layer.zena`](../../packages/effna/src/layer.zena),
[fork tests](../../packages/effna/test/fork_test.zena),
[Application peer shutdown](../../packages/effna/test/application_test.zena), and
[Program ownership](https://github.com/rektide/effna/blob/dfb278eaeec9f149835fa63c8170b07f8807f9f3/doc/program.md#own-the-run-or-just-observe-it). The
callable release-list insertion is private; it is **not** itself an open/closed
admission check. The acquisition reservation is what makes its late completion
legitimate. Reject a fresh entrant, not an already-owed release.

## The review precedent: owning a join without owning its producers

The [Rekon recipe](file:///home/rektide/src/rekon/agents/review/README.md#codemax-a-retained-review-join)
uses the direct harness for actual reviewers (`codemode: false`, not a nested
CODEMAX tool). A native evaluation creates one resolver slot per designated
reviewer in an **explicit** group, closes initial admission without awaiting it,
and returns context/group coordinates. Later evaluations in that same context
transfer **terminal harness results**, not spawn receipts, into the retained
slots. After-work summarizes the cohort; an external observation waits for that
callback, its admitted work and group cleanup. This is a manually fed join, not
a verified automatic spawn/join bridge. The group may own finite CODEMAX host
handles, but cancelling it cannot cancel the separately launched harness jobs
or settle the manual resolver slots for them.

`settled` here is all-settled, not all-success. A fulfilled value can carry a
blocked disposition; a rejected contribution or failed callback, acquisition or
cleanup is separately visible. The parent still checks the entire cohort and
follows the [evidence gate](file:///home/rektide/src/rekon/assess/gates/README.md)
for retry, replacement or authorized waiver before one consolidated follow-up.
Optional delivery to an explicit destination does
not prove the recipient has read or acted. Openintent would go further by
enforcing a *chosen release boundary* against a version of its conditions;
neither CODEMAX's after-work nor an Effna finalizer is that authority.

**Evidence:** at CODEMAX `59772fb9`, Bun `1.4.4`,
`bun test test/participation.test.ts test/group.test.ts` in `packages/codemax`
gave **33 pass, 0 fail**. The [owner integration tests](file:///home/rektide/src/opencode-codemax/packages/codemax/test/participation.test.ts)
cover independent explicit groups, departing and late observers, and late-acquired
handle cleanup; the [primitive tests](file:///home/rektide/src/opencode-codemax/packages/codemax/test/group.test.ts)
hold an after callback and its contributions separately. The recipe cites a
portable two-slot scratch check. None of this rerun proves a live installation or
an automatic bridge to actual reviewer subprocesses.

## Future ownership/admission sketch — explanatory only

Solid lines are control or responsibility; dashed lines carry observations or
evidence only. The two lanes separate native execution from a consumer's decision;
they are not proposed components or a new event transport.

```mermaid
flowchart LR
  subgraph Execution["Effna · boundaries a future owned set must preserve"]
    runOwner["Resource / run owner"] -->|"reserve before start; seal fresh entry"| ownedWork["Owned obligations"]
    runOwner -->|"request stop where applicable"| ownedWork
    ownedWork -->|"actual drain and unwind"| runOutcome["Owner's terminal outcome"]
    runOutcome -.->|"read; leaving is local"| runObserver["Observer"]
  end
  subgraph Decision["External producers and downstream permission"]
    harnessOwner["Reviewer harness"] -->|"starts / supervises"| reviewers["Independent reviewers"]
    reviewers -.->|"manual terminal-result transfer"| reviewSlots["CODEMAX retained cohort slots"]
    reviewSlots -.->|"completion is evidence"| releaseOwner["Parent / authorized decision maker"]
    releaseOwner -->|"decides release"| downstream["Consolidated follow-up"]
  end
```

For future event work, ask which event is a **request** requiring a check, which
is a **fact** to observe, and which owner can authorize the **next action**. It is
useful to name the admission cutoff, drain, terminal publication and decision
separately. It is not useful to make `scope.zena`'s LIFO releases, `layer.zena`'s
worker broadcast, or `kernel.zena`'s park/driver share CODEMAX's two-phase
coordinator. Likewise a set of live fibers may drop finished members and stay
open through `clear`; that is neither a retained review ledger nor an operation
for observing a supplied list of existing handles.

## A test and a trigger, not an extraction now

**Proposed witness: a member asks to stop its own boundary.** After a separately
approved member-side shutdown contract exists, stage A and B on gates. A initiates
shutdown from inside its owned work; B's cleanup waits for a marker that A can
only emit once initiation returns. Outside the group, observe full shutdown.
After the request has taken effect, try fresh submission C: it must be refused
with zero user-prefix starts. Let A emit the marker and finish (from its unwind
if interrupted), but hold B's cleanup. The outside wait must still be pending
and the shared resource live.
Open B's gate: the resource releases exactly once and the outside wait returns.
For an interpreted supervisor without a shared service, use the enclosing
finalizer as the release sentinel. Awaiting full drain from A would self-join;
pretending shutdown is complete once A can proceed would skip B. This extends the
existing external Application peer test without selecting how member-initiated
shutdown is exposed or how a joining caller is identified.

**Trigger:** revisit a private admission/drain helper only when a separately
authorized interpreted child supervisor has a real caller and both it and the
callable Application need the same seal-before-start and member-initiation cuts,
as witnessed above. First settle who can initiate close and what its return
acknowledges; run the native and interpreted witnesses independently. Extract
only if their ownership bookkeeping can be shared without making either adapt
its outcome, release ordering, or scheduling to the other. CODEMAX and Openintent
are comparison evidence, not second Effna consumers.

Beads (local export; use `bd show` with the ID for live state):
[`effna-scope-drain-close-shield`](../../.beads/issues.jsonl#L77) tracks close authority;
[`effna-services-managed-reentrant-disposal`](../../.beads/issues.jsonl#L83) and
[`effna-scope-nested-parallel-self-close`](../../.beads/issues.jsonl#L76) track distinct self-join cuts;
[`effna-fiber-supervise`](../../.beads/issues.jsonl#L277) and
[`effna-fiber-supervise-scope-attachment`](../../.beads/issues.jsonl#L62) distinguish fork-time ownership from attaching existing work;
[`effna-fiber-observe-multi-fiber-waits`](../../.beads/issues.jsonl#L58) and
[`effna-fiber-registry-group-membership`](../../.beads/issues.jsonl#L66) keep observation separate from live membership.
