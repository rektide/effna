// The same comparison runs against the workspace and the staged package.
export async function runBaseReference(effectSource: URL, negative = false) {
  const E = await import(new URL('Effect.ts', effectSource).href);
  for (const bad of [false, true]) {
    let evaluated = 0, continued = 0;
    const seed = bad ? E.fail('bad') : E.sync(() => { evaluated++; return 20; });
    const p = E.flatMap(seed, (n: number) => { continued++; return E.succeed(n + (negative ? 2 : 1)); });
    const trace = [`built:${evaluated}:${continued}`];
    const x = await E.runPromiseExit(p);
    trace.push(`ran:${evaluated}:${continued}`);
    if (x._tag === 'Failure' && (x.cause.reasons.length !== 1 || x.cause.reasons[0]._tag !== 'Fail')) throw Error('unexpected cause');
    const outcome = x._tag === 'Success' ? { kind: 'success', value: String(x.value) } : { kind: 'failure', value: x.cause.reasons[0].error };
    console.log(`CONTRACT ${JSON.stringify({ id: bad ? 'typed-short-circuit' : 'base-success', trace, outcome })}`);
  }
  const trace: string[] = [];
  const source = E.fail('missing');
  const handled = E.matchEffect(source, {
    onSuccess: (n: number) => { trace.push('success'); return E.succeed(n); },
    onFailure: (e: string) => { trace.push(e); return E.succeed(0); },
  });
  const replaced = E.matchEffect(source, {
    onSuccess: (n: number) => { trace.push('success'); return E.succeed(n); },
    onFailure: (e: string) => { trace.push(e); return E.fail(7); },
  });
  const recovery = await E.runPromiseExit(handled);
  if (recovery._tag !== 'Success') throw new Error('expected complete recovery');
  trace.push(`recovered:${recovery.value}`);
  const failed = await E.runPromiseExit(replaced);
  if (failed._tag !== 'Failure' || failed.cause.reasons.length !== 1 || failed.cause.reasons[0]._tag !== 'Fail') {
    throw new Error('expected one replacement Fail');
  }
  const outcome = { kind: 'failure', value: String(failed.cause.reasons[0].error) };
  console.log(`CONTRACT ${JSON.stringify({ id: 'base-match-effect', trace, outcome })}`);
}
