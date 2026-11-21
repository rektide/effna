import assert from 'node:assert/strict';

export async function runNoticeQueueReference(source: URL) {
  const [Cause, Deferred, Effect, Fiber, Queue] = await Promise.all(
    ['Cause', 'Deferred', 'Effect', 'Fiber', 'Queue'].map((name) => import(new URL(`${name}.ts`, source).href)),
  );
  for (const ending of [true, false]) {
    const id = ending ? 'notice-queue-end' : 'notice-queue-shutdown';
    const trace: string[] = [];
    const queue = Effect.runSync(Queue.bounded(1));
    const offer = (notice: string) => Queue.offer(queue, notice);
    const enteredAda = Deferred.makeUnsafe();
    const releaseAda = Deferred.makeUnsafe();
    let inFlight: string | undefined;
    let delivered = '';
    let receipts = 0;

    const first = Effect.runSync(offer('ada'));
    trace.push(`offer:ada:${first}`);
    assert.equal(first, true);
    const second = Effect.runFork(offer('ben'));
    assert.equal(second.pollUnsafe(), undefined, 'Ben must wait for a slot');
    trace.push('offer:ben:pending');

    // The actual take owns the handoff; the independent delivery gate keeps
    // the worker from taking anything else until after the shutdown decision.
    const worker = Effect.runFork(Effect.gen(function* () {
      while (true) {
        const notice: string = yield* Queue.take(queue);
        inFlight = notice;
        trace.push(`take:${notice}`);
        if (notice === 'ada') {
          yield* Deferred.succeed(enteredAda, undefined);
          yield* Deferred.await(releaseAda);
        }
        delivered += `${notice};`;
        receipts++;
        trace.push(`delivered:${notice}`);
        inFlight = undefined;
      }
    }));
    await Effect.runPromise(Deferred.await(enteredAda));
    const buffered = await Effect.runPromise(Fiber.join(second));
    trace.push(`offer:ben:${buffered}`);
    assert.equal(buffered, true);
    const third = Effect.runFork(offer('cy'));
    assert.equal(third.pollUnsafe(), undefined);
    assert.equal(inFlight, 'ada');
    assert.equal(delivered, '');
    trace.push('offer:cy:pending');
    const stopped = Effect.runSync(ending ? Queue.end(queue) : Queue.shutdown(queue));
    trace.push(`close:${stopped}`);
    assert.equal(stopped, true);
    const late = Effect.runSync(offer('dee'));
    trace.push(`offer:dee:${late}`);
    assert.equal(worker.pollUnsafe(), undefined);
    assert.equal(inFlight, 'ada');
    assert.equal(delivered, '');
    trace.push(`held:in-flight=${inFlight}:delivered=${delivered}:worker=${worker.pollUnsafe() !== undefined}`);
    if (ending) {
      assert.equal(third.pollUnsafe(), undefined, 'end still needs a free slot to admit Cy');
      trace.push('offer:cy:still-pending');
    } else {
      trace.push(`offer:cy:${await Effect.runPromise(Fiber.join(third))}`);
    }
    trace.push('delivery:release-ada');
    Effect.runSync(Deferred.succeed(releaseAda, undefined));
    const exit = await Effect.runPromise(Fiber.await(worker));
    if (ending) trace.push(`offer:cy:${await Effect.runPromise(Fiber.join(third))}`);
    trace.push(`receipts:${receipts}`);

    // The worker has no failure source besides Queue.take, so this is the
    // terminal take's native Exit. Do not catch and replace its cause.
    const native = [`Exit.${exit._tag}`];
    if (exit._tag === 'Failure') {
      for (const reason of exit.cause.reasons) {
        if (reason._tag === 'Fail') native.push(Cause.isDone(reason.error) ? 'Fail:Done' : `Fail:${reason.error}`);
        else if (reason._tag === 'Interrupt') native.push(`Interrupt:${reason.fiberId}`);
        else native.push(`Die:${reason.defect}`);
      }
    }
    console.log(`CONTRACT ${JSON.stringify({ id, outcome: { kind: 'success', value: 'settled' }, trace, native })}`);
  }
}
