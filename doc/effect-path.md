---
type: Experiment
title: Sending notices with Effect-style programs in Zena
description: Three runnable probes of sequencing, selective recovery and batch reporting.
resource: /doc/effect-path.md
status: exploratory
generated:
  by: model:openai/gpt-6.2-astra#medium
  at: 2026-11-19
sources:
  - resource: opencode://ses_e0ce855b8ffe8W9EPW4UfbQal6
    title: Ran the notice application and its selective recovery and batch successors
  - resource: https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts
    title: Effect 4.1.4 signatures for sequencing, service provision, tagged recovery and partitioning
---

# Sending notices

A full mailbox needn't stop Ada's notice. These three self-checking runs build up to a batch sender that distinguishes an accepted skip, a rejected delivery and a broken mailer. From the repository root with Zena `0.0.2-preview.1`:

```sh
zena run examples/notice.zena
zena run examples/notice-recovery.zena
zena run examples/notice-batch.zena
```

1. [Send one notice](../examples/notice.zena). With the same program and different services, a missing account skipped delivery, a full mailbox returned a rejection, and a working mailer received Ada's address exactly once. The [shared application](../examples/notice-app.zena) passes the lookup result to delivery only on success. Effect's [`flatMap`](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts#L2154-L2163) combines different error and requirement types across steps; these Zena steps share one enum and one service record. Passing the record gives substitution, whereas [`provideService`](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts#L6802-L6816) satisfies a keyed requirement and removes it from the required environment type.

2. [Make the notice optional](../examples/notice-recovery.zena). Now that lookup and delivery have distinct failures, `optionalNotice()` turns just `MissingAccount` into success with zero sent. `MailboxFull` remained a typed failure; a mailer that threw `broken mailer` still reached the caller's exception handler. This matches the selection in [`catchTag`](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts#L2908-L2932). Effect can exclude the handled tag from the remaining error type. Our enum test leaves the declared `Problem` type unchanged; the native exception is the probe's analogue of a defect.

3. [Collect a whole batch](../examples/notice-batch.zena). Given a full mailbox, an absent account and Ada, the caller received success counts `[0, 1]` and failures `[MailboxFull]`. Only the full mailbox and Ada reached delivery. The report uses the optional-notice policy unchanged: a skip belongs among successes. In a second batch, a broken mailer threw and Ada's delivery was never attempted. Effect 4.1.4's [`partition`](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Effect.ts#L555-L592) returns `[passes, fails]` with no typed failure left; the [implementation](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/internal/effect.ts#L4812-L4833) collects each element's result. Our report is specialized to notice counts and mailbox problems, traverses an array sequentially and offers no concurrency setting.

**Next candidate: share the mailer itself.** Two senders in one application build should be able to use one mailer connection, while a fresh build gets its own. Count constructions and check instance identity across both builds against Effect's [Layer memoization contract](https://github.com/Effect-TS/effect/blob/82904fe2d693f175e1cad7e0d755d6538ae8490a/packages/effect/src/Layer.ts#L376-L414). That tests service construction rather than another error policy.
