---
type: Handoff
title: Dependency investigation brief for the Effect atlas
description: Disjoint review ownership and evidence format for a later dependency pass.
resource: /design/port/atlas/pass-two.md
status: ready
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e08bcc178ffedVnH9dAJj9hwEj", title: Stable child IDs and architectural boundaries }
  - { resource: /design/port/effect-atlas-handoff.md, title: Limits of the inventory pass }
---

# Investigate edges, by dependent

**Result:** [upstream underpinnings and prerequisite review](dependencies/README.md). The actual review used four Terra High sessions, each assigned only one epic at a time. The table below is the original suggested partition.

Use the [atlas](README.md) and `bd children <epic-id>`. Assign each proposed **dependent** to exactly one reviewer by its owning epic. Reviewers can inspect prerequisites anywhere. These groups allocate research, not build waves:

| Reviewer scope (all epic IDs have prefix `effna-`) | Boundary to challenge |
|---|---|
| `values`, `collections`, `program`, `outcome` | Which public type relationships need target-language support, and which only mirror TypeScript inference? |
| `fiber`, `scope`, `coord`, `stm` | Can native tasks reproduce a saved continuation, masked handoff and acknowledged cleanup? What is the minimum transaction wake/validation mechanism? |
| `services`, `time`, `observe` | Does a simple builder really need concurrent sharing? Which guarantees need a virtual clock rather than an injectable source of instants? |
| `flow`, `schema`, `wire` | Which representations can stay private? Can a consumer stop partway through a batch without losing leftovers, failures or finalization? |
| `host`, `crypto`, `http`, `api`, `cli` | Distinguish host binding from transport-independent logic. Which concrete services need a platform decision? |
| `sql`, `persistence`, `rpc`, `graphql`, `cluster`, `workflow`, `eventlog` | Separate in-memory operation from durability, restart, correlation and remote ownership. Do not turn an example backend into a mandatory prerequisite. |
| `reactive`, `ai`, `chat` | Separate registry or session behavior from framework, provider and vendor adapters explicitly excluded in the ledger. |

Return candidate rows **dependent child ID → prerequisite child ID**, a concrete behavior that fails without the prerequisite, a pinned source or test, and **hard** or **convenient**. Flag alternatives such as a host intrinsic, narrower interface or test double. Leave unresolved target choices as questions. The lead reconciles cross-stratum proposals, challenges cycles and transitive/redundant edges, then writes the accepted dependency graph and derives buildable waves. Parent-child membership alone supplies no such evidence.
