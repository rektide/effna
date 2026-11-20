---
type: ArchitectureInventory
title: "Durable workflow execution"
description: "A workflow has a stable execution identity, replayable activities and durable waiting states. The engine persists progress; RPC proxies and cluster engines expose it to other processes. A sleep here outlives the original fiber."
resource: /design/port/atlas/strata/workflow.md
status: draft
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e08bcc178ffedVnH9dAJj9hwEj", title: Pinned source audit and Beads decomposition }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md", title: Upstream guide at the audited revision }
---

# Durable workflow execution

`effna-workflow` · [Atlas](../README.md)

A workflow has a stable execution identity, replayable activities and durable waiting states. The engine persists progress; RPC proxies and cluster engines expose it to other processes. A sleep here outlives the original fiber.

**Open Zena question:** Which state is replayed, persisted or explicitly recomputed after an engine restart?

## effna-workflow-replay

**Resume a workflow with recorded activity outcomes.**

4.1.4 operation boundary: [workflow/Workflow](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workflow/Workflow.ts), [workflow/Activity](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workflow/Activity.ts), [workflow/WorkflowEngine](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workflow/WorkflowEngine.ts), [workflow/WorkflowProxy](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workflow/WorkflowProxy.ts), [workflow/WorkflowProxyServer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workflow/WorkflowProxyServer.ts), [cluster/ClusterWorkflowEngine](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/ClusterWorkflowEngine.ts).

Upstream witness: [workflow/WorkflowEngine.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/workflow/WorkflowEngine.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Interrupt after activity A succeeds but before B finishes, then resume the same execution id. Reuse A's stored outcome instead of redoing its external side effect.

## effna-workflow-wait

**Persist sleeps and externally resolvable waits.**

4.1.4 operation boundary: [workflow/DurableClock](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workflow/DurableClock.ts), [workflow/DurableDeferred](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workflow/DurableDeferred.ts).

Upstream witness: [workflow/Workflow.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/workflow/Workflow.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Suspend on a named deferred, release the original execution fiber, signal the same execution id and resume at the wait with its supplied value.

## effna-workflow-jobs

**Delegate workflow jobs to persisted workers.**

4.1.4 operation boundary: [workflow/DurableQueue](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workflow/DurableQueue.ts).

Upstream witness: [workflow/DurableQueue.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/workflow/DurableQueue.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Enqueue work for an execution, complete it through another worker and route the result to that execution's waiter, not a concurrent one.
