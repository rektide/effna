---
type: Handoff
title: Map Effect into strata, epics and port tickets
description: Commission for a fresh session to build the source-grounded work inventory before dependency analysis.
resource: /design/port/effect-atlas-handoff.md
status: ready
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-19 }
sources:
  - { resource: "opencode://ses_e0d605ce5ffejkrk9Bh5BN4qZ0", title: User redirects planning from application milestones to a comprehensive two-pass Effect decomposition }
  - { resource: "opencode://ses_e08bcc178ffedVnH9dAJj9hwEj", title: Linked the delivered pass-one atlas and dependency investigation brief }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md", title: Verified upstream agent guide and its topical headings at the current Effna pin }
  - { resource: /design/port/luffect0.gpt61t.md, title: Historical Luffect foundation sequence and evidence of upstream drift }
---

# Fresh-session prompt: What is Effect, and what would it take to reimplement it?

**Pass-one result:** [Effect 4.1.4 architecture and Beads tree](atlas/README.md), [coverage ledger](atlas/coverage.md), and [pass-two investigation brief](atlas/pass-two.md). The commission below records the scope against which to review them.

Work in `~/src/effna`. Your mission is to produce a source-grounded architectural outline of **Effect itself**, expressed as real epics and tickets for a Zena reimplementation. A reader should be able to walk the epic tree to learn what Effect is, drill into a ticket to see what must be built, and find the upstream evidence that explains why. The project needs this map before it can responsibly choose a build order. You own **pass one: identify the work**. Pass two will use subagents to determine dependencies between those tickets.

## 1. Start with Effect's `llms.txt`

Locate and read the upstream LLM documentation index before drafting epics. Record its exact path or URL, version and retrieval date. At the checked Effna baseline (`Effect-TS/effect` 4.1.4, `82904fe2d693f175e1cad7e0d755d6538ae8490a`), the checked-in guide is named **`~/archive/Effect-TS/effect/LLMS.md`**; `https://effect.website/llms.txt` returned 404 when this handoff was written. Check for the literal `llms.txt` in the current official sources. If unavailable, record that fact, use the pinned `LLMS.md` and follow its linked `ai-docs/` material. Never claim to have read a file you didn't find. If docs and source describe different releases, reconcile the difference explicitly.

Use the index as a **coverage seed**: enumerate its sections, follow their references, then check the pinned monorepo's package manifests, public entry points, source, internals and tests for what the guide omits. Read `~/src/luffect`'s original porting plan and its later completion records for examples of architectural decomposition. Current `Effect-TS/effect` decides what exists. Look at `effna` only after deriving the upstream outline; its existing exports, dispatch demos and ROADMAP are evidence about port status, not the scope of this inquiry.

## 2. Find the strata and populate the tracker

Derive strata from what the upstream system actually does. For each, explain its purpose, vocabulary, invariants and boundary with adjacent strata. For example, distinguish a description of a computation (`Effect`) from its execution (runtime/fiber), a reason for failure (`Cause`) from a completed outcome (`Exit`), a service requirement (`Context`) from a recipe to build services (`Layer`), and ownership of finalizers (`Scope`) from their use by consumers. Show how those distinctions affect what must be implemented. These are examples, not a prescribed hierarchy.

Cross-check breadth: foundational data types and protocols; effect construction, composition and interpretation; failure, defects and interruption; runtime scheduling, fiber state, synchronization and ownership; services, layers and managed execution; clocks and schedules; collections, state and transactions; Channel/Stream/Sink and backpressure; Schema, parsing and serialization; configuration, diagnostics, tracing and testing; host services and higher-level packages such as HTTP, SQL, RPC or cluster **where present at the pin**. Give core, unstable modules, platform adapters, ecosystem packages and development-only tooling explicit dispositions. Something can be outside the intended Zena implementation and still belong on the map of Effect. Check names against source rather than carrying over v3 or effect-smol terminology.

Use this repository's **Beads tracker**. Inspect its prefix and existing epics/tickets first; preserve IDs and history, reuse or cross-reference overlapping work. Create durable human-readable epic and child IDs, with explicit parent-child links. An epic owns a coherent subsystem; a ticket owns a behavior a porter can implement and verify. Split tickets when independently meaningful contracts can succeed or fail separately. Group overloads, aliases and convenience forms that implement the same contract. Neither one ticket called “port Streams” nor one ticket per exported overload describes the work.

Each ticket must state: **(1)** the capability in plain language; **(2)** specific upstream modules/operation families and the semantic boundary included; **(3)** a pinned source and an upstream test, type assertion, or documented invariant; **(4)** an observable acceptance case, including a failure or boundary case when relevant; **(5)** current Effna disposition: evidenced, partial/adapted, absent, explicitly out of implementation scope, or unknown. A matching function name is not evidence of parity. Link an Effna test or source for positive claims. Record Zena-specific design questions on the ticket without deciding them prematurely.

**Example of ticket granularity:** under resource lifetimes, separate *register and run finalizers on scope exit* from *pair successful acquisition with release across interruption*. For the latter, interrupt after acquisition succeeds but before the caller observes the handle; prove release runs once, and prove failed acquisition registers no release. Attribute that contract to the pinned upstream source/test, and record exactly which cuts Effna already exercises. Apply this level of care to the strata Effna has never touched, too.

## 3. Prove coverage and stop at the handoff boundary

Deliver a browsable atlas under `design/port/atlas/` with a short entry point, the epic/child IDs, and a coverage ledger. Crosswalk **every LLM-index section, upstream workspace package, and public module/entry-point family** to ticket IDs or a named, justified exclusion. Expand wildcard exports into the actual modules they expose. For large modules, account for their distinct operation families. For the execution kernel, follow the public surface into internals so implementation work such as continuations, interruption masking or finalizer draining isn't lost behind one API name. A directory listing alone is not an architecture.

Verify coverage in both directions: source entries with no disposition; tickets without evidence; duplicates; children with no epic; claims of existing parity with no test. Include the inventory method and counts so another session can reproduce the audit. List genuinely unresolved items explicitly. Commit the atlas, validate its links/frontmatter, and verify the ticket tree from the tracker. Report actual epic and ticket IDs, the coverage result and the most important open boundary questions.

**Pass one ends there.** Parent-child means *belongs to*, not *must be built after*. Do not add `blocks` edges, assign implementation waves, start subagents for dependency analysis, implement runtime code, or pick a demonstration application in this pass. Leave a pass-two brief: give subagents stable ticket IDs and disjoint strata to investigate; ask them to propose **dependent → prerequisite** edges with a concrete reason and source, distinguishing hard requirements from convenient build order. A lead must reconcile cross-stratum edges, challenge cycles and redundant edges, and only then write the dependency graph and derive buildable waves. The two passes answer different questions: **What is all the work? Then: what must precede what?**
