import assert from 'node:assert/strict';

export async function runJournalDeadlineReference(source: URL) {
  const [Cause, Clock, Context, Deferred, Duration, Effect, Fiber, Scheduler] = await Promise.all(
    ['Cause', 'Clock', 'Context', 'Deferred', 'Duration', 'Effect', 'Fiber', 'Scheduler']
      .map((name) => import(new URL(`${name}.ts`, source).href)),
  );
  for (const deadlineFirst of [true, false]) {
    const id = deadlineFirst ? 'journal-deadline' : 'journal-deadline-caller-cancel';
    const trace: string[] = [];
    const native: string[] = [];
    const note = (event: string) => trace.push(event);
    const write = Deferred.makeUnsafe();
    const cleanup = Deferred.makeUnsafe();
    const wake = Deferred.makeUnsafe();
    let now = 0;
    let due: number | undefined;
    const advanceTo = (ms: number) => {
      assert.ok(ms >= now);
      now = ms;
      if (due === undefined || due > now) return 0;
      assert.equal(Deferred.doneUnsafe(wake, Effect.void), true);
      return 1;
    };
    // Inject only a clock. The upstream timeout, race, and interrupt are real.
    const nanos = () => BigInt(now) * 1_000_000n;
    const clock = {
      currentTimeMillisUnsafe: () => now,
      currentTimeMillis: Effect.sync(() => now),
      currentTimeNanosUnsafe: nanos,
      currentTimeNanos: Effect.sync(nanos),
      monotonicTimeNanosUnsafe: nanos,
      sleep: (duration: Parameters<typeof Duration.toMillis>[0]) => Effect.gen(function* () {
        assert.equal(due, undefined);
        due = now + Duration.toMillis(duration);
        yield* Effect.ensuring(Deferred.await(wake), Effect.sync(() => { due = undefined; }));
      }),
    };
    // Drain Effect's scheduled work without making wall time part of either cut.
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

    let accepted = 0;
    let recorded = 0;
    let cleans = 0;
    const send = Effect.sync(() => {
      const receipt = ++accepted;
      note(`accepted:${receipt}`);
      return receipt;
    });
    const record = (receipt: number) => Effect.sync(() => {
      assert.ok(receipt > recorded && receipt <= accepted, 'invalid receipt');
      return recorded = receipt;
    });
    const append = (receipt: number) => Effect.ensuring(Effect.gen(function* () {
      note(`parked:${receipt}`);
      yield* Deferred.await(write);
      return yield* record(receipt);
    }), Effect.gen(function* () {
      note('cleaning');
      yield* Deferred.await(cleanup);
      cleans++;
      note('cleaned');
    }));
    let sentReceipt: number | undefined;
    const dispatch = Effect.flatMap(send, (receipt: number) => {
      sentReceipt = receipt;
      return Effect.timeout(append(receipt), 10);
    });
    const worker = runFork(Effect.provideService(dispatch, Clock.Clock, clock));
    let exit: ReturnType<typeof worker.pollUnsafe>;
    worker.addObserver((result: NonNullable<typeof exit>) => { exit = result; note('observed'); });
    drain();
    assert.equal(due, 10);
    assert.equal(trace.at(-1), 'parked:1');
    note(`clock:9:woke=${advanceTo(9)}`);
    drain();
    note(`before:worker=${worker.pollUnsafe() !== undefined}:observer=${exit !== undefined}`);
    let cancelling;
    if (deadlineFirst) {
      note('clock:10:advance');
      assert.equal(advanceTo(10), 1);
    } else {
      note(`cancel:at=${now}`);
      cancelling = runFork(Fiber.interruptAs(worker, 23));
    }
    drain();
    note(`held:worker=${worker.pollUnsafe() !== undefined}:observer=${exit !== undefined}:cleanups=${cleans}`);
    note('write:open');
    assert.equal(Deferred.doneUnsafe(write, Effect.void), true);
    drain();
    note(`late-write:recorded=${recorded}:worker=${worker.pollUnsafe() !== undefined}:observer=${exit !== undefined}`);
    note('cleanup:open');
    assert.equal(Deferred.doneUnsafe(cleanup, Effect.void), true);
    drain();
    assert.ok(exit !== undefined, 'observer did not settle after cleanup');
    if (cancelling) assert.equal(cancelling.pollUnsafe()?._tag, 'Success');
    assert.equal(due, undefined);
    if (!deadlineFirst) note(`clock:10:woke=${advanceTo(10)}`);
    note(`settled:recorded=${recorded}`);

    let value = 'unexpected exit';
    native.push(`Exit.${exit._tag}`);
    if (exit._tag === 'Failure') {
      for (const reason of exit.cause.reasons) {
        if (reason._tag === 'Fail' && Cause.isTimeoutError(reason.error)) {
          native.push(`Fail:TimeoutError:${reason.error.message}`);
        } else if (reason._tag === 'Interrupt') {
          native.push(`Interrupt:${reason.fiberId}`);
        } else {
          native.push(reason._tag);
        }
      }
      const [only] = exit.cause.reasons;
      if (exit.cause.reasons.length === 1 && only._tag === 'Interrupt') value = 'interrupted';
      if (exit.cause.reasons.length === 1 && only._tag === 'Fail' && Cause.isTimeoutError(only.error)) {
        value = 'timeout';
        // Application policy, not an upstream timeout payload: retain the
        // receipt from send and use it to repair only the journal.
        assert.ok(sentReceipt !== undefined);
        note(`repair:receipt=${sentReceipt}`);
        note(`repaired:${Effect.runSync(record(sentReceipt))}`);
      }
    }
    note(`final:accepted=${accepted}:recorded=${recorded}:cleanups=${cleans}`);
    console.log(`CONTRACT ${JSON.stringify({ id, outcome: { kind: exit._tag === 'Success' ? 'success' : 'failure', value }, trace, native })}`);
  }
}
