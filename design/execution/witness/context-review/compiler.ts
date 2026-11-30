#!/usr/bin/env node
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const root = fileURLToPath(new URL('../../../../', import.meta.url));
const zena = process.env.ZENA?.includes('/') ? resolve(process.env.ZENA) : process.env.ZENA ?? 'zena';
const run = promisify(execFile);
const scratch = join(root, '.test-agent');
await mkdir(scratch, { recursive: true });
const dir = await mkdtemp(join(scratch, 'context-review-'));
try {
  await writeFile(join(dir, 'zena-package.json'), JSON.stringify({
    name: 'context-review', dependencies: { 'rektide:effna': { path: '../../packages/effna' } },
  }));
  const prelude = `import {Context, Service, Reference, add, empty, make, get, merge} from 'rektide:effna/context';
import {Effect, flatMap, map, provideContext, provideService, provideServiceRemaining, runFutureExit, service, widenServices} from 'rektide:effna';
import {Success} from 'rektide:effna/exit';
final class Reader {}
final class Count {}
type Both = Reader | Count;
let reader = new Service<Reader, String>('reader');
let count = new Service<Count, i32>('count');
let read = widenServices<String, never, Both, Reader>(service(reader));
let readCount = widenServices<i32, never, Both, Count>(service(count));
let both = flatMap<String, String, never, Both>(read,
  (s: String) => map<i32, String, never, Both>(readCount, (n: i32): String => \`\${s}:\${n}\`));`;
  async function check(label: string, body: string, kind: 'success' | 'reject' | 'limit' | 'crash', expected: RegExp) {
    const name = `${label}.zena`;
    await writeFile(join(dir, name), `${prelude}\nexport async function main(): Future<void> {\n${body}\n}\n`);
    const result = await run(zena, ['run', '--no-cache', name], { cwd: dir }).then(
      ({ stdout, stderr }) => ({ code: 0, output: stdout + stderr }),
      error => ({ code: error.code, output: error.stdout + error.stderr }),
    );
    assert.equal(result.code, kind === 'success' ? 0 : 1, result.output);
    assert.match(result.output, expected);
    console.log(`${label}: ${kind === 'success' ? 'local:42' : kind === 'reject' ? 'correctly rejected' : `known preview ${kind}`}`);
  }
  await check('explicit', `
    let one = provideServiceRemaining<String, never, Reader, String, Count, Both>(both, reader, 'local');
    let complete = provideContext(one, make(count, 42));
    let root = merge<never, Reader>(empty(), add<never, Reader, String>(empty(), reader, 'root'));
    let _ = get(root, reader);
    let out = await runFutureExit(complete, empty());
    if (out is Success<String>) { console.log(out.value); }
  `, 'success', /^local:42$/m);
  await check('wrong-remainder', `
    provideServiceRemaining<String, never, Reader, String, never, Both>(both, reader, 'local');`,
  'reject', /Type 'Reader \| Count' does not satisfy constraint 'Reader' for type parameter 'R'/);
  await check('missing-context', `
    provideContext(both, make(reader, 'local'));`, 'reject', /does not satisfy constraint 'Reader'|is not assignable to parameter 'Context<Both>'/);
  await check('inferred-rest', `
    let one: Effect<String, never, Count> = provideServiceRemaining(both, reader, 'local');`,
  'limit', /'Effect<String, never, <error>>' is not assignable to 'Effect<String, never, Count>'/);
  await check('direct-reference', `
    let ref = new Reference<String>('ref', () => 'default');
    service(ref);`, 'limit', /argument 'Reference<String>' is not assignable to parameter 'Service<<error>, <error>>'/);
  await check('inferred-add', `
    let a = add(empty(), reader, 'local');
    console.log(get(a, reader));`, 'crash', /zir unsupported: constructor missing .*@add_spec.*_error/);
  await check('inferred-merge', `
    let a = merge(empty(), make(reader, 'local'));
    console.log(get(a, reader));`, 'crash', /zir unsupported: constructor missing .*@(?:retype|merge)_spec.*_error/);
} finally {
  await rm(dir, { recursive: true, force: true });
}
