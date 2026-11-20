---
type: ArchitectureInventory
title: "Host capabilities and process lifecycle"
description: "Portable interfaces describe paths, handles, terminals, process exit, network addresses and workers. Implementations translate host errors, cancellation and release into those contracts. Higher-level HTTP and CLI own protocol semantics."
resource: /design/port/atlas/strata/host.md
status: draft
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e08bcc178ffedVnH9dAJj9hwEj", title: Pinned source audit and Beads decomposition }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md", title: Upstream guide at the audited revision }
---

# Host capabilities and process lifecycle

`effna-host` · [Atlas](../README.md)

Portable interfaces describe paths, handles, terminals, process exit, network addresses and workers. Implementations translate host errors, cancellation and release into those contracts. Higher-level HTTP and CLI own protocol semantics.

**Open Zena question:** Which Zena hosts can implement each capability and acknowledge terminal cancellation rather than just request it?

## effna-host-files

**Normalize paths and perform scoped file operations with structured platform errors.**

4.1.4 operation boundary: [FileSystem](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/FileSystem.ts), [Path](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Path.ts), [PlatformError](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/PlatformError.ts), [Glob](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Glob.ts).

Upstream witness: [FileSystem.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/FileSystem.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Read through a scoped handle, leave scope, and verify close; distinguish missing path from permission failure. A lexical normalize must work without touching the filesystem.

## effna-host-stdio

**Provide substitutable standard streams and terminal input.**

4.1.4 operation boundary: [Stdio](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Stdio.ts), [Terminal](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Terminal.ts).

Upstream witness: [Stdio.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Stdio.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Inject input and capture separate stdout and stderr streams. End of input cannot be returned as an ordinary printable character.

## effna-host-main

**Translate program exit and shutdown into process teardown.**

4.1.4 operation boundary: [Runtime](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Runtime.ts).

Upstream witness: [Running effects with NodeRuntime and BunRuntime](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md#L239) · [worked example](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/ai-docs/src/01_effect/06_running/10_run-main.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Run a main program holding a finalizer; simulate shutdown, await release before reporting an exit code, and distinguish successful completion from reported failure.

## effna-host-process

**Describe, spawn and pipe child processes under a lifetime.**

4.1.4 operation boundary: [process/ChildProcess](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/process/ChildProcess.ts), [process/ChildProcessSpawner](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/process/ChildProcessSpawner.ts), [process/CommandLine](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/process/CommandLine.ts).

Upstream witness: [process/ChildProcess.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/process/ChildProcess.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Connect two child processes so the second consumes first stdout, observe nonzero exit as an exit code, and close the scope with a child still running; no orphan remains.

## effna-host-address

**Parse network identifiers and resolve hostnames via a replaceable resolver.**

4.1.4 operation boundary: [net/AddressResolver](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/net/AddressResolver.ts), [net/Dns](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/net/Dns.ts), [net/Host](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/net/Host.ts), [net/IpInterface](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/net/IpInterface.ts), [net/IpNetwork](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/net/IpNetwork.ts), [net/NetAddress](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/net/NetAddress.ts).

Upstream witness: [net/IpNetwork.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/net/IpNetwork.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Parse a CIDR and test addresses at both ends and immediately outside; use a fake resolver for a hostname rather than silently resolving through real DNS.

## effna-host-socket

**Expose scoped connection lifetimes and datagram message boundaries.**

4.1.4 operation boundary: [socket/Socket](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/socket/Socket.ts), [socket/SocketServer](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/socket/SocketServer.ts), [socket/DatagramSocket](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/socket/DatagramSocket.ts).

Upstream witness: [socket/DatagramSocket.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/socket/DatagramSocket.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Send two distinct datagrams and retain the two boundaries; closing a stream socket unblocks its reader with closure, not a fabricated empty message.

## effna-host-workers

**Bridge worker requests, ownership transfer and termination.**

4.1.4 operation boundary: [workers/Worker](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workers/Worker.ts), [workers/WorkerRunner](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workers/WorkerRunner.ts), [workers/Transferable](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workers/Transferable.ts), [workers/SharedMemory](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workers/SharedMemory.ts), [workers/WorkerError](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/workers/WorkerError.ts).

Upstream witness: [workers/Worker.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/workers/Worker.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Issue simultaneous requests to one worker, reply in reverse, and verify correct recipients. Terminate the worker with a request outstanding; it must settle.

## effna-host-resolver

**Resolve normalized host endpoints through injectable network services.**

4.1.4 operation boundary: [net/AddressResolver](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/net/AddressResolver.ts), [net/Dns](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/net/Dns.ts), [net/Host](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/net/Host.ts).

Upstream witness: [net/AddressResolver.test.ts — reports invalid string endpoints as NetAddressError](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/net/AddressResolver.test.ts#L40).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Give a resolver a hostname and port and preserve the port across resolution. An invalid string endpoint must report NetAddressError rather than trigger lookup.

## effna-host-keepalive

**Keep a main process alive for unfinished Effect work.**

4.1.4 operation boundary: [Runtime](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Runtime.ts).

Upstream witness: [EffectKeepAlive.test.ts — makeRunMain keeps process alive until completion](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/EffectKeepAlive.test.ts#L4).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Run a main whose only remaining work is asynchronous, then complete it and require teardown. Where host timers are unavailable, initialization must not itself crash the program.
