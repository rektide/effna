import assert from 'node:assert/strict';

type Service = { marker: string };
type Reason = { _tag: 'Die'; defect: unknown } | { _tag: 'Fail'; error: unknown } | { _tag: 'Interrupt' };
type Exit = { _tag: 'Success'; value: unknown } | { _tag: 'Failure'; cause: { reasons: readonly Reason[] } };

export async function runManagedReference(source: URL) {
  const [Context, Deferred, Effect, Fiber, Layer, ManagedRuntime] = await Promise.all(
    ['Context', 'Deferred', 'Effect', 'Fiber', 'Layer', 'ManagedRuntime'].map((name) => import(new URL(`${name}.ts`, source).href)),
  );
  const id = 'managed-disposal-fault';
  const trace: string[] = [];
  const native: string[] = [];
  const marker = new Error('release-marker');
  const service: Service = { marker: 'shared-service' };
  const Service = Context.Service('ConformanceManagedService');
  const entered = Deferred.makeUnsafe();
  const releasing = Deferred.makeUnsafe();
  const releaseGate = Deferred.makeUnsafe();
  const layer = Layer.effect(Service, Effect.acquireRelease(Effect.sync(() => {
    trace.push('layer:build');
    return service;
  }), (issued: Service) => Effect.gen(function* () {
    assert.equal(issued, service);
    trace.push('layer:releasing');
    yield* Deferred.succeed(releasing, undefined);
    yield* Deferred.await(releaseGate);
    trace.push('layer:died');
    return yield* Effect.die(marker);
  })));
  const runtime = ManagedRuntime.make(layer);
  const worker = runtime.runFork(Effect.gen(function* () {
    const issued = yield* Service;
    trace.push(`worker:${issued.marker}`);
    yield* Deferred.succeed(entered, undefined);
    return yield* Effect.never;
  }));
  await Effect.runPromise(Deferred.await(entered));

  function record(at: string, exit: Exit) {
    native.push(`${at}:Exit.${exit._tag}`);
    if (exit._tag === 'Success') {
      assert.equal(exit.value, undefined, `${at}: expected a void result`);
      native.push(`${at}:value:undefined`);
      return;
    }
    for (const reason of exit.cause.reasons) {
      if (reason._tag === 'Interrupt') native.push(`${at}:Interrupt`);
      else if (reason._tag === 'Fail') native.push(`${at}:Fail:${reason.error}`);
      else if (typeof reason.defect === 'string') native.push(`${at}:Die:String(${reason.defect})`);
      else {
        assert.equal(reason.defect, marker, `${at}: expected the exact release error`);
        native.push(`${at}:Die:Error(${marker.message})`);
      }
    }
  }
  const denied = Effect.flatMap(Service, () => Effect.sync(() => { trace.push('late:ran'); }));
  const dispose = (at: string) => Effect.runFork(Effect.andThen(Effect.sync(() => { trace.push(`${at}:start`); }), runtime.disposeEffect));
  const first = dispose('first');
  await Effect.runPromise(Deferred.await(releasing));
  const workerExit = worker.pollUnsafe();
  assert(workerExit, `${id}: layer release started before the worker settled`);
  record('worker', workerExit);
  const overlap = dispose('overlap');
  record('late:during', await runtime.runPromiseExit(denied));
  assert(trace.includes('overlap:start') && !first.pollUnsafe() && !overlap.pollUnsafe(),
    `${id}: both disposals must already be waiting before release`);
  trace.push('gate:open');
  assert.equal(Deferred.doneUnsafe(releaseGate, Effect.void), true);
  const [firstExit, overlapExit] = await Promise.all([first, overlap].map((fiber) => Effect.runPromise(Fiber.await(fiber))));
  trace.push('disposers:observed');
  record('first', firstExit);
  record('overlap', overlapExit);
  record('later', await Effect.runPromise(Effect.exit(runtime.disposeEffect)));
  record('late:after', await runtime.runPromiseExit(denied));
  const outcome = { kind: firstExit._tag === 'Failure' ? 'failure' : 'success', value: firstExit._tag };
  console.log(`CONTRACT ${JSON.stringify({ id, outcome, trace, native })}`);
}
