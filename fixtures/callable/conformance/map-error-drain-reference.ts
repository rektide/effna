import assert from 'node:assert/strict';

export async function runMapErrorDrainReference(source: URL) {
  const [Effect, Deferred, Fiber] = await Promise.all(
    ['Effect', 'Deferred', 'Fiber'].map((name) => import(new URL(`${name}.ts`, source).href)),
  );
  const trace: string[] = [];
  const native: string[] = [];
  for (const mode of ['direct', 'mapped']) {
    const note = (event: string) => trace.push(`${mode}:${event}`);
    const block = Deferred.makeUnsafe<number, string>();
    const gate = Deferred.makeUnsafe();
    let open = true;
    let releases = 0;
    let translations = 0;
    const journal = (receipt: number) => Effect.ensuring(
      Effect.andThen(Effect.sync(() => note('parked')), Deferred.await(block)),
      Effect.gen(function* () {
        note('cleaning');
        yield* Deferred.await(gate);
        note(open ? `flushed:${receipt}` : `lost-receipt:${receipt}`);
      }),
    );
    const outbox = Effect.sync(() => {
      note('accepted:7');
      return 7;
    });
    const worker = Effect.runFork(Effect.scoped(Effect.gen(function* () {
      const append = yield* Effect.acquireRelease(Effect.succeed(journal), () => Effect.sync(() => {
        open = false;
        releases++;
        note('disconnected');
      }));
      const deliver = Effect.flatMap(outbox, append);
      return yield* (mode === 'direct' ? deliver : Effect.mapError(deliver, (error: string) => {
        translations++;
        return `delivery:${error}`;
      }));
    })));
    let observed = false;
    const observation = new Promise<void>((resolve) => worker.addObserver((exit) => {
      observed = true;
      note('observed');
      native.push(`${mode}:Exit.${exit._tag}`);
      if (exit._tag === 'Failure') for (const reason of exit.cause.reasons) {
        native.push(`${mode}:${reason._tag}${reason._tag === 'Interrupt' ? `:${reason.fiberId}` : ''}`);
      }
      resolve();
    }));

    assert.equal(trace.at(-1), `${mode}:parked`);
    note('cancel:request');
    const cancelling = Effect.runFork(Fiber.interruptAs(worker, 23));
    note(`held:worker=${worker.pollUnsafe() !== undefined}:observer=${observed}:releases=${releases}:translations=${translations}`);
    note('gate:open');
    assert.equal(Deferred.doneUnsafe(gate, Effect.void), true);
    await observation;
    await Effect.runPromise(Fiber.await(cancelling));
    note(`final:releases=${releases}:translations=${translations}`);
  }
  const interrupted = native.length === 4 && native.every((event, i) =>
    event.endsWith(i % 2 === 0 ? ':Exit.Failure' : ':Interrupt:23'));
  console.log(`CONTRACT ${JSON.stringify({
    id: 'map-error-drain',
    outcome: { kind: 'failure', value: interrupted ? 'interrupted' : 'unexpected exit' },
    trace, native,
  })}`);
}
