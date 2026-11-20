---
type: ArchitectureInventory
title: "Typed event journal and replica synchronization"
description: "EventLog applies typed handlers to journaled events. Remote replication tracks progress per peer; row merging and authenticated replication must tolerate replay. Transport alone cannot establish convergence."
resource: /design/port/atlas/strata/eventlog.md
status: draft
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e08bcc178ffedVnH9dAJj9hwEj", title: Pinned source audit and Beads decomposition }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md", title: Upstream guide at the audited revision }
---

# Typed event journal and replica synchronization

`effna-eventlog` · [Atlas](../README.md)

EventLog applies typed handlers to journaled events. Remote replication tracks progress per peer; row merging and authenticated replication must tolerate replay. Transport alone cannot establish convergence.

**Open Zena question:** What stable event identity and checkpoint store can a Zena replica share across restarts?

## effna-eventlog-journal

**Commit typed events and resolve replica row updates.**

4.1.4 operation boundary: [eventlog/Event](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/Event.ts), [eventlog/EventGroup](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/EventGroup.ts), [eventlog/EventJournal](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/EventJournal.ts), [eventlog/EventLog](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/EventLog.ts), [eventlog/SqlEventJournal](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/SqlEventJournal.ts), [eventlog/EventRow](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/EventRow.ts).

Upstream witness: [eventlog/EventRow.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/eventlog/EventRow.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Replay overlapping journal entries from two replicas; maintain distinct event identities and converge row state under the same conflict rule despite opposite arrival order.

## effna-eventlog-replicate

**Resume event exchange from per-replica checkpoints.**

4.1.4 operation boundary: [eventlog/EventLogRemote](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/EventLogRemote.ts), [eventlog/EventLogMessage](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/EventLogMessage.ts), [eventlog/EventLogServer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/EventLogServer.ts), [eventlog/EventLogServerUnencrypted](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/EventLogServerUnencrypted.ts), [eventlog/SqlEventLogServerUnencrypted](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/SqlEventLogServerUnencrypted.ts).

Upstream witness: [eventlog/EventLogRemote.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/eventlog/EventLogRemote.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Disconnect after one acknowledged batch, reconnect and send the next batch; remote state contains every event without applying acknowledged effects twice.

## effna-eventlog-secure

**Authenticate sessions and replicate encrypted entries.**

4.1.4 operation boundary: [eventlog/EventLogEncryption](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/EventLogEncryption.ts), [eventlog/EventLogSessionAuth](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/EventLogSessionAuth.ts), [eventlog/EventLogServerEncrypted](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/EventLogServerEncrypted.ts), [eventlog/SqlEventLogServerEncrypted](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/eventlog/SqlEventLogServerEncrypted.ts).

Upstream witness: [eventlog/EventLogSessionAuth.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/eventlog/EventLogSessionAuth.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Verify a valid encrypted entry and signed session, then alter a signed payload. Reject it without advancing the replica cursor.
