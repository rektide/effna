---
type: ArchitectureInventory
title: "Persistent records and admission policies"
description: "Backends provide storage, time-to-live and atomic coordination. Persisted caches, queues, rate limiting and breakers define when reads, admission and recovery occur; they do not own SQL dialects."
resource: /design/port/atlas/strata/persistence.md
status: draft
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e08bcc178ffedVnH9dAJj9hwEj", title: Pinned source audit and Beads decomposition }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md", title: Upstream guide at the audited revision }
---

# Persistent records and admission policies

`effna-persistence` · [Atlas](../README.md)

Backends provide storage, time-to-live and atomic coordination. Persisted caches, queues, rate limiting and breakers define when reads, admission and recovery occur; they do not own SQL dialects.

**Open Zena question:** What persistence and atomicity guarantees are available across processes on each target?

## effna-persistence-kv

**Address durable entries and preserve namespace, encoding and expiry.**

4.1.4 operation boundary: [persistence/KeyValueStore](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/KeyValueStore.ts), [persistence/Persistence](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/Persistence.ts), [persistence/Redis](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/Redis.ts), [persistence/Persistable](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/Persistable.ts), [persistence/UserDirectories](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/UserDirectories.ts), [PrimaryKey](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/PrimaryKey.ts).

Upstream witness: [persistence/BackingPersistence.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/persistence/BackingPersistence.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Store two equal keys under distinct prefixes; remove one and check the other. Read an expired persisted entry and distinguish miss from decode failure.

## effna-persistence-cache

**Reuse successful lookups across in-memory cache lifetimes.**

4.1.4 operation boundary: [persistence/PersistedCache](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/PersistedCache.ts).

Upstream witness: [persistence/PersistedCache.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/persistence/PersistedCache.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Construct two caches over the same store, expire only the in-memory entry and verify the backend lookup is not repeated until persistent expiry.

## effna-persistence-queue

**Offer and process durable work with completion acknowledgement.**

4.1.4 operation boundary: [persistence/PersistedQueue](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/PersistedQueue.ts).

Upstream witness: [persistence/PersistedQueue.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/persistence/PersistedQueue.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Fail a dequeue handler, then reopen against the same backing store: work can be retried, whereas an acknowledged item must not be handled a second time.

## effna-persistence-limit

**Admit or delay work against a keyed rate budget.**

4.1.4 operation boundary: [persistence/RateLimiter](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/RateLimiter.ts).

Upstream witness: [persistence/RateLimiter.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/persistence/RateLimiter.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Exhaust one key's allowance and request another key; only the former is limited. Advance time and observe recovery without resetting every key.

## effna-persistence-breaker

**Trip, probe and recover a failing service.**

4.1.4 operation boundary: [persistence/CircuitBreaker](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/persistence/CircuitBreaker.ts).

Upstream witness: [persistence/CircuitBreaker.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/persistence/CircuitBreaker.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Trip at the configured failure limit, verify the next call does not reach the service, then permit a half-open probe after the timeout.
