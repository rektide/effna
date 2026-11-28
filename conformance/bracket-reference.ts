import assert from 'node:assert/strict';

type Reason = { _tag: 'Fail'; error: unknown } | { _tag: 'Die'; defect: unknown } | { _tag: 'Interrupt' };
type Exit = { _tag: 'Success'; value: unknown } | { _tag: 'Failure'; cause: { reasons: Reason[] } };
function show(x: Exit): string {
  if (x._tag === 'Success') return `ok:${x.value}`;
  return x.cause.reasons.map(r => r._tag === 'Fail' ? `fail:${r.error}` : r._tag === 'Die'
    ? `die:${r.defect instanceof Error ? r.defect.message : r.defect}` : 'interrupt').join('+');
}

type Cut = 'none' | 'acquire' | 'use' | 'release';
type Mode = 'ok' | 'open-fail' | 'build-throw' | 'use-fail' | 'immediate-fail' | 'close-fail' | 'both-fail' | 'both-mixed' | 'close-throw';
const cases: [Cut, Mode, string, string?, boolean?][] = [
  ['none', 'ok', 'ok:42', 'ok:42'],
  ['none', 'open-fail', 'fail:open'],
  ['acquire', 'open-fail', 'fail:open+interrupt'],
  ['acquire', 'ok', 'interrupt', 'interrupt'],
  ['acquire', 'immediate-fail', 'interrupt', 'interrupt'],
  ['acquire', 'ok', 'interrupt', 'ok:42', true],
  ['none', 'build-throw', 'die:build', 'die:build'],
  ['acquire', 'build-throw', 'die:build+interrupt', 'die:build'],
  ['use', 'ok', 'interrupt', 'interrupt'],
  ['use', 'close-throw', 'interrupt+die:close', 'interrupt'],
  ['release', 'ok', 'interrupt', 'ok:42'],
  ['none', 'use-fail', 'fail:read', 'fail:read'],
  ['none', 'close-fail', 'fail:close', 'ok:42'],
  ['none', 'both-fail', 'fail:read+fail:close', 'fail:read'],
  ['release', 'both-mixed', 'die:read+die:close+interrupt', 'fail:read'],
];
const id = (cut: Cut, mode: Mode, nested = false) => `bracket-${nested ? 'nested-' : ''}${cut}-${mode}`;
export const bracketCases = cases.map(([cut, mode, , , nested]) => id(cut, mode, nested));

export async function runBracketReference(source: URL) {
  const E = await import(new URL('Effect.ts', source).href);
  // Resume directly: these tiny effects run to their next held gate/exit
  // inline. No clock, sleeps or microtask counts.
  function gate() {
    let open: (() => void) | undefined;
    const wait = E.callback((resume: (v: unknown) => void) => { open = () => resume(E.void); });
    return { wait, open: () => { assert.ok(open); open(); } };
  }
  for (const [cut, mode, want, releaseExit, nested] of cases) {
    const a = gate(), u = gate(), r = gate();
    const trace: string[] = [];
    const stop = new AbortController();
    const p = E.acquireUseRelease(
      E.andThen(a.wait, () => { trace.push('acquire'); return mode === 'open-fail' ? E.fail('open') : E.succeed(7); }),
      (resource: number) => {
        assert.equal(resource, 7); trace.push('factory');
        if (mode === 'build-throw') throw new Error('build');
        if (mode === 'immediate-fail') return E.fail('unrun');
        return E.suspend(() => {
          trace.push('body');
          return E.andThen(u.wait, () => ['use-fail', 'both-fail', 'both-mixed'].includes(mode) ? E.fail('read') : E.succeed('42'));
        });
      },
      (resource: number, x: Exit) => {
        assert.equal(resource, 7); trace.push(`release:${show(x)}`);
        if (mode === 'close-throw') throw new Error('close');
        return E.andThen(r.wait, () => {
          trace.push('closed');
          if (mode === 'both-mixed') return E.die(new Error('close'));
          return ['both-fail', 'close-fail'].includes(mode) ? E.fail('close') : E.void;
        });
      });
    let target!: { pollUnsafe(): Exit | undefined };
    const result = E.runPromiseExit(nested ? E.onExit(E.void, () => p) : p, {
      signal: stop.signal, onFiberStart: (fiber: typeof target) => { target = fiber; }
    });
    const pending = () => assert.equal(target.pollUnsafe(), undefined);
    const interrupt = () => { pending(); trace.push(`stop:${cut}`); stop.abort(); };
    if (cut === 'acquire') { interrupt(); pending(); }
    a.open();
    const acquired = mode !== 'open-fail';
    const used = acquired && mode !== 'build-throw' && mode !== 'immediate-fail' && (cut !== 'acquire' || nested);
    if (used) {
      assert.equal(trace.at(-1), 'body');
      if (cut === 'use') interrupt(); else u.open();
    }
    if (acquired && mode !== 'close-throw') {
      if (cut === 'release') interrupt();
      pending(); trace.push('release:held'); r.open();
    }
    const activity = trace.filter(s => !s.startsWith('stop:') && s !== 'release:held');
    assert.deepEqual(activity, ['acquire', ...(acquired ? ['factory'] : []), ...(used ? ['body'] : []),
      ...(releaseExit ? [`release:${releaseExit}`] : []), ...(acquired && mode !== 'close-throw' ? ['closed'] : [])]);
    const exit = target.pollUnsafe(); assert.ok(exit); assert.equal(await result, exit);
    assert.equal(show(exit), want); trace.push(`exit:${show(exit)}`);
    const outcome = exit._tag === 'Success' ? { kind: 'success', value: String(exit.value) } : { kind: 'failure', value: 'cause' };
    console.log(`CONTRACT ${JSON.stringify({ id: id(cut, mode, nested), outcome, trace })}`);
  }
}
