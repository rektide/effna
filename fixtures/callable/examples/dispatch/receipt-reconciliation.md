---
type: Guide
title: Repair a dispatch receipt after a lost acknowledgement
description: Check the journal by accepted receipt and append only if it is absent.
resource: /examples/dispatch/receipt-reconciliation.md
status: exploratory
generated:
  by: model:openai/gpt-6.2-sol#high
  at: 2026-11-21
sources:
  - resource: "opencode://ses_e048ffa36ffermC7D6cMi9a0Lq"
    title: Implemented and tested repair on either side of the journal commit
  - resource: /examples/dispatch/journal.zena
    title: The dispatch journal port and receipt-based repair policy
---

# Repair a dispatch receipt after a lost acknowledgement

`sendRecordedWithin` sends once, then times only the journal append. Its
typed `JournalTimedOut` means the outbox accepted the notice and the journal
did not acknowledge in time. It does **not** tell you whether the append
committed. Keep `issue.receipt` and reconcile the journal, not the send:

```zena
let outcome = await sendRecordedWithin('ada', 10)(timedPorts);
if (let (false, issue) = outcome) {
  if (issue is JournalTimedOut) {
    let repair = await reconcileReceipt(issue.receipt)(journal);
    // Consumer handles the typed repair result here.
  }
}
```

[`reconcileReceipt`](journal.zena) takes a `ReconcilableJournal`, not an
outbox. Its lookup returns the existing receipt on a hit, appends only on a
confirmed miss, and preserves lookup or append failures as typed errors. A
lookup failure is not a miss. The example's journal keys entries by receipt,
not by the highest receipt seen, and rejects duplicate inserts.

Wait for the timed append to settle and use the same logical journal as that
append. This example assumes an authoritative lookup: it can see any commit
the original operation made and no later commit from that operation can race
repair. The two repairs are **sequential**. The helper does not make lookup
and append atomic. For concurrent repairs, coordinate per receipt or use a
storage-level atomic insert-if-absent. If remote writes can still commit after
local cleanup or reads can be stale, a local timeout is not enough to establish
these preconditions.

Run `zena run examples/dispatch-timeout.zena` for both cuts. Before commit,
the first repair writes the missing receipt; after commit but before the
acknowledgement, the first repair finds it. The second repair finds it in both
runs. Each run ends with one send, one insert, and one journal entry.
