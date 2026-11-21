function contract(committed: boolean) {
  const shared = {
    id: committed ? 'receipt-reconcile-after-commit' : 'receipt-reconcile-before-commit',
    outcome: { kind: 'failure' as const, value: 'timeout' },
    trace: [
      'accepted:1', 'commit:parked:1',
      ...(committed ? ['commit:open', 'committed:1', 'ack:parked:1'] : []),
      'deadline:advance', 'cleanup:waiting', 'held:delivery=false:observer=false',
      `late:open:${committed ? 'ack' : 'commit'}`, 'cleanup:open', 'cleanup:finished', 'observed',
      `records:at-timeout=${committed ? 1 : 0}`,
      ...(committed ? ['lookup:1:present'] : ['lookup:1:absent', 'committed:1']),
      'repair:1:1', 'lookup:1:present', 'repair:2:1', 'final:sends=1:writes=1:records=1:lookups=2',
    ],
  };
  return {
    effect: { ...shared, native: ['Exit.Failure', "Fail:TimeoutError:Operation timed out after '10ms'"] },
    effna: { ...shared, native: ['Failure', 'JournalTimedOut:receipt=1:TimeoutError:delayMs=10'] },
  };
}

export const receiptReconcileBeforeCommit = contract(false);
export const receiptReconcileAfterCommit = contract(true);
