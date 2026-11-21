import { setImmediate } from 'node:timers/promises';

type Part = string | readonly number[];
type Rejection = { kind: 'record' | 'read'; value: string };

export async function runIncrementalLinesReference(source: URL) {
  const [Effect, Deferred, Stream] = await Promise.all(
    ['Effect', 'Deferred', 'Stream'].map((name) => import(new URL(`${name}.ts`, source).href)),
  );
  const encoder = new TextEncoder();
  const encode = (part: Part) => typeof part === 'string' ? encoder.encode(part) : Uint8Array.from(part);
  const scenarios: Array<{ id: string; runs: Part[][]; gate?: boolean }> = [
    { id: 'framing', runs: [['{"id":"', [0xc3], [0xa9], '"}\r', '\n', '\n', '{"id":"tail"}']] },
    { id: 'eof', runs: [[], ['{"id":"tail"}\n']] },
    { id: 'early-stop', runs: [['{"id":"ok"}\n\n', '{broken}\n{"id":"already buffered"}\n', '{"id":"later"}\n']], gate: true },
    { id: 'read-error', runs: [['{"id":"ok"}\n{"id":"partial', 'read-error']] },
    { id: 'bare-cr', runs: [['{"id":"one"}\r', '{"id":"two"}\n']] },
    { id: 'invalid-utf8', runs: [['{"id":"', [0xff], '"}\n'], ['{"id":"ok"}\n', [0xc3]]] },
  ];
  for (const { id, runs, gate } of scenarios) {
    const trace: string[] = [];
    const values: string[] = [];
    let kind: 'success' | 'failure' = 'success';
    for (const [run, parts] of runs.entries()) {
      let count = 0;
      let lineNumber = 0;
      let pulls = 0;
      const forbidden = Deferred.makeUnsafe();
      const bytes = Stream.unfold(0, (index: number) => Effect.suspend(() => {
        pulls++;
        if (index === parts.length) return Effect.succeed(undefined);
        if (parts[index] === 'read-error') return Effect.fail({ kind: 'read', value: 'scripted fault' } satisfies Rejection);
        if (gate && index === 2) return Deferred.await(forbidden);
        return Effect.succeed([encode(parts[index]), index + 1] as const);
      }));
      const checked = bytes.pipe(Stream.decodeText, Stream.splitLines, Stream.runForEach((line: string) => Effect.suspend(() => {
        lineNumber++;
        trace.push(`${run}:line:${lineNumber}:${line}`);
        if (line.trim() === '') return Effect.void;
        let parsed: unknown;
        try { parsed = JSON.parse(line); }
        catch { return Effect.fail({ kind: 'record', value: `${lineNumber}:invalid JSON` } satisfies Rejection); }
        if (typeof parsed !== 'object' || parsed === null || !('id' in parsed) ||
            typeof parsed.id !== 'string' || parsed.id === '') {
          return Effect.fail({ kind: 'record', value: `${lineNumber}:expected an object with a non-empty string id` } satisfies Rejection);
        }
        count++;
        return Effect.void;
      })));
      const worker = Effect.runFork(Effect.result(checked));
      if (gate) {
        await setImmediate();
        trace.push(`gate:worker=${worker.pollUnsafe() !== undefined}:pulls=${pulls}`);
        // If a regression reaches the forbidden chunk, free it only after
        // recording the held cut so the comparison fails rather than hangs.
        Deferred.doneUnsafe(forbidden, Effect.succeed([encode(parts[2]), 3] as const));
      }
      type FileResult = { _tag: 'Success' } | { _tag: 'Failure'; failure: Rejection };
      type FileExit = { _tag: 'Success'; value: FileResult } | { _tag: 'Failure'; cause: unknown };
      const exit = await new Promise<FileExit>((resolve) => worker.addObserver(resolve));
      if (exit._tag !== 'Success') throw new Error(`unexpected Effect exit: ${String(exit.cause)}`);
      const result = exit.value;
      if (result._tag === 'Failure') {
        kind = 'failure';
        values.push(`${result.failure.kind}:${result.failure.value}`);
      } else { values.push(`ok:${count}`); }
      trace.push(`${run}:pulls:${pulls}`);
    }
    const record = { id: `incremental-lines-${id}`, outcome: { kind, value: values.join(',') }, trace };
    const native = id === 'bare-cr' ? ['CR terminates a line'] : id === 'invalid-utf8' ? ['replacement U+FFFD'] : undefined;
    console.log(`CONTRACT ${JSON.stringify({ ...record, native })}`);
  }
}
