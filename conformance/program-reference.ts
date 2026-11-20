type Reason =
  | { _tag: 'Fail'; error: unknown }
  | { _tag: 'Die'; defect: unknown }
  | { _tag: 'Interrupt' };

type Answer =
  | { _tag: 'Success'; value: string }
  | { _tag: 'Failure'; cause: { reasons: readonly Reason[] } };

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
export async function runProgramReference(source: URL) {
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
    report('program-cause-replay', replayed, trace);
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
    report('program-catch-if', declined, trace);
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
    report('program-finalizer-defect', observed, trace);
  }

  await causeReplay();
  await multiFailCatchIf();
  await finalizerDefect();
}
