import * as E from '../../../../conformance/.deps/effect/packages/effect/src/Effect.ts';
import * as C from '../../../../conformance/.deps/effect/packages/effect/src/Cause.ts';
import type * as X from '../../../../conformance/.deps/effect/packages/effect/src/Exit.ts';

const show = (e: X.Exit<number, unknown>) => e._tag === 'Success' ? `Success(${e.value})` :
  e.cause.reasons.map(r => r._tag === 'Fail' ? `Fail(${r.error})` : r._tag === 'Die' ?
    `Die(${r.defect instanceof Error ? r.defect.message : r.defect})` : 'Interrupt').join(',');

let attempts = 0;
let mapped = 0;
const lookup = E.suspend(() => ++attempts === 1 ? E.fail('busy') : E.sync(() => 20));
const p = E.map(E.catchIf(lookup, e => e === 'busy', () => lookup), n => { mapped++; return n + 1; });
console.log(`retry built=${attempts}/${mapped}`);
const first = await E.runPromiseExit(p);
const second = await E.runPromiseExit(p);
console.log(`retry ran=${attempts}/${mapped} ${show(first)} ${show(second)}`);

const boom = new Error('boom');
const throws = (): never => { throw boom; };
const thrown = [E.sync(throws), E.suspend<number, never, never>(throws), E.map(E.succeed(1), throws),
  E.flatMap<number, never, never, number, never, never>(E.succeed(1), throws)];
console.log(`throws ${thrown.map(p => show(E.runSyncExit(p))).join('/')}`);
const reasons = [...C.interrupt().reasons, ...C.fail('busy').reasons, ...C.fail('later').reasons];
const left = E.failCause(C.fromReasons(reasons));
const typed = (e: string) => E.succeed(e === 'busy' ? 7 : -1);
const ok = E.succeed<number>;
const no = E.catchIf(left, e => e === 'later', typed);
console.log(`recorded ${show(E.runSyncExit(E.matchEffect(left, { onSuccess: ok, onFailure: typed })))} miss=${show(E.runSyncExit(no))}`);
const mixed = E.failCause(C.fromReasons([...reasons, ...C.die(boom).reasons]));
const recovered = E.matchEffect(mixed, { onSuccess: ok, onFailure: typed });
const mappedError = E.mapError(mixed, e => '?' + e);
const full = E.matchCauseEffect(mixed, { onSuccess: ok, onFailure: c => E.succeed(c.reasons.length) });
console.log(`mixed typed=${show(E.runSyncExit(recovered))} mapped=${show(E.runSyncExit(mappedError))} whole=${show(E.runSyncExit(full))}`);
let body = 0;
let closed = 0;
const program = E.onExit(E.flatMap(E.sync(() => ++body), () => mixed), () => E.sync(() => { closed++; }));
const cap = await E.runPromiseExit(E.exit(program));
if (cap._tag !== 'Success') throw new Error('capture did not succeed');
const replay = await E.runPromiseExit(cap.value);
console.log(`capture/replay ${show(cap.value)}/${show(replay)} body/release=${body}/${closed}`);

for (const mode of ['unmasked-return-success', 'unmasked-return-fail', 'unmasked-throw', 'masked-throw', 'pending-factory-throw']) {
  const gate = Promise.withResolvers<number>();
  const stop = new AbortController();
  const p = E.flatMap(E.promise(() => gate.promise), () => {
    if (mode === 'unmasked-return-fail' || mode === 'unmasked-return-success') {
      return E.suspend(() => {
        stop.abort();
        return mode === 'unmasked-return-fail' ? E.fail('unused') : E.succeed(7);
      });
    }
    if (mode === 'pending-factory-throw') {
      return E.uninterruptible(E.suspend(() => {
        stop.abort();
        return E.interruptibleMask<number, never, never>(throws);
      }));
    }
    const body = E.sync(() => { stop.abort(); throw boom; });
    return mode === 'masked-throw' ? E.uninterruptible(body) : body;
  });
  let released = '';
  const own = E.onExit(p, e => { released = show(e); return E.void; });
  const running = E.runPromiseExit(own, { signal: stop.signal });
  gate.resolve(1);
  const finished = await running;
  console.log(`${mode} release=${released} outer=${show(finished)}`);
}

class Missing {
  readonly code: string;
  constructor(code: string) { this.code = code; }
}
const primitive = C.combine(C.fail('missing'), C.fail('missing'));
const missing = C.fail(new Missing('missing'));
console.log(`combine primitive=${primitive.reasons.length} distinct-equal-fields=${C.combine(missing, C.fail(new Missing('missing'))).reasons.length} same-reason=${C.combine(missing, missing).reasons.length}`);

// The annotations express the signature distinction; Node only runs the values.
const source: E.Effect<number, string> = E.suspend(() => E.fail('missing'));
const handled: E.Effect<number> = E.matchEffect(source, { onSuccess: ok, onFailure: () => E.succeed(0) });
const replaced: E.Effect<number, number> = E.matchEffect(source, { onSuccess: ok, onFailure: e => E.fail(e.length) });
console.log(`matchEffect discharge=${show(E.runSyncExit(handled))} replace=${show(E.runSyncExit(replaced))}`);
