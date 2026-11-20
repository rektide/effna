---
type: ArchitectureInventory
title: "RPC contracts and conversations"
description: "RPC gives procedures typed inputs, errors and streaming outputs, then correlates requests, replies and cancellation. Serialization and transport carry a conversation; they do not implement its handlers."
resource: /design/port/atlas/strata/rpc.md
status: draft
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e08bcc178ffedVnH9dAJj9hwEj", title: Pinned source audit and Beads decomposition }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md", title: Upstream guide at the audited revision }
---

# RPC contracts and conversations

`effna-rpc` · [Atlas](../README.md)

RPC gives procedures typed inputs, errors and streaming outputs, then correlates requests, replies and cancellation. Serialization and transport carry a conversation; they do not implement its handlers.

**Open Zena question:** What identifiers, interruption acknowledgements and flow control must survive a transport boundary?

## effna-rpc-contract

**Describe and document callable schema-checked procedures and middleware.**

4.1.4 operation boundary: [rpc/Rpc](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/Rpc.ts), [rpc/RpcGroup](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/RpcGroup.ts), [rpc/RpcSchema](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/RpcSchema.ts), [rpc/RpcMiddleware](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/RpcMiddleware.ts), [rpc/OpenRpc](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/OpenRpc.ts).

Upstream witness: [rpc/OpenRpc.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/rpc/OpenRpc.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Group two differently typed procedures; derive distinct OpenRPC method descriptions and require middleware only where declared.

## effna-rpc-session

**Multiplex calls, streaming replies and interrupts across one logical session.**

4.1.4 operation boundary: [rpc/RpcClient](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/RpcClient.ts), [rpc/RpcClientError](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/RpcClientError.ts), [rpc/RpcServer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/RpcServer.ts), [rpc/RpcTest](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/RpcTest.ts), [rpc/RpcMessage](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/RpcMessage.ts), [rpc/Utils](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/Utils.ts).

Upstream witness: [rpc/RpcServer.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/rpc/RpcServer.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Issue two overlapping streams; cancel one and require its server-side finalizer. The other still receives its own remaining chunks and terminal exit.

## effna-rpc-wire

**Encode and frame RPC messages for stream or worker transports.**

4.1.4 operation boundary: [rpc/RpcSerialization](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/RpcSerialization.ts), [rpc/RpcWorker](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/rpc/RpcWorker.ts).

Upstream witness: [rpc/RpcSerialization.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/rpc/RpcSerialization.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Split a framed reply over multiple input chunks and concatenate two replies in another chunk; decode each id and payload exactly once.
