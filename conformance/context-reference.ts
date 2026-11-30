import assert from 'node:assert/strict';

export async function runContextReference(source: URL) {
  const E: typeof import('./.deps/effect/packages/effect/src/Effect.ts') = await import(new URL('Effect.ts', source).href);
  const C: typeof import('./.deps/effect/packages/effect/src/Context.ts') = await import(new URL('Context.ts', source).href);
  const reader = C.Service<string>('Reader'), alias = C.Service<string>('Reader'), other = C.Service<number>('Other');
  const base = C.make(reader, 'disk');
  const merged = C.merge(C.add(base, other, 42), C.make(alias, 'memory'));
  const trace = [C.get(merged, reader), String(C.get(merged, other)), C.get(base, alias)];
  let calls = 0;
  const ref = C.Reference('ref', { defaultValue: () => { calls++; return 'default'; } });
  trace.push(C.get(C.make(ref, 'supplied'), ref), String(calls), C.get(C.empty(), ref), C.get(base, ref));
  function emit(id: string, trace: string[], value: string) {
    console.log(`CONTRACT ${JSON.stringify({ id, trace, outcome: { kind: 'success', value } })}`);
  }
  emit('context-registry', trace, String(calls));

  const events: string[] = [];
  const entered = Promise.withResolvers<void>(), resume = Promise.withResolvers<void>();
  const wait = E.promise(() => { entered.resolve(); return resume.promise; });
  const inner = E.flatMap(wait, () => E.flatMap(reader, s => {
    events.push(`inner:${s}`); return E.fail('bad');
  }));
  const program = E.catchIf(E.provideService(inner, alias, 'memory'), e => e === 'bad', e => {
    events.push(`recover:${e}`); return reader;
  });
  const running = E.runPromise(E.provideContext(program, base));
  await entered.promise;
  events.push(`concurrent:${await E.runPromise(E.provideContext(reader, base))}`);
  resume.resolve();
  const recovered = await running;
  assert.deepEqual(events, ['concurrent:disk', 'inner:memory', 'recover:bad']);
  assert.equal(recovered, 'disk');
  emit('context-local-recovery', events, recovered);
}
