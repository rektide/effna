// The same comparison runs against the workspace and the staged package.
export async function runBaseReference(source: URL, negative = false) {
  const E = await import(new URL('Effect.ts', source).href);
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
}
