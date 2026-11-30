---
type: Guide
title: effna
description: A local Zena library for composing programs with typed failures and explicit services, with Effect as its reference.
resource: /README.md
status: exploratory
generated:
  by: model:openai/gpt-6.2-astra
  at: 2026-11-19
updated:
  by: model:openai/gpt-6.2-astra
  at: 2026-11-30
sources:
  - { resource: "opencode://ses_dd5fbadfeffe4wdIC6RZwr3hd6", title: Replaced raw run environments with typed Contexts and verified local provision }
  - resource: "opencode://ses_ddbb6d889ffeupTiGZIDa0f2E9"
    title: Shipped one public Effect and compared the installed base caller with pinned upstream
  - resource: "opencode://ses_df55df372ffe0n4y1lkV3vMbc2"
    title: Linked the callable and interpreted run-lifetime architecture
  - resource: "opencode://ses_e05499a46ffeh9thlPHDvm13vP"
    title: Qualified resource lifetimes from real callers, including observing an individual item when batch cancellation wins
  - resource: "opencode://ses_e07eeef43ffe7Pq54HADElYJiS"
    title: Exposed the opt-in interpreted Program and ported the one-retry example without changing the default entry
  - resource: "opencode://ses_e084447bbffeZMOFcT19UmsYvu"
    title: Relocated the core into a Zena workspace, verified standalone imports, and fixed private runner handoff
  - resource: "opencode://ses_e0b30497effedgogm7EyD8qOGZ"
    title: Added the managed application entry point and tested shutdown before disconnect
  - resource: "opencode://ses_e0c604042ffeAkP503ZU3oKuTP"
    title: Added bounded queues and resource scopes and verified both lifetime boundaries in the notice worker
  - resource: "opencode://ses_e0c627795ffeN2NF3gUOWzDCqQ"
    title: Adopted sync and map in the notice examples and verified the public package from a separate consumer
  - resource: opencode://ses_e0d605ce5ffejkrk9Bh5BN4qZ0
    title: Established the Effect reference, packaged the public API, and adopted it in the batch sender
  - resource: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts
    title: Canonical Effect 4.1.4 value, composition, service provision, and recovery contracts, including sync and map
  - resource: opencode://ses_e0d53c92effelIFqG5vmYQwfNm
    title: Interrupted a retry parked on a test clock
  - resource: opencode://ses_e0d516499ffecj7galKB4BNdFs
    title: Observed the race winner and loser in both deadline orders
  - resource: opencode://ses_e0d4f0a63ffe2AMs6b6QDPIoKk
    title: Suspended loser cleanup and compared winner delivery with an explicit acknowledgement
  - resource: opencode://ses_e0ce855b8ffe8W9EPW4UfbQal6
    title: Tested nested task registration and delayed owner cancellation until registered cleanup finished
  - resource: https://github.com/rektide/luffect/blob/2a44841d0ddc4f6652b87e529ed56b337aca382d/README.md
    title: Expected failures, interruption, and service substitution in Lua
  - resource: https://github.com/elematic/zena/blob/285e71e6e509845634035d55fd5daa2ca3a64524/packages/stdlib/zena/task.zena
    title: Zena's deferred Op, retry policy, and timeout race
---

# effna

Effna is an experimental Zena port of [Effect 4.1.4](https://github.com/Effect-TS/effect/tree/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect). `rektide:effna` and `rektide:effna/effect` expose the same lazy `Effect<A, E, R>`. Build a value with combinators, then run it at the edge of the application:

```zena
import {Effect, flatMap, runFutureExit, succeed, sync} from 'rektide:effna';
import {empty} from 'rektide:effna/context';
import {Success} from 'rektide:effna/exit';

export async function main(): Future<void> {
  let p = flatMap<i32, i32, String, never>(sync<i32, String, never>(() => 20),
    (n: i32): Effect<i32, String, never> => succeed<i32, String, never>(n + 1));
  let result = await runFutureExit(p, empty());
  if (result is Success<i32>) { console.log(result.value); } // 21
}
```

`R` names the services the program still needs; `never` means none. Read a service with `service(key)`, supply it with `provideService`, and use `fromFutureResult(() => …)` to start native work. See [Context and service requirements](doc/context.md). A live caller receives `Success(value)` or `Failure(cause)` after cleanup. [`/exit`](packages/effna/src/exit.zena), [`/cause`](packages/effna/src/cause.zena) and [`/fiber`](packages/effna/src/fiber.zena) expose the outcome and fiber types.

## Workspace and package

- [Public API guide](doc/effect.md): typed recovery, resource brackets, external stop and observing a fiber.
- [One-retry example](examples/retry.zena): `zena run examples/retry.zena` builds a description without starting the lookup, then observes two attempts.
- [Conformance](conformance/README.md) compares public behavior with the pinned TypeScript source. The [staged package check](integration/package/README.md) compiles a separate consumer and exercises the real one-file checker.
- [Handoff](HANDOFF.md): verified base and remaining parity work. The former function-based package is retired; its [fixtures](fixtures/callable/README.md) preserve the behavioral tests for later ports.

From the repository root, with [Zena preview.1, Node 24+, and the pinned Effect checkout](conformance/README.md#one-time-setup):

```sh
zena test --force                            # workspace behavior tests
node packages/effna/typetest/kernel-negative.ts  # compiler and kernel controls
node conformance/run.ts                      # compare traces with Effect 4.1.4
node integration/package/check.ts --ndjson   # compile and run a caller of the unpacked archive
```

The last check needs the [pinned Zena source packer](integration/package/README.md); `--ndjson` also needs Linux and `strace`.
