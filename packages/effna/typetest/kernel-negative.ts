import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { copyFile, mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { promisify } from 'node:util';

// Use copies so the negative controls never modify the candidate or public code.
const pkg = resolve(import.meta.dirname, '..');
const base = resolve(pkg, '../../.test-agent/kernel-slice');
const zena = process.env.ZENA ?? 'conformance/.deps/zena/zena';
const exec = zena.includes('/') ? resolve(zena) : zena;
const run = promisify(execFile);
await mkdir(base, { recursive: true });
const dir = await mkdtemp(join(base, 'negative-'));
await writeFile(join(dir, 'README.md'), 'Generated negative controls. See packages/effna/typetest/kernel-negative.ts.\n');
await writeFile(join(dir, 'zena-package.json'), '{"name":"kernel-negative"}\n');
await mkdir(join(dir, 'src/internal'), { recursive: true });
await mkdir(join(dir, 'test'));
await copyFile(join(pkg, 'test/kernel-async_test.zena'), join(dir, 'test/kernel-async_test.zena'));
await copyFile(join(pkg, 'test/effect-run_test.zena'), join(dir, 'test/effect-run_test.zena'));
await copyFile(join(pkg, 'src/internal/outcome.zena'), join(dir, 'src/internal/outcome.zena'));
await copyFile(join(pkg, 'src/internal/context.zena'), join(dir, 'src/internal/context.zena'));
await copyFile(join(pkg, 'src/context.zena'), join(dir, 'src/context.zena'));
await copyFile(join(pkg, 'src/internal/stop.zena'), join(dir, 'src/internal/stop.zena'));
const kernel = await readFile(join(pkg, 'src/internal/kernel.zena'), 'utf8');
await writeFile(join(dir, 'src/internal/kernel.zena'), kernel);
await writeFile(join(dir, 'wrong.zena'), `import {Effect, succeed} from './src/internal/kernel.zena';
export function main(): void {
  let p = succeed<i32, String, never>(42);
  let wrongA: Effect<String, String, never> = p;
  let wrongE: Effect<i32, i32, never> = p;
  let wrongR: Effect<i32, String, String> = p;
}
`);

async function rejected(args: string[]): Promise<string> {
  try {
    await run(exec, args, { cwd: dir, encoding: 'utf8', timeout: 30_000 });
  } catch (error) {
    const result = error as { code?: number; stdout?: string; stderr?: string };
    if (result.code !== 1) throw error;
    return (result.stdout ?? '') + (result.stderr ?? '');
  }
  assert.fail(`negative control ${args.join(' ')} unexpectedly passed`);
}

const types = await rejected(['run', 'wrong.zena']);
for (const wrong of ['String, String, never', 'i32, i32, never', 'i32, String, String']) {
  assert.ok(types.includes(`'Effect<i32, String, never>' is not assignable to 'Effect<${wrong}>'`), types);
}
console.log('negative: preview rejects mismatched Effect A, E and R');

await writeFile(join(dir, 'wrong-services.zena'), `import {Service, empty, get, make} from './src/context.zena';
import {provideContext, provideService, provideServiceRemaining, runSyncAttempt, service, widenServices} from './src/internal/kernel.zena';
final class Reader {}
final class Other {}
export function main(): void {
  let r = new Service<Reader, String>('reader'); let other = new Service<Other, String>('other'); let read = service(r);
  runSyncAttempt(read, empty());
  provideService(read, other, 'wrong');
  provideContext(read, make(other, 'wrong'));
  get(empty(), r);
  widenServices<String, never, Other, Reader>(read);
  provideServiceRemaining<String, never, Other, String, never, Reader>(read, other, 'wrong');
}`);
const serviceTypes = await rejected(['run', 'wrong-services.zena']);
for (const [line, expected] of [
  [7, "'Reader' does not satisfy constraint 'never'"],
  [8, "'Service<Other, String>' is not assignable to parameter 'Service<Reader, String>'"],
  [9, "'Reader' does not satisfy constraint 'Other'"],
  [10, "'Reader' does not satisfy constraint 'never'"],
  [11, "'Reader' does not satisfy constraint 'Other'"],
  [12, "'Reader' does not satisfy constraint 'Other'"],
] as const) {
  assert.ok(serviceTypes.split('\n').some(s => s.includes(`wrong-services.zena:${line}:`) && s.includes(expected)), serviceTypes);
}
console.log('negative: neither a runner, wrong provider, nor explicit remainder can forget an unmet service');

await writeFile(join(dir, 'wrong-outcome.zena'), `import {Cause, Fail, Payload, causeOf, failReason} from './src/internal/outcome.zena';
export function main(): void {
  let cause = causeOf<i32>(failReason<i32>(42));
  let wrong: Cause<String> = cause;
  let raw = new Cause<i32>();
  let rawFail = new Fail<i32>();
  let rawPayload = new Payload();
  let reason = failReason<i32>(24);
  reason.error = 42;
}
`);
const outcomeTypes = await rejected(['run', 'wrong-outcome.zena']);
assert.ok(outcomeTypes.includes("'Cause<i32>' is not assignable to 'Cause<String>'"), outcomeTypes);
// One constructor diagnostic each for Cause, Fail, and Payload.
assert.equal(outcomeTypes.split('\n').filter((line) => /constructor/i.test(line) && line.includes('Error:')).length, 3, outcomeTypes);
assert.ok(/read.?only|immutable/i.test(outcomeTypes), outcomeTypes);
console.log('negative: typed immutable outcomes cannot be forged from raw storage');

// Simulate a throw escaping its combining frame, without touching returned Die.
const correct = 'try { this.node = frame.release(outcome); }\n      catch (error) { this.node = defect<Error>(error); }';
assert.ok(kernel.includes(correct), 'mutation no longer identifies the construction boundary');
await writeFile(join(dir, 'src/internal/kernel.zena'), kernel.replace(correct, correct.replace('catch (error) {', 'catch (error) { this.frames.pop(); this.mask -= 1;')));
const broken = await rejected(['test', '--single', 'test/kernel-async_test.zena']);
assert.ok(broken.includes('release:defect; outer:Interrupt,Die(close); observer:Interrupt,Die(close)'), broken);
assert.ok(broken.includes('FAIL outer lost ordered Interrupt,Die(close)'), broken);
assert.ok(broken.includes('FAIL observer lost ordered Interrupt,Die(close)'), broken);
console.log('negative: dropping RestoreExit only on construction throw passes returned Die but fails outer and observer checks for throw');

// Deliberately lose the sync prefix's frames when exposing the live owner.
// Select the delayed-success case: it must terminate but fail the close count.
const handoff = '  return new AsyncHandoff<A, E>(new Fiber<A, E>.[create](run, completion));';
assert.ok(kernel.includes(handoff), 'mutation no longer identifies the ownership boundary');
await writeFile(join(dir, 'src/internal/kernel.zena'), kernel.replace(handoff,
  `  while (run.frames.length > 0) { run.frames.pop(); }\n${handoff}`));
const ownerTest = join(dir, 'test/effect-run_test.zena');
const originalTest = await readFile(ownerTest, 'utf8');
const delayed = "  test('a delayed offer does not close the descriptor before native settlement'";
assert.ok(originalTest.includes(delayed), 'mutation no longer identifies the delayed ownership check');
await writeFile(ownerTest, originalTest.replace("import {suite, test}", "import {suite, test, testOnly}")
  .replace(delayed, delayed.replace('test(', 'testOnly(')));
const lost = await rejected(['test', '--single', 'test/effect-run_test.zena']);
assert.ok(lost.includes('FAIL handoff replayed, leaked, or restarted after exit'), lost);
console.log('negative: losing the saved frames at handoff fails the delayed descriptor close count');
