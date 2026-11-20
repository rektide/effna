---
type: Design
title: Hold the delivery through the receipt count
description: A gated delivery distinguishes cancelling the native operation from publishing cancellation through a callable map.
resource: /design/consumer/notice-mapping0.gpt62a.md
status: proposed
generated: { by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e05499a46ffeh9thlPHDvm13vP", title: Compared direct delivery with map, sendNotice, and optionalNotice on the pre-fix preview }
  - { resource: /examples/notice-app.zena, title: A caller maps a mailer's receipt to a count after resolving the recipient }
  - { resource: /design/consumer/recovery-lifetime0.gpt62a.md, title: Separate recovery and retryOnce cancellation boundary }
---

# Finish the caller path: mapping a delivery receipt

On the original `dff8e768` core I gave `sendNotice()` a mailer whose delivery
parks, then enters gated cleanup on cancellation. Directly observing that
same delivery remained pending until the cleanup gate opened. Mapping its
receipt to a count with `map` reported `Interrupted` with cleanup still
parked. The actual `sendNotice()` and `optionalNotice()` calls did too.

Once sequencing and recovery hold their operands through settlement, the
receipt-count `map` is still an intervening cancellable wait. Start the source
under the caller's cancellation scope, retain its actual future, and wait for
the source's cleanup. Check cancellation before running the synchronous mapper;
it must not count a delivery after the caller cancelled. No new public type
or owner is needed. Preserve typed failure identity and throws from both source
and mapper. Cover one isolated map and the real `optionalNotice()` stack, so
a future edit that puts an early-returning wrapper back inside that stack fails
at the caller. This experiment says nothing about a whole batch; the loop in
[`partition`](/packages/effna/src/collection.zena) is a separate caller.
