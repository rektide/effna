import assert from 'node:assert/strict';

export async function runReceiptReconcileReference(source: URL) {
  const [Cause, Clock, Context, Deferred, Duration, Effect, Scheduler] = await Promise.all(
    ['Cause', 'Clock', 'Context', 'Deferred', 'Duration', 'Effect', 'Scheduler']
      .map((name) => import(new URL(`${name}.ts`, source).href)),
  );

  for (const committed of [false, true]) {
    const id = committed ? 'receipt-reconcile-after-commit' : 'receipt-reconcile-before-commit';
    const trace: string[] = [];
    const note = (event: string) => trace.push(event);
    const beforeCommit = Deferred.makeUnsafe();
    const beforeAck = Deferred.makeUnsafe();
    const cleanup = Deferred.makeUnsafe();
    const timer = Deferred.makeUnsafe();
    const open = (gate: typeof timer) => assert.equal(Deferred.doneUnsafe(gate, Effect.void), true);

    // Only the clock is supplied by the driver. Effect.timeout chooses and
    // interrupts the loser and owns the wait through cleanup.
    let now = 0;
    let due: number | undefined;
    const nanos = () => BigInt(now) * 1_000_000n;
    const time = {
      currentTimeMillisUnsafe: () => now,
      currentTimeMillis: Effect.sync(() => now),
      currentTimeNanosUnsafe: nanos,
      currentTimeNanos: Effect.sync(nanos),
      monotonicTimeNanosUnsafe: nanos,
      sleep: (duration: Parameters<typeof Duration.toMillis>[0]) => Effect.gen(function* () {
        assert.equal(due, undefined);
        due = now + Duration.toMillis(duration);
        yield* Effect.ensuring(Deferred.await(timer), Effect.sync(() => { due = undefined; }));
      }),
    };
    const advanceTo = (ms: number) => {
      assert.ok(ms >= now);
      now = ms;
      if (due === undefined || due > now) return 0;
      open(timer);
      return 1;
    };
    const scheduled = new Set<() => void>();
    const scheduler = new Scheduler.MixedScheduler('sync', (task: () => void) => {
      scheduled.add(task);
      return () => { scheduled.delete(task); };
    });
    const drain = () => {
      for (const task of scheduled) {
        scheduled.delete(task);
        task();
      }
    };
    const runFork = Effect.runForkWith(Context.make(Scheduler.Scheduler, scheduler));

    const records = new Set<number>();
    let sends = 0;
    let writes = 0;
    let lookups = 0;
    let parked = '';
    let acknowledged = false;
    const send = Effect.sync(() => {
      const receipt = ++sends;
      note(`accepted:${receipt}`);
      return receipt;
    });
    const contains = (receipt: number) => Effect.sync(() => {
      lookups++;
      const present = records.has(receipt);
      note(`lookup:${receipt}:${present ? 'present' : 'absent'}`);
      return present;
    });
    const record = (receipt: number) => Effect.sync(() => {
      writes++;
      assert.ok(receipt >= 1 && receipt <= sends && !records.has(receipt), 'invalid or duplicate receipt');
      records.add(receipt);
      note(`committed:${receipt}`);
      return receipt;
    });
    const append = (receipt: number) => Effect.ensuring(Effect.gen(function* () {
      parked = 'commit';
      note(`commit:parked:${receipt}`);
      yield* Deferred.await(beforeCommit);
      const written = yield* record(receipt);
      parked = 'ack';
      note(`ack:parked:${receipt}`);
      yield* Deferred.await(beforeAck);
      acknowledged = true;
      note(`ack:${receipt}`);
      return written;
    }), Effect.gen(function* () {
      note('cleanup:waiting');
      yield* Deferred.await(cleanup);
      note('cleanup:finished');
    }));
    let accepted: number | undefined;
    const dispatch = Effect.flatMap(send, (receipt: number) => {
      accepted = receipt;
      return Effect.timeout(append(receipt), 10);
    });
    const delivery = runFork(Effect.provideService(dispatch, Clock.Clock, time));
    let exit: ReturnType<typeof delivery.pollUnsafe>;
    delivery.addObserver((result: NonNullable<typeof exit>) => { exit = result; note('observed'); });
    drain();
    assert.equal(parked, 'commit');
    assert.equal(due, 10);
    assert.equal(sends, 1);
    assert.equal(records.size, 0);
    assert.equal(advanceTo(9), 0);
    if (committed) {
      note('commit:open');
      open(beforeCommit);
      drain();
      assert.equal(parked, 'ack');
    }
    const entriesAtDeadline = committed ? 1 : 0;
    assert.equal(records.size, entriesAtDeadline);
    assert.equal(writes, entriesAtDeadline);
    assert.equal(delivery.pollUnsafe(), undefined);
    assert.equal(exit, undefined);

    note('deadline:advance');
    assert.equal(advanceTo(10), 1);
    drain();
    assert.equal(trace.at(-1), 'cleanup:waiting');
    note(`held:delivery=${delivery.pollUnsafe() !== undefined}:observer=${exit !== undefined}`);
    assert.equal(delivery.pollUnsafe(), undefined);
    assert.equal(exit, undefined);
    note(`late:open:${parked}`);
    open(committed ? beforeAck : beforeCommit);
    drain();
    assert.equal(writes, entriesAtDeadline);
    assert.equal(exit, undefined);
    note('cleanup:open');
    open(cleanup);
    drain();
    assert.equal(due, undefined);
    assert.equal(acknowledged, false);
    assert.equal(exit?._tag, 'Failure');
    const [reason] = exit.cause.reasons;
    assert.equal(exit.cause.reasons.length, 1);
    assert.ok(reason._tag === 'Fail' && Cause.isTimeoutError(reason.error));
    const native = [`Exit.${exit._tag}`, `${reason._tag}:TimeoutError:${reason.error.message}`];

    assert.equal(records.size, entriesAtDeadline);
    note(`records:at-timeout=${records.size}`);
    assert.ok(accepted !== undefined);
    // Effect's TimeoutError does not carry a receipt. This separate caller
    // policy uses the receipt retained from send, just as the Effna caller uses
    // the receipt in its JournalTimedOut. The timeout does not deduplicate.
    const repair = (receipt: number) => Effect.flatMap(contains(receipt), (present: boolean) =>
      present ? Effect.succeed(receipt) : record(receipt));
    for (const attempt of [1, 2]) {
      const receipt = Effect.runSync(repair(accepted));
      assert.equal(receipt, accepted);
      assert.deepEqual([...records], [accepted]);
      note(`repair:${attempt}:${receipt}`);
    }
    assert.equal(sends, 1);
    assert.equal(writes, 1);
    assert.equal(lookups, 2);
    note(`final:sends=${sends}:writes=${writes}:records=${records.size}:lookups=${lookups}`);
    console.log(`CONTRACT ${JSON.stringify({ id, outcome: { kind: 'failure', value: 'timeout' }, trace, native })}`);
  }
}
