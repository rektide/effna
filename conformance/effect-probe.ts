import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { runProgramReference } from './program-reference.ts';

// Load public modules from the exact checkout verified by the runner. The
// version on npm is not built from this commit.
const source = pathToFileURL(resolve(process.argv[2], 'packages/effect/src') + '/');
const [Effect, Schedule, Deferred, Fiber] = await Promise.all(
  ['Effect', 'Schedule', 'Deferred', 'Fiber'].map((name) => import(new URL(`${name}.ts`, source).href)),
);

type Answer = { _tag: 'Success'; success: string } | { _tag: 'Failure'; failure: string };

function report(id: string, result: Answer, trace: string[]) {
  const outcome = result._tag === 'Success'
    ? { kind: 'success', value: result.success }
    : { kind: 'failure', value: result.failure };
  reportOutcome(id, outcome, trace);
}

function reportOutcome(id: string, outcome: { kind: string; value: string }, trace: string[]) {
  console.log(`CONTRACT ${JSON.stringify({ id, outcome, trace })}`);
}

async function typedShortCircuit() {
  const trace: string[] = [];
  const first = Effect.flatMap(Effect.sync(() => trace.push('lookup')), () => Effect.fail('missing'));
  const program = Effect.flatMap(first, () => {
    trace.push('delivery');
    return Effect.succeed('sent');
  });
  report('typed-short-circuit', await Effect.runPromise(Effect.result(program)), trace);
}

async function retryExhaustion(recurrences: number) {
  const trace: string[] = [];
  let attempts = 0;
  const attempt = Effect.flatMap(Effect.sync(() => {
    const number = ++attempts;
    trace.push(`attempt:${number}`);
    return number;
  }), (number: number) => Effect.fail(`busy:${number}`));
  const program = Effect.retry(attempt, Schedule.recurs(recurrences));
  report('retry-exhaustion', await Effect.runPromise(Effect.result(program)), trace);
}

async function scopeClose() {
  const trace: string[] = [];
  const hold = (name: string) => Effect.acquireRelease(
    Effect.sync(() => {
      trace.push(`open:${name}`);
      return name;
    }),
    (resource: string) => Effect.gen(function* () {
      trace.push(`close:${resource}`);
      yield* Effect.yieldNow;
      trace.push(`closed:${resource}`);
    }),
  );
  const program = Effect.scoped(Effect.gen(function* () {
    yield* hold('socket');
    yield* hold('session');
    trace.push('body');
    return 'used';
  }));
  const result = await Effect.runPromise(Effect.result(program));
  trace.push('observed');
  report('scope-close', result, trace);
}

type Reason = { _tag: 'Fail'; error: unknown } | { _tag: 'Die'; defect: unknown } | { _tag: 'Interrupt' };
type CleanupExit = { _tag: 'Success'; value: string } | { _tag: 'Failure'; cause: { reasons: readonly Reason[] } };

function assertReasons(exit: CleanupExit, expected: ReadonlyArray<readonly ['Fail' | 'Die', unknown]>, at: string) {
  assert(exit._tag === 'Failure', `${at}: expected a failed Exit`);
  const reasons = exit.cause.reasons;
  assert.equal(reasons.length, expected.length, at);
  for (const [i, [tag, value]] of expected.entries()) {
    const reason = reasons[i];
    assert(reason._tag !== 'Interrupt', `${at}: unexpected interruption`);
    assert.equal(reason._tag, tag, `${at}: reason ${i}`);
    assert.equal(reason._tag === 'Fail' ? reason.error : reason.defect, value, `${at}: payload ${i}`);
  }
  return reasons;
}

async function cleanupExit(mode: 'throw' | 'gated' | 'success-throw' | 'err-clean') {
  const id = `scope-cleanup-${mode}`;
  const trace: string[] = [];
  const bodyMarker = 'body-marker';
  const successMarker = 'body-value';
  const cleanupMarker = new Error('cleanup-marker');
  const bodySucceeds = mode === 'success-throw';
  const cleanupSucceeds = mode === 'err-clean';
  const gate = Deferred.makeUnsafe();
  let innerCalls = 0;
  let outerCalls = 0;
  let cleanupSettling = false;
  const expected: Array<readonly ['Fail' | 'Die', unknown]> = [];
  if (!bodySucceeds) expected.push([cleanupSucceeds ? 'Fail' : 'Die', bodyMarker]);
  if (!cleanupSucceeds) expected.push(['Die', cleanupMarker]);

  const body = Effect.suspend(() => {
    trace.push('body');
    return bodySucceeds ? Effect.succeed(successMarker) : Effect.fail(bodyMarker);
  });
  const inner = Effect.onExit(body, (exit: CleanupExit) => {
    innerCalls += 1;
    if (bodySucceeds) {
      assert(exit._tag === 'Success', `${id}: inner expected success`);
      assert.equal(exit.value, successMarker, id);
      trace.push(`inner:ok:${exit.value}`);
    } else {
      const [reason] = assertReasons(exit, [['Fail', bodyMarker]], `${id}: inner`);
      assert(reason._tag === 'Fail');
      trace.push(`inner:err:${reason.error}`);
    }
    if (mode === 'gated') {
      return Effect.gen(function* () {
        trace.push('cleanup:wait');
        yield* Deferred.await(gate);
        trace.push('cleanup:defect');
        cleanupSettling = true;
        return yield* Effect.die(cleanupMarker);
      });
    }
    if (cleanupSucceeds) {
      return Effect.sync(() => { trace.push('cleanup:ok'); cleanupSettling = true; });
    }
    trace.push('cleanup:throw');
    cleanupSettling = true;
    throw cleanupMarker;
  });
  const wrapped = Effect.onExit(inner, (exit: CleanupExit) => Effect.sync(() => {
    outerCalls += 1;
    assert.equal(cleanupSettling, true, `${id}: outer ran before cleanup settled`);
    const reasons = assertReasons(exit, expected, `${id}: outer`);
    for (const reason of reasons) {
      if (reason._tag === 'Fail') trace.push(`outer:err:${reason.error}`);
      else if (reason._tag === 'Die' && reason.defect instanceof Error) trace.push(`outer:defect:${reason.defect.message}`);
      else if (reason._tag === 'Die') trace.push(`outer:err:${reason.defect}`);
    }
  }));

  const fiber = Effect.runFork(wrapped);
  if (mode === 'gated') {
    assert.deepEqual(trace, ['body', `inner:err:${bodyMarker}`, 'cleanup:wait'], id);
    assert.equal(outerCalls, 0, id);
    assert.equal(fiber.pollUnsafe(), undefined, id);
    trace.push('gate:open');
    assert.equal(Deferred.doneUnsafe(gate, Effect.void), true, id);
  }
  const exit = await Effect.runPromise(Fiber.await(fiber));
  const [first] = assertReasons(exit, expected, `${id}: caller`);
  assert.equal(innerCalls, 1, id);
  assert.equal(outerCalls, 1, id);
  trace.push('observed');
  reportOutcome(id, { kind: 'failure', value: first._tag === 'Fail' ? String(first.error) : 'defect' }, trace);
}

await typedShortCircuit();
await retryExhaustion(process.argv[3] === '--negative-control' ? 1 : 2);
await scopeClose();
for (const mode of ['throw', 'gated', 'success-throw', 'err-clean'] as const) await cleanupExit(mode);
await runProgramReference(source);
