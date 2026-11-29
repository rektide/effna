import { strict as assert } from 'node:assert';
import { getEventListeners } from 'node:events';

type Reason =
  | { _tag: 'Fail'; error: unknown }
  | { _tag: 'Die'; defect: unknown }
  | { _tag: 'Interrupt' };

type Answer =
  | { _tag: 'Success'; value: string }
  | { _tag: 'Failure'; cause: { reasons: readonly Reason[] } };

type Handle = { pollUnsafe(): Answer | undefined; addObserver(callback: (exit: Answer) => void): unknown };

function traceExit(trace: string[], label: string, exit: Answer) {
  if (exit._tag === 'Success') {
    trace.push(`${label}:${exit._tag}:${exit.value}`);
    return;
  }
  trace.push(`${label}:${exit._tag}`);
  for (const reason of exit.cause.reasons) {
    switch (reason._tag) {
      case 'Fail':
        trace.push(`${label}:${reason._tag}:${String(reason.error)}`);
        break;
      case 'Die':
        trace.push(`${label}:${reason._tag}:${
          reason.defect instanceof Error ? reason.defect.message : String(reason.defect)
        }`);
        break;
      case 'Interrupt':
        trace.push(`${label}:${reason._tag}`);
        break;
    }
  }
}

function report(id: string, exit: Answer, trace: string[]) {
  // Failure here is an Exit channel, not a typed Result; its reasons are in the trace.
  const outcome = exit._tag === 'Success'
    ? { kind: 'success', value: exit.value }
    : { kind: 'failure', value: 'cause' };
  console.log(`CONTRACT ${JSON.stringify({ id, outcome, trace })}`);
}

