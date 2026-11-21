function contract(deadlineFirst: boolean, effectNative: string[], effnaNative: string[]) {
  const shared = {
    id: deadlineFirst ? 'journal-deadline' : 'journal-deadline-caller-cancel',
    outcome: { kind: 'failure' as const, value: deadlineFirst ? 'timeout' : 'interrupted' },
    trace: [
      'accepted:1', 'parked:1', 'clock:9:woke=0', 'before:worker=false:observer=false',
      deadlineFirst ? 'clock:10:advance' : 'cancel:at=9', 'cleaning',
      'held:worker=false:observer=false:cleanups=0', 'write:open',
      'late-write:recorded=0:worker=false:observer=false', 'cleanup:open', 'cleaned', 'observed',
      ...(!deadlineFirst ? ['clock:10:woke=0'] : []), 'settled:recorded=0',
      ...(deadlineFirst ? ['repair:receipt=1', 'repaired:1'] : []),
      `final:accepted=1:recorded=${deadlineFirst ? 1 : 0}:cleanups=1`,
    ],
  };
  return { effect: { ...shared, native: effectNative }, effna: { ...shared, native: effnaNative } };
}

export const journalDeadline = contract(true,
  ['Exit.Failure', "Fail:TimeoutError:Operation timed out after '10ms'"],
  ['Failure', 'JournalTimedOut:receipt=1:TimeoutError:delayMs=10']);

export const journalDeadlineCallerCancel = contract(false, ['Exit.Failure', 'Interrupt:23'], ['Interrupted']);
