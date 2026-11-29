import assert from 'node:assert/strict';

type Reason = { _tag: 'Fail'; error: unknown } | { _tag: 'Die'; defect: unknown } |
  { _tag: 'Interrupt'; fiberId: number | undefined };
type Exit = { _tag: 'Success'; value: unknown } | { _tag: 'Failure'; cause: { reasons: readonly Reason[] } };

export async function runCleanupReference(source: URL) {
  const [Effect, Deferred, Fiber] = await Promise.all(
    ['Effect', 'Deferred', 'Fiber'].map((name) => import(new URL(`${name}.ts`, source).href)),
  );
  for (const mode of ['throw', 'gated', 'success-throw', 'err-clean', 'interrupt-throw', 'late-interrupt']) {
    const id = `scope-cleanup-${mode}`;
    const trace: string[] = [];
    const native: string[] = [];
    const cleanup = new Error('cleanup-marker');
    const interruptor = 23;
    const early = mode === 'interrupt-throw';
    const late = mode === 'late-interrupt';
    const gated = mode === 'gated' || early || late;
    const gate = Deferred.makeUnsafe();

    function payload(value: unknown) {
      if (typeof value === 'string') return value;
      assert.equal(value, cleanup, `${id}: expected the exact cleanup error`);
      return `Error(${cleanup.message})`;
    }

    function record(at: string, exit: Exit) {
      native.push(`${at}:Exit.${exit._tag}`);
      if (exit._tag === 'Success') native.push(`${at}:value:${payload(exit.value)}`);
      else for (const reason of exit.cause.reasons) {
        const value = reason._tag === 'Interrupt' ? reason.fiberId :
          payload(reason._tag === 'Fail' ? reason.error : reason.defect);
        native.push(`${at}:${reason._tag}:${value}`);
      }
    }

    const body = Effect.suspend(() => {
      trace.push('body');
      if (early) return Effect.never;
      return mode === 'success-throw' ? Effect.succeed('body-value') : Effect.fail('body-marker');
    });
    const inner = Effect.onExit(body, (exit: Exit) => {
      trace.push('inner');
      record('inner', exit);
      if (gated) return Effect.gen(function* () {
        trace.push('cleanup:wait');
        yield* Deferred.await(gate);
        if (early) return yield* Effect.sync(() => { trace.push('cleanup:throw'); throw cleanup; });
        trace.push('cleanup:defect');
        return yield* Effect.die(cleanup);
      });
      if (mode === 'err-clean') return Effect.sync(() => { trace.push('cleanup:ok'); });
      trace.push('cleanup:throw');
      throw cleanup;
    });
    const outer = Effect.onExit(inner, (exit: Exit) => Effect.sync(() => {
      trace.push('outer');
      record('outer', exit);
    }));
    const worker = Effect.runFork(Effect.onInterrupt(outer, (ids: ReadonlySet<number>) => Effect.sync(() => {
      trace.push('on-interrupt');
      native.push(`on-interrupt:${[...ids].join(',')}`);
    })));
    let observed = false;
    const observation = new Promise<Exit>((resolve) => worker.addObserver((exit: Exit) => {
      observed = true;
      trace.push('observed');
      record('worker', exit);
      resolve(exit);
    }));
    let cancelling: ReturnType<typeof Effect.runFork> | undefined;
    if (early || late) {
      assert.equal(trace.at(-1), early ? 'body' : 'cleanup:wait', `${id}: cancellation cut`);
      trace.push('cancel:request');
      cancelling = Effect.runFork(Fiber.interruptAs(worker, interruptor));
    }
    if (gated) {
      assert(trace.includes('cleanup:wait'), `${id}: cleanup never parked`);
      assert(!observed && worker.pollUnsafe() === undefined && !trace.includes('outer') && !trace.includes('on-interrupt'),
        `${id}: observed an exit before the cleanup gate`);
      trace.push('gate:open');
      assert.equal(Deferred.doneUnsafe(gate, Effect.void), true, id);
    }
    const exit = await observation;
    if (cancelling) await Effect.runPromise(Fiber.await(cancelling));
    const outcome = exit._tag === 'Success' ? { kind: 'success', value: payload(exit.value) } :
      { kind: 'failure', value: exit.cause.reasons.map(({ _tag }) => _tag).join(',') };
    console.log(`CONTRACT ${JSON.stringify({ id, outcome, trace, native })}`);
  }
}
