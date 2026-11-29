import assert from 'node:assert/strict';

export const maskCases = ['defer', 'restore', 'inherited', 'force', 'reverse', 'pending-factory', 'release-recovery'].map(m => `mask-${m}`);

export async function runMaskReference(source: URL) {
  const E = await import(new URL('Effect.ts', source).href);
  for (const id of maskCases) {
    const trace: string[] = [];
    let open!: () => void;
    const wait = E.callback((resume: (p: unknown) => void) => {
      trace.push('waiting'); open = () => resume(E.void);
    });
    const mark = E.sync(() => { trace.push('work'); return 7; });
    const after = (next: unknown) => E.andThen(wait, next);
    // The finalizer handles a cause while masked. That local recovery must
    // not cancel the active stop when the successful body is restored.
    const p = id === 'mask-release-recovery' ? E.onExit(E.succeed(7), () =>
      after(E.catchCause(E.interruptible(mark), () => E.sync(() => { trace.push('recovered'); })))) :
      E.uninterruptibleMask((restore: (p: unknown) => unknown) => {
      if (id === 'mask-restore') return after(restore(mark));
      if (id === 'mask-inherited') return after(E.uninterruptibleMask((inner: typeof restore) => inner(mark)));
      if (id === 'mask-force') return after(E.interruptible(mark));
      if (id === 'mask-reverse') return E.interruptibleMask((back: typeof restore) => back(after(mark)));
      if (id === 'mask-pending-factory') return after(E.interruptibleMask(() => { trace.push('factory'); return mark; }));
      return E.uninterruptible(after(mark));
    });
    const stop = new AbortController();
    const running = E.runPromiseExit(p, { signal: stop.signal });
    assert.deepEqual(trace, ['waiting']);
    trace.push('stop'); stop.abort(); open();
    const x = await running;
    assert.equal(x._tag, 'Failure');
    assert.deepEqual(x.cause.reasons.map((r: { _tag: string }) => r._tag), ['Interrupt']);
    const suffix = ['mask-defer', 'mask-inherited', 'mask-reverse'].includes(id) ? ['work'] :
      id === 'mask-pending-factory' ? ['factory'] : id === 'mask-release-recovery' ? ['recovered'] : [];
    assert.deepEqual(trace, ['waiting', 'stop', ...suffix]);
    console.log(`CONTRACT ${JSON.stringify({ id, outcome: { kind: 'failure', value: 'interrupt' }, trace })}`);
  }
}
