---
type: ArchitectureInventory
title: "Optimistic multi-object transactions"
description: "Effect transaction operations journal reads and tentative writes; commit validates them and retry waits for relevant changes. Tx collections and coordination objects must participate in that same atomic unit."
resource: /design/port/atlas/strata/stm.md
status: draft
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e08bcc178ffedVnH9dAJj9hwEj", title: Pinned source audit and Beads decomposition }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md", title: Upstream guide at the audited revision }
---

# Optimistic multi-object transactions

`effna-stm` · [Atlas](../README.md)

Effect transaction operations journal reads and tentative writes; commit validates them and retry waits for relevant changes. Tx collections and coordination objects must participate in that same atomic unit.

**Open Zena question:** Can the target park and unregister a retrying transaction without a lost wakeup?

## effna-stm-journal

**Validate reads and commit grouped writes atomically.**

4.1.4 operation boundary: [TxRef](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxRef.ts#L143), [Effect](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts#L16347).

Upstream witness: [Effect.test.ts — should rerun when a read ref changed while the transaction was suspended](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Effect.test.ts#L4781).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Force two transfers to overlap after reading accounts. Require the total to remain constant and a failing transaction to publish neither write.

## effna-stm-retry

**Suspend transactions on read dependencies and retry after change.**

4.1.4 operation boundary: [TxRef](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxRef.ts), [TxDeferred](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxDeferred.ts).

Upstream witness: [TxDeferred.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/TxDeferred.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Park on an incomplete TxDeferred while tentatively updating another ref. Before completion no write is visible; after wake there is exactly one committed update.

## effna-stm-containers

**Apply container operations inside a rollbackable transaction.**

4.1.4 operation boundary: [TxChunk](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxChunk.ts), [TxHashMap](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxHashMap.ts), [TxHashSet](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxHashSet.ts), [TxPriorityQueue](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxPriorityQueue.ts).

Upstream witness: [TxPriorityQueue.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/TxPriorityQueue.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Remove the least-priority element and update a map then abort; both the element and the original map must be available on the next commit.

## effna-stm-channels

**Make enqueue, publication and observation atomic with sibling writes.**

4.1.4 operation boundary: [TxQueue](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxQueue.ts), [TxPubSub](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxPubSub.ts), [TxSubscriptionRef](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxSubscriptionRef.ts).

Upstream witness: [TxPubSub.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/TxPubSub.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Publish and set a transactional subscription in an aborted transaction; no subscriber gets a phantom change. A successful bounded offer that retries must not duplicate its element.

## effna-stm-locks

**Acquire permits and reentrant read/write locks transactionally.**

4.1.4 operation boundary: [TxSemaphore](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxSemaphore.ts), [TxReentrantLock](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxReentrantLock.ts).

Upstream witness: [TxReentrantLock.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/TxReentrantLock.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Take the write lock twice on the same fiber; a competing writer cannot enter after only one release. Interrupted waiters must leave counts unchanged.

## effna-stm-tx-queue

**Retry bounded offers without consuming a one-shot input twice.**

4.1.4 operation boundary: [TxQueue](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/TxQueue.ts).

Upstream witness: [TxQueue.test.ts — offerAll preserves a one-shot iterable across retries and runs](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/TxQueue.test.ts#L253).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Offer a one-shot iterable to a bounded queue inside a transaction, force a retry, then release capacity. Each input appears once and in order; an aborted attempt publishes nothing.
