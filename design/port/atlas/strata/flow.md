---
type: ArchitectureInventory
title: "Pull, Channel, Stream and Sink"
description: "Pull can yield an element, signal Done with a value, or fail. Channel transforms an input pull into an output pull under a scope. Stream exposes batches as a sequence; Sink folds borrowed input into a result and possible leftovers. Backpressure and early termination must propagate through composition."
resource: /design/port/atlas/strata/flow.md
status: draft
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e08bcc178ffedVnH9dAJj9hwEj", title: Pinned source audit and Beads decomposition }
  - { resource: "https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md", title: Upstream guide at the audited revision }
---

# Pull, Channel, Stream and Sink

`effna-flow` · [Atlas](../README.md)

Pull can yield an element, signal Done with a value, or fail. Channel transforms an input pull into an output pull under a scope. Stream exposes batches as a sequence; Sink folds borrowed input into a result and possible leftovers. Backpressure and early termination must propagate through composition.

**Open Zena question:** What represents a nonempty batch and a typed end signal independently of native iterator exhaustion?

## effna-flow-end

**Carry end values separately from ordinary failure across a pull boundary.**

4.1.4 operation boundary: [Pull](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Pull.ts), [Take](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Take.ts), [Channel](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Channel.ts).

Upstream witness: [Pull.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Pull.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Feed a success, then Done carrying a sentinel; recover the sentinel only at the end. A mixed defect must not be swallowed as normal exhaustion.

## effna-flow-pipe

**Compose scoped pull transformations and encode or decode channel elements.**

4.1.4 operation boundary: [Channel](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Channel.ts), [ChannelSchema](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/ChannelSchema.ts).

Upstream witness: [Channel.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Channel.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Pipe a channel mapping outputs into one that consumes only the first; upstream is released without pulling the remaining input. An upstream error bypasses success mapping.

## effna-flow-source

**Lift iterables, paginated effects and callback sources into demand-driven streams.**

4.1.4 operation boundary: [Stream](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Stream.ts), [Channel](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Channel.ts).

Upstream witness: [Creating streams from common data sources](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/LLMS.md#L253) · [worked example](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/ai-docs/src/03_stream/10_creating-streams.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Take just the first page from a paginated source: no second request. Interrupt a callback stream while parked; release its registered source and ignore later events.

## effna-flow-elements

**Transform, filter, flatten and deduplicate elements across batch boundaries.**

4.1.4 operation boundary: [Stream](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Stream.ts).

Upstream witness: [Stream.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Stream.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Run changes on adjacent equal elements placed in different chunks; one emission. MapEffect with ordered concurrency must not expose a later fast result ahead of an earlier slow one.

## effna-flow-buffer

**Buffer, broadcast and group streams with bounded backpressure.**

4.1.4 operation boundary: [Channel](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Channel.ts), [Stream](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Stream.ts).

Upstream witness: [Stream.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Stream.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Use a bounded buffer and gate consumption; a fast source cannot run indefinitely ahead. Shut down one broadcast branch and allow the remaining branch to finish.

## effna-flow-merge

**Merge, zip, race and switch live producers with explicit halt policy.**

4.1.4 operation boundary: [Channel](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Channel.ts), [Stream](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Stream.ts).

Upstream witness: [Channel.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Channel.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Switch from a never-ending source with a gated finalizer to a second source; previous source must be interrupted. Zip uneven sources and verify no trailing unmatched pair.

## effna-flow-window

**Group, aggregate and rate-limit by count or time.**

4.1.4 operation boundary: [Stream](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Stream.ts).

Upstream witness: [Stream.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Stream.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Aggregate by a fixed count with a short last batch, then end. Emit remaining elements once. For a timed grouping advance the test clock before the count threshold.

## effna-flow-lifetime

**Scope stream acquisition, recovery and interruption around each run.**

4.1.4 operation boundary: [Stream](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Stream.ts), [Channel](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Channel.ts).

Upstream witness: [Channel.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Channel.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Take one element from a scoped source and stop before exhaustion: release once. A retry starts a fresh acquisition; a dying finalizer must not be mistaken for the source ending.

## effna-flow-consume

**Fold only the required prefix and pass unused input to a subsequent sink.**

4.1.4 operation boundary: [Sink](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Sink.ts), [Stream](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Stream.ts).

Upstream witness: [Sink.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Sink.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Give take(2) a single batch of five; the following collector receives exactly the last three. The same result must hold with the five elements chunked differently.

## effna-flow-transform-sink

**Transform sink input, result and leftovers in their respective directions.**

4.1.4 operation boundary: [Sink](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Sink.ts).

Upstream witness: [Sink.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Sink.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Map numbers into a take-one sink, then map its leftovers separately; transforming the result must not transform the leftover a second time.

## effna-flow-stream-time

**Schedule stream repetition, debounce and timeout under a clock.**

4.1.4 operation boundary: [Stream](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Stream.ts).

Upstream witness: [Stream.test.ts](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/test/Stream.test.ts).

Effna: Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).

**Acceptance:** Space input more closely than the debounce window, then allow silence; emit only the last value in that burst. Interrupt during the wait and require no delayed emission.
