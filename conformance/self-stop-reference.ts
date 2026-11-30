import assert from 'node:assert/strict';
import type { Effect } from './.deps/effect/packages/effect/src/Effect.ts';
import type { Exit } from './.deps/effect/packages/effect/src/Exit.ts';

const modes = ['return-success', 'return-fail', 'sync-throw', 'masked-throw',
  'pending-factory-throw', 'bind-throw', 'restored-throw', 'cleanup-throw'] as const;
export const selfStopCases = modes.map(mode => `self-stop-${mode}`);

function show(x: Exit<number, string>): string {
  return x._tag === 'Success' ? `ok:${x.value}` : x.cause.reasons.map(reason => {
    if (reason._tag === 'Fail') return `fail:${reason.error}`;
    if (reason._tag === 'Interrupt') return 'interrupt';
    assert.ok(reason.defect instanceof Error);
    return `die:${reason.defect.message}`;
  }).join('+');
}

export async function runSelfStopReference(source: URL) {
  const E: typeof import('./.deps/effect/packages/effect/src/Effect.ts') = await import(new URL('Effect.ts', source).href);
  for (const mode of modes) {
    const gate = Promise.withResolvers<number>();
    const stop = new AbortController();
    const trace: string[] = [];
    const wait = E.promise(() => { trace.push('park'); return gate.promise; });
    const selfStop = () => { trace.push('stop'); stop.abort(); };
    const throwAfterStop = (): never => { selfStop(); throw new Error('boom'); };
    const body = E.flatMap(wait, (): Effect<number, string> => {
      if (mode === 'bind-throw') throwAfterStop();
      if (mode === 'return-fail' || mode === 'return-success') {
        return E.suspend(() => {
          selfStop();
          return mode === 'return-fail' ? E.fail('unused') : E.succeed(7);
        });
      }
      if (mode === 'pending-factory-throw') {
        return E.uninterruptible(E.suspend(() => {
          selfStop();
          return E.interruptibleMask(() => { trace.push('factory'); throw new Error('boom'); });
        }));
      }
      const effect = E.sync(throwAfterStop);
      if (mode === 'masked-throw') return E.uninterruptible(effect);
      if (mode === 'restored-throw') return E.uninterruptibleMask(restore => restore(effect));
      return effect;
    });
    const owned = E.onExit(body, used => {
      trace.push(`release:${show(used)}`);
      if (mode === 'cleanup-throw') throw new Error('close');
      return E.void;
    });
    const running = E.runPromiseExit(owned, { signal: stop.signal });
    assert.deepEqual(trace, ['park']);
    gate.resolve(1);
    const finished = await running;
    const release = mode === 'masked-throw' || mode === 'pending-factory-throw' ? 'die:boom+interrupt' : 'interrupt';
    const published = mode === 'cleanup-throw' ? 'interrupt+die:close' : release;
    assert.deepEqual(trace, ['park', 'stop', ...(mode === 'pending-factory-throw' ? ['factory'] : []), `release:${release}`]);
    assert.equal(finished._tag, 'Failure');
    assert.equal(show(finished), published);
    console.log(`CONTRACT ${JSON.stringify({ id: `self-stop-${mode}`, trace, outcome: { kind: 'failure', value: show(finished) } })}`);
  }
}
