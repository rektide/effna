---
type: ArchitectureAtlas
title: Effect 4.1.4 port atlas
description: Entry point to the upstream architecture, Beads behavior contracts and coverage audit.
resource: /design/port/atlas/README.md
status: draft
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e08bcc178ffedVnH9dAJj9hwEj", title: Upstream-first inventory and tracker audit }
  - { resource: /design/port/effect-atlas-handoff.md, title: Pass-one commission }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md", title: Pinned documentation guide }
---

# What would it take to reimplement Effect?

**29 epics and 196 behavior tickets.** To follow a user operation to its owner, use the [guide crosswalk](guide.md). To look up an import or see why a package is excluded, use the [coverage ledger](coverage.md). For the interpreter, start with [a single fiber's path from construction to exit](audit.md#one-run-through-the-kernel).

Each link below opens an epic and its children. The Beads epic ID is `effna-` plus the link label; each child heading is its complete Beads ID. For example, `bd children effna-scope` lists the lifetime contracts and `bd show effna-scope-acquire` opens the acquisition race case.

**For implementation:** read the [pinned call paths and port boundaries for each ticket](dependencies/internals.md). The [reviewed prerequisite graph](dependencies/waves.md) links directly to those notes. [Review method and findings](dependencies/README.md) explains how to interpret a ticket with no whole-ticket blocker.

| Architectural stratum | What belongs together | Epics |
|---|---|---|
| Values | Compare and transform data; retain old collection versions where promised. | [values](strata/values.md), [collections](strata/collections.md) |
| Computation | Describe repeatable work, represent its outcome, and interpret it one fiber at a time. | [program](strata/program.md), [outcome](strata/outcome.md), [fiber](strata/fiber.md) |
| Lifetimes and environment | Own releases, share constructed services, and give callers a managed execution boundary. | [scope](strata/scope.md), [services](strata/services.md) |
| Coordination | Measure time, decide when to retry, exchange values, and commit changes atomically across multiple objects. | [time](strata/time.md), [coord](strata/coord.md), [stm](strata/stm.md) |
| Data in motion | Preserve demand and leftovers, validate values in both directions, and frame transport data. | [flow](strata/flow.md), [schema](strata/schema.md), [wire](strata/wire.md) |
| Runtime surroundings | Supply configuration and diagnostics, test services, host handles and audited cryptographic providers. | [observe](strata/observe.md), [host](strata/host.md), [crypto](strata/crypto.md) |
| Application interfaces | Interpret messages, route commands, validate endpoints and correlate calls across a boundary. | [http](strata/http.md), [api](strata/api.md), [rpc](strata/rpc.md), [graphql](strata/graphql.md), [cli](strata/cli.md) |
| Storage and distribution | Hold sessions, preserve records, place entities, replay workflows, and synchronize replicas. | [sql](strata/sql.md), [persistence](strata/persistence.md), [cluster](strata/cluster.md), [workflow](strata/workflow.md), [eventlog](strata/eventlog.md) |
| Interactive applications | Track dependent state, call models and tools, and deliver thread-aware messages. | [reactive](strata/reactive.md), [ai](strata/ai.md), [chat](strata/chat.md) |

[Evidence, exclusions and reproduction](audit.md) · [Large-module operations](operations.md) · [Pass-two brief](pass-two.md)
