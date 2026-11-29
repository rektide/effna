import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { runBaseReference } from './base-reference.ts';

const source = pathToFileURL(resolve(process.argv[2], 'packages/effect/src') + '/');
await runBaseReference(source);
const [Effect, Deferred, Fiber] = await Promise.all(
  ['Effect', 'Deferred', 'Fiber'].map((name) => import(new URL(`${name}.ts`, source).href)),
);

class Refused {
  reason: string;
  constructor(reason: string) { this.reason = reason; }
}

for (const scenario of ['success', 'refusal', 'interruption']) {
  const trace: string[] = [];
  const parked = Deferred.makeUnsafe<void>();
  const closing = Deferred.makeUnsafe<void>();
  const release = Deferred.makeUnsafe<void>();
  const send = Effect.scoped(Effect.gen(function* () {
    const mailer = yield* Effect.acquireRelease(
      Effect.sync(() => { trace.push('open:mailer'); return 'mailer'; }),
      (name: string) => Effect.gen(function* () {
        trace.push(`close:${name}`);
        yield* Deferred.succeed(closing, undefined);
        yield* Deferred.await(release);
        trace.push(`closed:${name}`);
      }),
    );
    trace.push(`send:${mailer}:ada`);
    if (scenario === 'refusal') return yield* Effect.fail(new Refused('mailbox-full'));
    if (scenario === 'interruption') {
      trace.push('parked');
      yield* Deferred.succeed(parked, undefined);
      return yield* Effect.never;
    }
    return 'receipt:7';
  }));

  const worker = Effect.runFork(send);
  let observed = false;
  const observation = new Promise<string[]>((done) => worker.addObserver((exit) => {
    observed = true;
    trace.push('observed');
    const native = [`Exit.${exit._tag}`];
    if (exit._tag === 'Success') native.push(exit.value);
    else for (const reason of exit.cause.reasons) {
      if (reason._tag === 'Fail' && reason.error instanceof Refused) native.push(`Fail:${reason.error.reason}`);
      else if (reason._tag === 'Interrupt') native.push(`Interrupt:${reason.fiberId}`);
      else native.push(reason._tag);
    }
    done(native);
  }));

  let cancelling;
  if (scenario === 'interruption') {
    await Effect.runPromise(Deferred.await(parked));
    trace.push('interrupt:request');
    cancelling = Effect.runFork(Fiber.interruptAs(worker, 23));
  }
  await Effect.runPromise(Deferred.await(closing));
  trace.push(`held:worker=${worker.pollUnsafe() !== undefined}:observer=${observed}`);
  trace.push('release:go');
  await Effect.runPromise(Deferred.succeed(release, undefined));
  const native = await observation;
  if (cancelling) await Effect.runPromise(Fiber.await(cancelling));
  console.log(`QUICKSTART ${JSON.stringify({ scenario, trace, native })}`);
}

// Semantic reference only: gates model the final read and close, not host I/O.
if (process.argv[3] === '--ndjson') for (const fault of [false, true]) {
  const trace: string[] = [];
  const parked = Deferred.makeUnsafe<void>();
  const draining = Deferred.makeUnsafe<void>();
  const finishRead = Deferred.makeUnsafe<void>();
  const closed = Deferred.makeUnsafe<void>();
  const finishRelease = Deferred.makeUnsafe<void>();
  const stop = new AbortController();
  const fd = {};
  const injected = new Error('close');
  const check = Effect.acquireUseRelease(Effect.succeed(fd), (input: object) => {
    assert.equal(input, fd);
    return Effect.onInterrupt(
      Effect.andThen(Deferred.succeed(parked, undefined), Effect.never),
      () => Effect.gen(function* () {
        yield* Deferred.succeed(draining, undefined);
        yield* Deferred.await(finishRead);
        trace.push('final read');
      }),
    );
  }, (input: object, used) => Effect.gen(function* () {
    assert.equal(input, fd);
    assert.equal(used._tag, 'Failure');
    assert.deepEqual(used.cause.reasons.map(r => r._tag), ['Interrupt']);
    trace.push('closed');
    yield* Deferred.succeed(closed, undefined);
    yield* Deferred.await(finishRelease);
    if (fault) throw injected;
  }));
  let observed = false;
  const result = Effect.runPromiseExit(check, { signal: stop.signal }).then(exit => {
    observed = true;
    trace.push('observed');
    return exit;
  });
  await Effect.runPromise(Deferred.await(parked));
  trace.push('stop');
  stop.abort();
  await Effect.runPromise(Deferred.await(draining));
  assert.deepEqual(trace, ['stop']);
  assert(!observed);
  await Effect.runPromise(Deferred.succeed(finishRead, undefined));
  await Effect.runPromise(Deferred.await(closed));
  assert(!observed);
  await Effect.runPromise(Deferred.succeed(finishRelease, undefined));
  const outcome = await result;
  assert.deepEqual(trace, ['stop', 'final read', 'closed', 'observed']);
  assert.equal(outcome._tag, 'Failure');
  const reasons = outcome.cause.reasons;
  assert.deepEqual(reasons.map(r => r._tag), fault ? ['Interrupt', 'Die'] : ['Interrupt']);
  if (fault) assert.equal(reasons[1].defect, injected);
  console.log(`BRACKET Effect 4.1.4: ${trace.join(' -> ')}: Interrupt${fault ? ', Die(close) (same Error)' : ''}`);
}
