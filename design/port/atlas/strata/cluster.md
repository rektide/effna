---
type: ArchitectureInventory
title: "Addressed entities and shard ownership"
description: "Sharding maps entity addresses to runners. Mailboxes and storage carry correlated requests, replies and retention across ownership changes. Runners own placement and health; user handlers own entity business state."
resource: /design/port/atlas/strata/cluster.md
status: draft
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e08bcc178ffedVnH9dAJj9hwEj", title: Pinned source audit and Beads decomposition }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md", title: Upstream guide at the audited revision }
---

# Addressed entities and shard ownership

`effna-cluster` · [Atlas](../README.md)

Sharding maps entity addresses to runners. Mailboxes and storage carry correlated requests, replies and retention across ownership changes. Runners own placement and health; user handlers own entity business state.

**Open Zena question:** Which storage and liveness guarantees prevent conflicting owners during a handover?

## effna-cluster-entity

**Address entity handlers by type and identity, locally and through proxies.**

4.1.4 operation boundary: [cluster/Entity](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/Entity.ts), [cluster/EntityType](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/EntityType.ts), [cluster/EntityId](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/EntityId.ts), [cluster/EntityAddress](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/EntityAddress.ts), [cluster/EntityResource](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/EntityResource.ts), [cluster/EntityProxy](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/EntityProxy.ts), [cluster/EntityProxyServer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/EntityProxyServer.ts), [cluster/ClusterSchema](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/ClusterSchema.ts), [cluster/TestRunner](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/TestRunner.ts).

Upstream witness: [Defining cluster entities](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md#L434) · [worked example](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/ai-docs/src/80_cluster/10_entities.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Increment entity A twice and B once using a test runner; reads return 2 and 1. A proxy round trip must preserve the entity id and typed error.

## effna-cluster-shards

**Register runners and acquire, renew and release shard ownership.**

4.1.4 operation boundary: [cluster/Sharding](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/Sharding.ts), [cluster/ShardingConfig](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/ShardingConfig.ts), [cluster/ShardId](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/ShardId.ts), [cluster/ShardingRegistrationEvent](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/ShardingRegistrationEvent.ts), [cluster/Runners](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/Runners.ts), [cluster/Runner](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/Runner.ts), [cluster/RunnerAddress](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/RunnerAddress.ts), [cluster/RunnerHealth](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/RunnerHealth.ts), [cluster/RunnerStorage](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/RunnerStorage.ts), [cluster/SqlRunnerStorage](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/SqlRunnerStorage.ts), [cluster/MachineId](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/MachineId.ts), [cluster/ClusterMetrics](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/ClusterMetrics.ts), [cluster/ClusterError](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/ClusterError.ts).

Upstream witness: [cluster/Sharding.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/cluster/Sharding.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Bring a second runner online, move a shard and route the same entity address again; inspect registration events and ensure the old runner stops claiming its shard.

## effna-cluster-messages

**Persist, correlate and retire requests and replies.**

4.1.4 operation boundary: [cluster/Envelope](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/Envelope.ts), [cluster/Message](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/Message.ts), [cluster/Reply](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/Reply.ts), [cluster/MessageStorage](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/MessageStorage.ts), [cluster/SqlMessageStorage](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/SqlMessageStorage.ts), [cluster/MessageRetention](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/MessageRetention.ts), [cluster/DeliverAt](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/DeliverAt.ts), [cluster/Snowflake](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/Snowflake.ts).

Upstream witness: [cluster/MessageStorage.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/cluster/MessageStorage.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Persist a reply, recover pending work after restart and distinguish already processed requests from undelivered ones. A future deliverAt must not be treated as ready.

## effna-cluster-runner

**Connect runner endpoints and advertise routable peers.**

4.1.4 operation boundary: [cluster/RunnerServer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/RunnerServer.ts), [cluster/HttpRunner](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/HttpRunner.ts), [cluster/SocketRunner](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/SocketRunner.ts), [cluster/SingleRunner](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/SingleRunner.ts), [cluster/K8sHttpClient](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/K8sHttpClient.ts), [cluster/K8sTypes](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/K8sTypes.ts).

Upstream witness: [cluster/RunnerServer.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/cluster/RunnerServer.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Route a message to another runner's server with its reply address preserved; signal runner unavailability rather than completing an unacknowledged call successfully.

## effna-cluster-singleton

**Run recurring and singleton jobs under shard ownership.**

4.1.4 operation boundary: [cluster/Singleton](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/Singleton.ts), [cluster/SingletonAddress](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/SingletonAddress.ts), [cluster/ClusterCron](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/cluster/ClusterCron.ts).

Upstream witness: [cluster/ClusterCron.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/cluster/ClusterCron.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Transfer the singleton's shard between runners; the old job is interrupted and the new owner can run it without both continuing the same periodic job.
