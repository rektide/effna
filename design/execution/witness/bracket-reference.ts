// From the repo root: node design/execution/witness/bracket-reference.ts [checkout]
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const checkout = resolve(process.argv[2] ?? process.env.EFFECT_CHECKOUT ?? 'conformance/.deps/effect');
const git = (...args: string[]) => execFileSync('git', ['-C', checkout, ...args], { encoding: 'utf8' }).trim();
assert.equal(git('rev-parse', 'HEAD'), '82904fe2d693f175e1cad7e0d755d6538ae8490a');
assert.equal(git('status', '--porcelain'), '');
const E = await import(pathToFileURL(resolve(checkout, 'packages/effect/src/Effect.ts')).href);
type Reason = { _tag: 'Fail'; error: unknown } | { _tag: 'Die'; defect: unknown } | { _tag: 'Interrupt' };
type Exit = { _tag: 'Success'; value: unknown } | { _tag: 'Failure'; cause: { reasons: Reason[] } };
function show(x: Exit): string {
  if (x._tag === 'Success') return `ok:${x.value}`;
  return x.cause.reasons.map(r => r._tag === 'Fail' ? `fail:${r.error}` : r._tag === 'Die' ? `die:${r.defect}` : 'interrupt').join('+');
}

// A registered callback is a held gate. Resume directly: these tiny effects
// run to their next gate/exit inline; no clock, sleeps or microtask counts.
function gate() {
  let open: (() => void) | undefined;
  const wait = E.callback((resume: (v: unknown) => void) => { open = () => resume(E.void); });
  return { wait, open: () => { assert.ok(open); open(); } };
}

type Cut = 'none' | 'acquire' | 'use' | 'release';
type Mode = 'ok' | 'open-fail' | 'build-throw' | 'use-fail' | 'immediate-fail' | 'close-fail' | 'both-fail' | 'both-mixed' | 'close-throw';
async function check(cut: Cut, mode: Mode, want: string, releaseExit?: string, nested = false) {
  const a = gate(), u = gate(), r = gate();
  const events: string[] = [];
  const stop = new AbortController();
  const p = E.acquireUseRelease(
    E.andThen(a.wait, () => mode === 'open-fail' ? E.fail('open') : E.succeed(7)),
    (resource: number) => {
      assert.equal(resource, 7); events.push('factory');
      if (mode === 'build-throw') throw 'build';
      if (mode === 'immediate-fail') return E.fail('unrun');
      return E.suspend(() => {
        events.push('body');
        return E.andThen(u.wait, () => ['use-fail', 'both-fail', 'both-mixed'].includes(mode) ? E.fail('read') : E.succeed(42));
      });
    },
    (resource: number, x: Exit) => {
      assert.equal(resource, 7); events.push(`release:${show(x)}`);
      if (mode === 'close-throw') throw 'close';
      return E.andThen(r.wait, () => {
        events.push('closed');
        if (mode === 'both-mixed') return E.die('close');
        return ['both-fail', 'close-fail'].includes(mode) ? E.fail('close') : E.void;
      });
    });
  // The outer finalizer is a mask publicly expressible in Effna, too.
  let target!: { pollUnsafe(): Exit | undefined };
  const result = E.runPromiseExit(nested ? E.onExit(E.void, () => p) : p, {
    signal: stop.signal, onFiberStart: (fiber: typeof target) => { target = fiber; }
  });
  const pending = () => assert.equal(target.pollUnsafe(), undefined);
  const interrupt = () => { pending(); stop.abort(); };
  if (cut === 'acquire') { interrupt(); pending(); }
  assert.deepEqual(events, []); a.open();
  const gotResource = mode !== 'open-fail';
  const bodyRuns = gotResource && mode !== 'build-throw' && mode !== 'immediate-fail' && (cut !== 'acquire' || nested);
  if (bodyRuns) {
    assert.deepEqual(events, ['factory', 'body']);
    if (cut === 'use') interrupt(); else u.open();
  }
  const before = [...(gotResource ? ['factory'] : []), ...(bodyRuns ? ['body'] : []), ...(releaseExit ? [`release:${releaseExit}`] : [])];
  assert.deepEqual(events, before);
  if (gotResource && mode !== 'close-throw') {
    pending(); if (cut === 'release') { interrupt(); pending(); } r.open();
    assert.deepEqual(events, [...before, 'closed']);
  }
  const exit = target.pollUnsafe(); assert.ok(exit); assert.equal(show(exit), want);
  assert.equal(await result, exit);
  console.log(`${nested ? 'nested/' : ''}${cut}/${mode}: ${[...events, want].join(' -> ')}`);
}

await check('none', 'ok', 'ok:42', 'ok:42');
await check('none', 'open-fail', 'fail:open');
await check('acquire', 'open-fail', 'fail:open+interrupt');
await check('acquire', 'ok', 'interrupt', 'interrupt');
await check('acquire', 'immediate-fail', 'interrupt', 'interrupt');
await check('acquire', 'ok', 'interrupt', 'ok:42', true);
await check('none', 'build-throw', 'die:build', 'die:build');
await check('acquire', 'build-throw', 'die:build+interrupt', 'die:build');
await check('use', 'ok', 'interrupt', 'interrupt');
await check('use', 'close-throw', 'interrupt+die:close', 'interrupt');
await check('release', 'ok', 'interrupt', 'ok:42');
await check('none', 'use-fail', 'fail:read', 'fail:read');
await check('none', 'close-fail', 'fail:close', 'ok:42');
await check('none', 'both-fail', 'fail:read+fail:close', 'fail:read');
await check('release', 'both-mixed', 'die:read+die:close+interrupt', 'fail:read');
