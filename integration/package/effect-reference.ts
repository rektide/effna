import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const source = pathToFileURL(resolve(process.argv[2], 'packages/effect/src') + '/');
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