// source is the packages/effect/src/ URL from the checkout verified by the runner.
export async function runEffectRuntimeReference(source: URL) {
  const [Effect, Cause] = await Promise.all(
    ['Effect', 'Cause'].map((name) => import(new URL(`${name}.ts`, source).href)),
  );

  async function causeReplay() {
    const trace: string[] = [];
    const producer = Effect.suspend(() => {
      trace.push('produce');
      const mixed = Cause.combine(Cause.fail('typed'), Cause.die(new Error('raw-defect')));
      return Effect.failCause(Cause.combine(mixed, Cause.fail('typed')));
    });
    const program = Effect.flatMap(Effect.exit(producer), (captured: Answer) => {
      traceExit(trace, 'captured', captured);
      // An Effect 4 Exit is itself an Effect (fromExit). Suspend it so exit()
      // captures its evaluation rather than taking the already-completed shortcut.
      return Effect.exit(Effect.suspend(() => captured));
    });
    const replayed = await Effect.runPromise(program);
    traceExit(trace, 'replayed', replayed);
    report('effect-cause-replay', replayed, trace);
  }

  async function multiFailCatchIf() {
    const trace: string[] = [];
    const producer = Effect.failCause(Cause.combine(Cause.fail('first'), Cause.fail('second')));
    const recover = (branch: string, expected: string) => Effect.catchIf(producer, (error: string) => {
      trace.push(`${branch}:predicate:${error}`);
      return error === expected;
    }, (error: string) => {
      trace.push(`${branch}:handler:${error}`);
      return Effect.succeed(`recovered:${error}`);
    });
    const accepted = await Effect.runPromise(Effect.exit(recover('accept', 'first')));
    traceExit(trace, 'accept', accepted);
    // The second reason would match, but catchIf only considers the first.
    const declined = await Effect.runPromise(Effect.exit(recover('decline', 'second')));
    traceExit(trace, 'decline', declined);
    report('effect-catch-if', declined, trace);
  }

  async function finalizerDefect() {
    const trace: string[] = [];
    const body = Effect.suspend(() => {
      trace.push('body');
      return Effect.fail('body-failed');
    });
    const finalized = Effect.onExit(body, (exit: Answer) => {
      trace.push('finalizer:construct');
      traceExit(trace, 'body-exit', exit);
      throw new Error('finalizer-threw');
    });
    const program = Effect.flatMap(Effect.exit(finalized), (exit: Answer) => {
      // Observe cleanup's own cause before typed recovery can elect defects.
      traceExit(trace, 'finalized', exit);
      return Effect.catchIf(exit, (error: string) => {
        trace.push(`predicate:${error}`);
        return true;
      }, (error: string) => {
        trace.push(`handler:${error}`);
        return Effect.succeed(`recovered:${error}`);
      });
    });
    const observed = await Effect.runPromise(Effect.exit(program));
    traceExit(trace, 'observed', observed);
    report('effect-finalizer-defect', observed, trace);
  }

  await causeReplay();
  await multiFailCatchIf();
  await finalizerDefect();

  // Observe the runner from outside the stop source; the live caller can read
  // the interrupted Exit. A second gate separates requesting stop from drain.
  const immediate: string[] = [];
  const inline = await Effect.runPromiseExit(Effect.sync(() => {
    immediate.push('start');
    return 'inline';
  }), { signal: AbortSignal.abort() });
  traceExit(immediate, 'exit', inline);
  report('stop-pre-inline', inline, immediate);

  for (const pre of [true, false]) {
    const trace: string[] = [];
    const stop = new AbortController();
    const closing = Promise.withResolvers<void>();
    const release = Promise.withResolvers<void>();
    const body = Effect.callback(() => {
      trace.push('start');
      return Effect.sync(() => { trace.push('body:interrupted'); });
    });
    const p = Effect.onExit(body, (exit: Answer) => Effect.gen(function*() {
      traceExit(trace, 'release', exit);
      closing.resolve();
      yield* Effect.promise(() => release.promise);
      trace.push('released');
    }));
    if (pre) stop.abort();
    let published = false;
    const running = Effect.runPromiseExit(p, { signal: stop.signal }).then((exit: Answer) => {
      published = true;
      return exit;
    });
    if (!pre) { trace.push('stop'); stop.abort(); }
    await closing.promise;
    trace.push(`held:published=${published}`);
    release.resolve();
    const result = await running;
    traceExit(trace, 'exit', result);
    report(pre ? 'stop-pre-parked' : 'stop-live-parked', result, trace);
  }

  const trace: string[] = [];
  const stop = new AbortController();
  const gate = Promise.withResolvers<string>();
  const running = Effect.runPromiseExit(Effect.promise(() => {
    trace.push('start');
    return gate.promise;
  }), { signal: stop.signal });
  const held = Promise.withResolvers<string>();
  const parked = Effect.promise(() => {
    trace.push('peer:start');
    return held.promise;
  });
  const firstPeer = Effect.runPromiseExit(parked, { signal: stop.signal });
  const secondPeer = Effect.runPromiseExit(parked, { signal: stop.signal });
  gate.resolve('completed');
  const result = await running;
  traceExit(trace, 'exit', result);
  stop.abort();
  trace.push('late-stop');
  held.resolve('missed-stop'); // Fail by outcome rather than hanging if a peer lost its listener.
  traceExit(trace, 'first-peer', await firstPeer);
  traceExit(trace, 'second-peer', await secondPeer);
  report('stop-completion-first', result, trace);

  // Same adapter boundary as fromFutureResult: hand back the actual Promise.
  const turn: string[] = [];
  const host = Promise.withResolvers<string>();
  const controller = new AbortController();
  const wait = Effect.runPromiseExit(Effect.promise(() => {
    turn.push('registered'); return host.promise;
  }), { signal: controller.signal });
  host.resolve('ready');
  controller.abort();
  const interrupted: Answer = await wait;
  traceExit(turn, 'exit', interrupted);
  assert.deepEqual(turn, ['registered', 'exit:Failure', 'exit:Interrupt']);
  report('IC-SAME-TURN', interrupted, turn);

  const hooks: string[] = [];
  const preAborted = AbortSignal.abort();
  let signalReads = 0;
  const inlineExit = await Effect.runPromiseExit(Effect.sync(() => {
    hooks.push('inline:start'); return 'inline';
  }), {
    get signal() { signalReads++; return preAborted; },
    onFiberStart() { throw new Error('inline start hook'); },
  });
  assert.equal(signalReads, 0);
  traceExit(hooks, 'inline', inlineExit);
  for (const cut of ['complete', 'stop', 'pre']) {
    const controller = new AbortController();
    if (cut === 'pre') controller.abort();
    const finish = Promise.withResolvers<string>();
    const closing = Promise.withResolvers<Answer>();
    const release = Promise.withResolvers<void>();
    let operation: AbortSignal;
    const body = Effect.promise((op: AbortSignal) => {
      hooks.push(`${cut}:start`); operation = op; return finish.promise;
    });
    const program = Effect.onExit(body, (answer: Answer) => Effect.promise(() => {
      closing.resolve(answer); return release.promise;
    }));
    let saved: Handle | undefined;
    const fiber: Handle = Effect.runFork(program, {
      signal: controller.signal,
      onFiberStart(handle: Handle) {
        saved = handle;
        assert.equal(getEventListeners(controller.signal, 'abort').length, cut === 'pre' ? 0 : 1);
        hooks.push(`hook:pending=${!handle.pollUnsafe()}:requested=${operation.aborted}`);
        if (cut === 'stop') {
          controller.abort(); controller.abort(); hooks.push(`hook:delivered=${operation.aborted}`);
        }
      },
    });
    assert.equal(saved, fiber);
    finish.resolve('finished');
    traceExit(hooks, 'release', await closing.promise);
    hooks.push(`release:held=${!fiber.pollUnsafe()}`);
    release.resolve();
    const result = await new Promise<Answer>((resolve) => fiber.addObserver(resolve));
    assert.equal(getEventListeners(controller.signal, 'abort').length, 0);
    if (cut === 'complete') controller.abort();
    traceExit(hooks, 'runner', result);
    traceExit(hooks, 'handle', saved!.pollUnsafe()!);
  }
  report('IC-START-HOOK', inlineExit, hooks);

  const throws: string[] = [];
  async function throwingStartHook(stopFirst: boolean) {
    const marker = new Error('host hook');
    const stop = new AbortController();
    const gate = Promise.withResolvers<string>();
    const body = Effect.promise(() => { throws.push('body'); return gate.promise; });
    const program = Effect.onExit(body, (answer: Answer) => Effect.sync(() => traceExit(throws, 'release', answer)));
    let saved: Handle | undefined;
    let returned: Promise<Answer> | undefined;
    try {
      returned = Effect.runPromiseExit(program, {
        signal: stop.signal,
        onFiberStart(fiber: Handle) { saved = fiber; throws.push('hook'); throw marker; },
      });
    } catch (error) { assert.equal(error, marker); throws.push('caught:same=true'); }
    const handle = saved!;
    assert.ok(handle);
    assert.equal(returned, undefined);
    await Promise.resolve();
    assert.equal(getEventListeners(stop.signal, 'abort').length, 1);
    throws.push(`returned=${returned !== undefined}:pending=${!handle.pollUnsafe()}`);
    throws.push(stopFirst ? 'stop' : 'complete');
    if (stopFirst) stop.abort();
    gate.resolve('finished');
    const result = await new Promise<Answer>((resolve) => handle.addObserver(resolve));
    assert.equal(getEventListeners(stop.signal, 'abort').length, 0);
    stop.abort(); traceExit(throws, 'late', handle.pollUnsafe()!);
    return result;
  }
  await throwingStartHook(false);
  const stopped = await throwingStartHook(true);
  report('IC-START-HOOK-THROW', stopped, throws);
}
