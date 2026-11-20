---
type: Design
title: Keep the callable recovery future pending until its active operation finishes cleanup
description: A bounded extension of the bind repair to catchIf, which also covers retryOnce.
resource: /design/consumer/recovery-lifetime0.gpt62a.md
status: proposed
generated: { by: "model:openai/gpt-6.2-astra#high", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e04f16dbcffeR4lKQIkXBnE1J3", title: Reviewed the commissioning session's retry probes and callable consumers; specified recovery acceptance without rerunning them }
  - { resource: /design/consumer/shutdown-and-sequencing0.gpt62a.md, title: Bind lifetime and cancellation gates }
  - { resource: /packages/effna/src/effect.zena, title: retryOnce selects catchIf's matched fallback }
  - { resource: /examples/notice-app.zena, title: optionalNotice uses callable recovery independently of retry }
  - { resource: /packages/effna/test/recovery_test.zena, title: Existing selective recovery and native exception cases }
  - { resource: /packages/effna/test/retry_test.zena, title: Existing one-retry limit and environment tests }
---

**Repair callable `catchIf`; keep `retryOnce` as its specialization.** On `dff8e768` the commissioning session cancelled a parked second attempt after an asynchronously completed first refusal. Both attempts under test received cancellation and entered gated cleanup. An independent observer of `retryOnce` had already settled before the gate opened; the observer of `retry(..., recurs(1))` had not. Routing the shortcut through scheduled retry would fix that probe, but leave the same ordinary awaits around source and fallback in `catchIf`. `optionalNotice` uses that recovery directly to turn only `MissingAccount` into a successful no-op. It is an in-tree callable client; the similarly named `catchIf` in `examples/retry.zena` is a **Program** operation and outside this decision.

**Delta for the bind build:** Apply the qualified start-cancellably/join-through-unwind pattern to both `catchIf` branches. If owner cancellation wins before recovery selection, do not run the predicate or start the fallback. Consult the predicate only on a returned typed failure; a matched handler gets that original error and environment once, and its own failure is final. Share a private mechanism with bind only if it preserves these semantics without adding a public interface.

- Reuse the bind gates for two cases: cancel the source of direct `catchIf` (zero predicate/handler calls), and cancel the second attempt of `retryOnce` after forcing the first to suspend and then return a refusal (exactly two attempts). Observe the **actual API future** independently: after cancel and draining runnable work, cleanup has entered but the observer is pending. After permitting last use and cleanup completion, it sees `Interrupted`. `owner.join()` alone masks the defect. Keep scheduled retry as the passing comparison, with no scheduler changes.
- Preserve eager invocation **at run, never at construction**. On an ordinary call, a source recording a side effect then synchronously throwing a unique `Error` runs its initial slice immediately. `let future = run(env)` must succeed; awaiting that future throws the same object. Check the same native-future behavior for a throwing matched fallback callable. Existing recovery tests cover predicate and handler-factory throws, nonmatches and nonrecursive recovery. A fix that queues the source just to join it, or calls it outside the async error boundary, changes observable behavior.

Accept on the two cancellation cuts and ordinary callable compatibility. This extends the bind work by one demonstrated wrapper; no additional host fixture or general recovery/run API is needed.
