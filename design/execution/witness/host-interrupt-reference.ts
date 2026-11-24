// Run from the repository root: node design/execution/witness/host-interrupt-reference.ts
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const checkout = resolve(process.argv[2] ?? process.env.EFFECT_CHECKOUT ?? 'conformance/.deps/effect');
const git = (...args: string[]) => execFileSync('git', ['-C', checkout, ...args], { encoding: 'utf8' }).trim();
assert.equal(git('rev-parse', 'HEAD'), '82904fe2d693f175e1cad7e0d755d6538ae8490a');
assert.equal(git('status', '--porcelain', '--', 'packages/effect'), '');
const E = await import(pathToFileURL(resolve(checkout, 'packages/effect/src/Effect.ts')).href);
type Answer = { _tag: 'Success'; value: unknown } | { _tag: 'Failure'; cause: { reasons: { _tag: string }[] } };
function interrupted(exit: Answer) {
  assert.equal(exit._tag, 'Failure');
  assert.deepEqual(exit.cause.reasons.map(r => r._tag), ['Interrupt']);
}

// Issue completion and external abort in the same JS stack, after registration.
// The difference under test is which primitive receives the producer's completion.
{
  const stop = new AbortController();
  let offer: (() => void) | undefined;
  const result = E.runPromiseExit(E.callback((resume: (value: unknown) => void) => {
    offer = () => resume(E.succeed(42));
  }), { signal: stop.signal });
  assert.ok(offer);
  offer(); stop.abort();
  const exit = await result;
  assert.equal(exit._tag, 'Success'); assert.equal(exit.value, 42);
  console.log('callback: resume(42); abort() => Success(42)');
}
{
  const stop = new AbortController();
  const host = Promise.withResolvers<number>();
  const result = E.runPromiseExit(E.promise(() => host.promise), { signal: stop.signal });
  host.resolve(42); stop.abort();
  interrupted(await result);
  console.log('promise: resolve(42); abort() => Interrupt');
}

// A Promise factory accepting a signal is notified. Notification is not an
// acknowledgement that foreign work has finished using a resource.
{
  const stop = new AbortController();
  const gate = Promise.withResolvers<void>();
  const trace: string[] = [];
  const work = gate.promise.then(() => trace.push('foreign work finished'));
  const result = E.runPromiseExit(E.promise((signal: AbortSignal) => {
    signal.addEventListener('abort', () => trace.push('abort received'), { once: true });
    return work;
  }), { signal: stop.signal });
  stop.abort(); interrupted(await result); trace.push('fiber exited');
  assert.deepEqual(trace, ['abort received', 'fiber exited']);
  gate.resolve(); await work;
  assert.deepEqual(trace, ['abort received', 'fiber exited', 'foreign work finished']);
  console.log('promise with delayed foreign settlement:', trace.join(' -> '));
}

// Return the cleanup as an Effect. The fiber waits for it, and an ordinary
// JS adapter awaiting the runner cannot enter its finally before that drain.
{
  const stop = new AbortController();
  const closing = Promise.withResolvers<void>();
  const gate = Promise.withResolvers<void>();
  const trace: string[] = [];
  const program = E.callback(() => E.promise(async () => {
    trace.push('cleanup entered'); closing.resolve();
    await gate.promise; trace.push('cleanup finished');
  }));
  async function adapter() {
    try { return await E.runPromiseExit(program, { signal: stop.signal }); }
    finally { trace.push('adapter finally'); }
  }
  const result = adapter();
  stop.abort(); await closing.promise;
  assert.deepEqual(trace, ['cleanup entered']);
  gate.resolve(); interrupted(await result);
  assert.deepEqual(trace, ['cleanup entered', 'cleanup finished', 'adapter finally']);
  console.log('callback with cleanup Effect:', trace.join(' -> '));
}
