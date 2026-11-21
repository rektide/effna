import assert from 'node:assert/strict';
import { setImmediate } from 'node:timers/promises';

type InvalidFile = { readonly line: number };
type FileResult = { readonly _tag: 'Success'; readonly success: number } |
  { readonly _tag: 'Failure'; readonly failure: InvalidFile };

export async function runBoundedFilesReference(source: URL) {
  const [Effect, Deferred, Fiber] = await Promise.all(
    ['Effect', 'Deferred', 'Fiber'].map((name) => import(new URL(`${name}.ts`, source).href)),
  );
  for (const mode of ['ordered', 'cancel', 'defect']) {
    const trace: string[] = [];
    const native: string[] = [];
    const note = (event: string) => { trace.push(event); };
    const reads = [1, 2, 3].map(() => Deferred.makeUnsafe());
    const cleanup = [1, 2].map(() => Deferred.makeUnsafe());
    const boom = new Error('read defect');
    let starts = 0;
    let active = 0;
    let cleaning = 0;
    let closes = 0;
    const check = (index: number) => Effect.ensuring(Effect.gen(function* () {
      starts++;
      active++;
      note(`start:${index}`);
      yield* Deferred.await(reads[index - 1]);
      note(`read:${index}`);
      if (index === 2 && mode === 'defect') return yield* Effect.die(boom);
      if (index === 2) return yield* Effect.fail<InvalidFile>({ line: 2 });
      return index === 1 ? 2 : 1;
    }), Effect.gen(function* () {
      if (mode === 'defect' ? index === 1 : index === 2 || (mode === 'cancel' && index === 1)) {
        cleaning++;
        yield* Deferred.await(cleanup[index - 1]);
      }
      active--;
      closes++;
      note(`close:${index}`);
    }));
    const batch = Effect.forEach([1, 2, 3], (index: number) => Effect.result(check(index)), { concurrency: 2 });
    const worker = Effect.runFork(batch);
    let observed = false;
    let kind: 'success' | 'failure' = 'failure';
    let value = 'unexpected exit';
    const observation = new Promise<void>((resolve) => worker.addObserver((exit) => {
      observed = true;
      note('observed');
      native.push(`Exit.${exit._tag}`);
      if (exit._tag === 'Success') {
        kind = 'success';
        value = exit.value.map((result: FileResult) => result._tag === 'Success' ?
          `ok:${result.success}` : `bad:line:${result.failure.line}`).join(',');
      } else {
        for (const reason of exit.cause.reasons) {
          if (reason._tag === 'Interrupt') {
            native.push(`Interrupt:${reason.fiberId}`);
            if (reason.fiberId === 23) value = 'interrupted';
          } else if (reason._tag === 'Die') {
            native.push(`Die:${String(reason.defect?.message ?? reason.defect)}`);
            if (reason.defect === boom) value = 'read defect';
          } else { native.push(reason._tag); }
        }
      }
      resolve();
    }));
    const cut = async (label: string) => {
      await setImmediate();
      note(`${label}:starts=${starts}:active=${active}:cleaning=${cleaning}:closes=${closes}` +
        `:worker=${worker.pollUnsafe() !== undefined}:observer=${observed}`);
    };
    const open = (gate: typeof reads[number]) => assert.equal(Deferred.doneUnsafe(gate, Effect.void), true);
    await cut('initial');
    if (mode === 'ordered') {
      open(reads[1]);
      await cut('second-cleaning');
      open(cleanup[1]);
      await cut('refilled');
      open(reads[2]);
      await cut('first-held');
      open(reads[0]);
    } else if (mode === 'cancel') {
      note('cancel:request');
      const cancelling = Effect.runFork(Fiber.interruptAs(worker, 23));
      await cut('both-held');
      open(cleanup[1]);
      await cut('one-held');
      open(cleanup[0]);
      await Effect.runPromise(Fiber.await(cancelling));
    } else {
      open(reads[1]);
      await cut('defect-held');
      open(cleanup[0]);
    }
    await observation;
    console.log(`CONTRACT ${JSON.stringify({ id: `bounded-files-${mode}`, outcome: { kind, value }, trace, native })}`);
  }
}
