import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = pathToFileURL(resolve(process.argv[2], 'packages/effect/src') + '/');
const E = await import(new URL('Effect.ts', root).href);
const F = await import(new URL('Fiber.ts', root).href);
let p = E.succeed(0);
for (let i = 0; i < 100_000; i++) p = E.map(p, (x: number) => x + 1);
assert.equal(E.runSync(p), 100_000);
console.log('runSync:100000');

const trace: string[] = [];
const entered = Promise.withResolvers<void>();
const closing = Promise.withResolvers<void>();
const release = Promise.withResolvers<void>();
const broken = new Error('close');
const held = E.acquireRelease(E.succeed('socket'), () => E.gen(function* () {
  closing.resolve();
  yield* E.promise(() => release.promise);
  return yield* E.die(broken);
}));
const scoped = E.scoped(E.gen(function* () {
  yield* held;
  entered.resolve();
  return yield* E.never;
}));
const fiber = E.runFork(E.onExit(scoped, (exit: any) => E.sync(() => {
  trace.push('outer:' + exit.cause.reasons.map((r: any) => r._tag).join(','));
})));
await entered.promise;
const stop = E.runPromise(F.interrupt(fiber));
await closing.promise;
assert.deepEqual(trace, []);
assert.equal(fiber.pollUnsafe(), undefined);
release.resolve();
const exit = await E.runPromise(F.await(fiber));
await stop;
assert.equal(exit.cause.reasons[1].defect, broken);
trace.push('observer:' + exit.cause.reasons.map((r: any) => r._tag).join(','));
assert.deepEqual(trace, ['outer:Interrupt,Die', 'observer:Interrupt,Die']);
console.log('pending during release; ' + trace.join('; '));

// Throw while constructing the finalizer, not from the Effect it returns.
let interrupted = false;
const thrown = E.runSyncExit(E.onInterrupt(E.onExit(E.interrupt, () => { throw broken; }),
  () => E.sync(() => { interrupted = true; })));
assert.equal(interrupted, true);
assert.deepEqual(thrown.cause.reasons.map((r: any) => r._tag), ['Interrupt', 'Die']);
console.log('throwing onExit callback: outer onInterrupt ran; observer:Interrupt,Die');
