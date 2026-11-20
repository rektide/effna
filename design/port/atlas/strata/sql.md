---
type: ArchitectureInventory
title: "SQL statements, sessions and derived access"
description: "Statement compiles a query for a dialect; SqlClient reserves connections and owns transaction lifetimes. Schema-aware access and migrations sit above execution. Drivers supply concrete I/O."
resource: /design/port/atlas/strata/sql.md
status: draft
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e08bcc178ffedVnH9dAJj9hwEj", title: Pinned source audit and Beads decomposition }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md", title: Upstream guide at the audited revision }
---

# SQL statements, sessions and derived access

`effna-sql` · [Atlas](../README.md)

Statement compiles a query for a dialect; SqlClient reserves connections and owns transaction lifetimes. Schema-aware access and migrations sit above execution. Drivers supply concrete I/O.

**Open Zena question:** Can the driver cancel an active query and acknowledge release before a connection returns to its pool?

## effna-sql-compile

**Compile composable SQL fragments with distinct values and identifiers.**

4.1.4 operation boundary: [sql/Statement](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/sql/Statement.ts).

Upstream witness: [sql/Statement.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/sql/Statement.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Compile two interpolated values including quotes and a separately quoted identifier; payload values must be bound in order rather than concatenated as SQL.

## effna-sql-session

**Reserve a session across transactions and scope streaming cursors.**

4.1.4 operation boundary: [sql/SqlClient](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/sql/SqlClient.ts), [sql/SqlConnection](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/sql/SqlConnection.ts), [sql/SqlError](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/sql/SqlError.ts), [sql/SqlStream](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/sql/SqlStream.ts).

Upstream witness: [sql/SqlClient.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/sql/SqlClient.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Record commands for a nested failing transaction: rollback to its savepoint on the same connection. Interrupt an open cursor and require release before reuse.

## effna-sql-schema

**Validate query inputs and outputs and batch model operations.**

4.1.4 operation boundary: [sql/SqlSchema](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/sql/SqlSchema.ts), [sql/SqlModel](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/sql/SqlModel.ts), [sql/SqlResolver](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/sql/SqlResolver.ts).

Upstream witness: [sql/SqlResolver.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/sql/SqlResolver.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Batch two keys, return rows in reverse order with one key missing, and verify per-key routing. A malformed row must surface as decode failure, not an empty result.

## effna-sql-migrate

**Discover, order and record migrations durably.**

4.1.4 operation boundary: [sql/Migrator](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/sql/Migrator.ts), [sql/MigratorFileSystem](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/sql/MigratorFileSystem.ts).

Upstream witness: [Migrator.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Migrator.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Run two numbered migrations twice; the second run applies neither. Fail a migration and ensure it is not recorded as successfully applied.
