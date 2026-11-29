import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { runCleanupReference } from './cleanup-reference.ts';
import { runManagedReference } from './managed-reference.ts';
import { runMapErrorDrainReference } from './map-error-drain-reference.ts';
import { runJournalDeadlineReference } from './journal-deadline-reference.ts';
import { runBoundedFilesReference } from './bounded-files-reference.ts';
import { runNoticeQueueReference } from './notice-queue-reference.ts';
import { runReceiptReconcileReference } from './receipt-reconcile-reference.ts';
import { runIncrementalLinesReference } from './incremental-lines-reference.ts';
import { runProgramReference } from './program-reference.ts';
import { runBracketReference } from './bracket-reference.ts';
import { runMaskReference } from './mask-reference.ts';

// Load public modules from the exact checkout verified by the runner. The
// version on npm is not built from this commit.
const source = pathToFileURL(resolve(process.argv[2], 'packages/effect/src') + '/');
const [Effect, Schedule] = await Promise.all(
  ['Effect', 'Schedule'].map((name) => import(new URL(`${name}.ts`, source).href)),
);

type Answer = { _tag: 'Success'; success: string } | { _tag: 'Failure'; failure: string };

function report(id: string, result: Answer, trace: string[]) {
  const outcome = result._tag === 'Success'
    ? { kind: 'success', value: result.success }
    : { kind: 'failure', value: result.failure };
  console.log(`CONTRACT ${JSON.stringify({ id, outcome, trace })}`);
}

async function typedShortCircuit() {
  const trace: string[] = [];
  const first = Effect.flatMap(Effect.sync(() => trace.push('lookup')), () => Effect.fail('missing'));
  const program = Effect.flatMap(first, () => {
    trace.push('delivery');
    return Effect.succeed('sent');
  });
  report('typed-short-circuit', await Effect.runPromise(Effect.result(program)), trace);
}

async function retryExhaustion(recurrences: number) {
  const trace: string[] = [];
  let attempts = 0;
  const attempt = Effect.flatMap(Effect.sync(() => {
    const number = ++attempts;
    trace.push(`attempt:${number}`);
    return number;
  }), (number: number) => Effect.fail(`busy:${number}`));
  const program = Effect.retry(attempt, Schedule.recurs(recurrences));
  report('retry-exhaustion', await Effect.runPromise(Effect.result(program)), trace);
}

async function scopeClose() {
  const trace: string[] = [];
  const hold = (name: string) => Effect.acquireRelease(
    Effect.sync(() => {
      trace.push(`open:${name}`);
      return name;
    }),
    (resource: string) => Effect.gen(function* () {
      trace.push(`close:${resource}`);
      yield* Effect.yieldNow;
      trace.push(`closed:${resource}`);
    }),
  );
  const program = Effect.scoped(Effect.gen(function* () {
    yield* hold('socket');
    yield* hold('session');
    trace.push('body');
    return 'used';
  }));
  const result = await Effect.runPromise(Effect.result(program));
  trace.push('observed');
  report('scope-close', result, trace);
}

await typedShortCircuit();
await retryExhaustion(process.argv[3] === '--negative-control' ? 1 : 2);
await scopeClose();
await runCleanupReference(source);
await runManagedReference(source);
await runMapErrorDrainReference(source);
await runJournalDeadlineReference(source);
await runBoundedFilesReference(source);
await runNoticeQueueReference(source);
await runReceiptReconcileReference(source);
await runIncrementalLinesReference(source);
await runProgramReference(source);
await runBracketReference(source);
await runMaskReference(source);
