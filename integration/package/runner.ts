import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { copyFile, cp, lstat, mkdir, mkdtemp, readFile, realpath, unlink, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { promisify } from 'node:util';

const here = import.meta.dirname;
const root = resolve(here, '../..');
const deps = join(root, 'conformance/.deps');
const zenaPin = '7e040feb3c2d78aa2479640be43fb4dfecd51946';
const effectPin = '82904fe2d693f175e1cad7e0d755d6538ae8490a';
const required = 'src/internal/future-result.zena';
const exec = promisify(execFile);

function run(file: string, args: string[], cwd: string, env?: NodeJS.ProcessEnv) {
  return exec(file, args, { cwd, env, timeout: 120_000, killSignal: 'SIGKILL' });
}

async function snapshot(checkout: string, pin: string, dest: string, paths: string[]) {
  await mkdir(dest);
  const archive = `${dest}.tar`;
  await run('git', ['-C', checkout, 'archive', `--output=${archive}`, pin, ...paths], dest);
  await run('tar', ['-xf', archive], dest);
  await unlink(archive);
}

async function cleanEnv(dir: string) {
  const home = join(dir, 'home');
  await mkdir(home);
  return {
    PATH: process.env.PATH,
    LC_ALL: 'C',
    HOME: home,
    TMPDIR: home,
    ZENA_CACHE_DIR: join(home, 'cache'),
  };
}

async function stage(zena: string, scratch: string, checkout: string) {
  const packer = join(scratch, 'packer');
  const out = join(scratch, 'archive');
  const input = join(root, 'packages/effna');
  const cli = 'packages/cli/zena/pkg/publish.zena';
  await snapshot(checkout, zenaPin, packer, [cli, ...['atproto', 'package-manager', 'semver'].flatMap((name) => [
    `packages/${name}/src`, `packages/${name}/zena-package.json`,
  ])]);

  // Reuse the publisher's private tree walk too, not a look-alike globber.
  const publish = await readFile(join(packer, cli), 'utf8');
  const start = publish.indexOf('async function sourceFiles(');
  const end = publish.indexOf('\nfunction nowNanos()', start);
  assert(start >= 0 && end > start, 'Cannot locate the preview publisher’s source file collection');
  const helper = await readFile(join(here, 'stage.zena'), 'utf8');
  await writeFile(join(packer, 'stage.zena'), `${helper}\n${publish.slice(start, end)}`);
  await writeFile(join(packer, 'zena-package.json'), JSON.stringify({
    name: 'effna-release-check-packer',
    dependencies: { 'package-manager': { path: './packages/package-manager' } },
  }));
  await mkdir(out);
  const { stdout } = await run(zena, ['run', '--no-cache', '--dir', `${input}::/input`, '--dir', `${out}::/out`,
    'stage.zena'], packer, await cleanEnv(packer));
  process.stdout.write(stdout);

  const staged = join(out, 'package');
  assert.deepEqual(await readFile(join(staged, 'zena-package.json')), await readFile(join(input, 'zena-package.json')),
    'The staged manifest must be the original package manifest');
  assert((await lstat(join(staged, required))).isFile(), `Missing withdrawal control file ${required}`);
  return staged;
}

async function consumer(scratch: string, variant: string, staged: string) {
  const dir = join(scratch, variant);
  const app = join(dir, 'app');
  const pkg = join(dir, 'package');
  await mkdir(app, { recursive: true });
  await Promise.all([
    cp(staged, pkg, { recursive: true }),
    copyFile(join(root, 'conformance/base-probe.zena'), join(app, 'base-probe.zena')),
    ...['main.zena', 'zena-package.json'].map((file) => copyFile(join(here, 'consumer', file), join(app, file))),
  ]);
  return { app, pkg, env: await cleanEnv(dir) };
}

async function downstream(zena: string, scratch: string, staged: string) {
  const full = await consumer(scratch, 'full', staged);
  const { stdout } = await run(zena, ['run', '--no-cache', 'main.zena'], full.app, full.env);
  await writeFile(join(scratch, 'full.log'), stdout);
  for (const [name, code, why] of [
    ['callable', `import {succeed} from 'rektide:effna';\nexport function main(): void { let p = succeed<i32, String, never>(1); p(null); }`, /not callable|not a function|call.*non-function/i],
    ['program', `import {Program} from 'rektide:effna/program';\nexport function main(): void {}`, /Library not found: 'rektide:effna\/program'/],
    ['private', `import {Effect} from 'rektide:effna/internal/kernel';\nexport function main(): void {}`, /Library not found: 'rektide:effna\/internal\/kernel'/],
    ['fold', `import {fold} from 'rektide:effna';\nexport function main(): void {}`, /no exported member 'fold'\./],
    ['fold-cause', `import {foldCause} from 'rektide:effna/effect';\nexport function main(): void {}`, /no exported member 'foldCause'\./],
    ['match-retains-error', `import {Effect, fail, matchEffect, succeed} from 'rektide:effna';
export function main(): void {
  let source = fail<i32, String, never>('missing');
  matchEffect<i32, i32, String, never, never>(source, {
    onSuccess: (n: i32): Effect<i32, never, never> => succeed<i32, never, never>(n),
    onFailure: (e: String): Effect<i32, String, never> => fail<i32, String, never>(e),
  });
}`, /Effect<i32, String, never>.*is not assignable.*Effect<i32, never, never>/],
    ['catch-if-may-miss', `import {Effect, catchIf, fail, succeed} from 'rektide:effna/effect';
export function main(): void {
  let source = fail<i32, String, never>('missing');
  let noError: Effect<i32, never, never> = catchIf<i32, String, never>(source,
    (e: String) => e == 'busy', (_: String): Effect<i32, String, never> => succeed<i32, String, never>(0));
}`, /Effect<i32, String, never>.*is not assignable.*Effect<i32, never, never>/],
  ] as const) {
    await writeFile(join(full.app, `${name}.zena`), code);
    await assert.rejects(run(zena, ['build', '--no-cache', '-o', `${name}.wasm`, `${name}.zena`], full.app, full.env), error => {
      const e = error as { code: number; stdout: string; stderr: string };
      assert.equal(e.code, 1); assert.match(e.stdout + e.stderr, why);
      console.log(`REJECT ${name}`); return true;
    });
  }
  const withdrawn = await consumer(scratch, 'withdrawn', staged);
  await unlink(join(withdrawn.pkg, required));
  await assert.rejects(
    run(zena, ['build', '--no-cache', '-o', 'main.wasm', 'main.zena'], withdrawn.app, withdrawn.env),
    error => {
      const { code, stdout, stderr } = error as { code?: number; stdout?: string; stderr?: string };
      const diagnostic = `${stdout ?? ''}${stderr ?? ''}`;
      assert.equal(code, 1, `Expected a compiler error, not a command or tool failure:\n${diagnostic}`);
      const errors = diagnostic.split(/\r?\n/).filter((line) => line.includes(' - Error: '));
      assert.equal(errors.length, 1, `Expected just the missing import of ${required}:\n${diagnostic}`);
      assert.match(errors[0], /^main\.zena:\d+:\d+ - Error: Library 'rektide:effna' has no exported member 'fromFutureResult'\.$/);
      console.log(`WITHDRAWN ${required} (compiler exit ${code})\n${diagnostic.trimEnd()}`);
      return true;
    },
    `Consumer unexpectedly compiled without ${required}`,
  );
  return stdout;
}

async function ndjson(zena: string, scratch: string) {
  const dir = join(scratch, 'ndjson');
  const app = join(dir, 'app');
  const input = join(root, 'integration/ndjson');
  await mkdir(join(app, 'fixtures'), { recursive: true });
  await Promise.all([
    ...['check.zena', 'input.zena', 'validate.zena', 'one-file.zena', 'one-file-probe.zena',
      'fixtures/passes.ndjson', 'fixtures/rejects.ndjson'].map((file) => copyFile(join(input, file), join(app, file))),
    writeFile(join(app, 'zena-package.json'), JSON.stringify({
      name: 'effna-downstream-one-file',
      dependencies: { 'rektide:effna': { path: '../../archive/package' } },
    })),
  ]);
  const { stdout } = await run('sh', [join(input, 'check-one-file.sh'), zena, dir], app, await cleanEnv(dir));
  process.stdout.write(stdout);
}

async function reference(scratch: string, checkout: string, checkNdjson: boolean) {
  const dir = join(scratch, 'effect');
  await snapshot(checkout, effectPin, dir, ['packages/effect/package.json', 'packages/effect/src']);
  const manifest = JSON.parse(await readFile(join(dir, 'packages/effect/package.json'), 'utf8'));
  assert.equal(manifest.version, '4.1.4');
  await copyFile(join(here, 'effect-reference.ts'), join(dir, 'effect-reference.ts'));
  await copyFile(join(root, 'conformance/base-reference.ts'), join(dir, 'base-reference.ts'));
  const { stdout } = await run(process.execPath, ['effect-reference.ts', dir, ...(checkNdjson ? ['--ndjson'] : [])],
    dir, await cleanEnv(dir));
  await writeFile(join(scratch, 'effect.log'), stdout);
  if (checkNdjson) for (const line of stdout.split('\n')) {
    if (line.startsWith('BRACKET ')) console.log(line);
  }
  return stdout;
}

function compare(effna: string, effect: string) {
  const base = (text: string) => text.split(/\r?\n/).filter(l => l.startsWith('CONTRACT ')).map(l => JSON.parse(l.slice(9)));
  assert.deepEqual(base(effect), [
    { id: 'base-success', outcome: { kind: 'success', value: '21' }, trace: ['built:0:0', 'ran:1:1'] },
    { id: 'typed-short-circuit', outcome: { kind: 'failure', value: 'bad' }, trace: ['built:0:0', 'ran:0:0'] },
    { id: 'base-match-effect', outcome: { kind: 'failure', value: '7' }, trace: ['missing', 'recovered:0', 'missing'] },
  ]);
  assert.deepEqual(base(effna), base(effect));
  console.log('MATCH installed base: lazy build, Success(21), Fail(bad) skips continuation');
  console.log('MATCH installed matchEffect: String discharged to never (Success(0)) or replaced by i32 (Fail(7))');
  const scenarios = [
    { scenario: 'success', effna: ['Exit.Success', 'receipt:7'], effect: ['Exit.Success', 'receipt:7'] },
    { scenario: 'refusal', effna: ['Exit.Failure', 'Fail:mailbox-full'], effect: ['Exit.Failure', 'Fail:mailbox-full'] },
    { scenario: 'interruption', effna: ['Exit.Failure', 'Interrupt'], effect: ['Exit.Failure', 'Interrupt:23'] },
  ];
  const records = (stdout: string) => stdout.split(/\r?\n/).filter((line) => line.startsWith('QUICKSTART '))
    .map((line) => JSON.parse(line.slice('QUICKSTART '.length)));
  for (const [side, stdout] of [['effna', effna], ['effect', effect]] as const) {
    assert.deepEqual(records(stdout), scenarios.map(({ scenario, ...native }) => ({
      scenario,
      trace: ['open:mailer', 'send:mailer:ada', ...(scenario === 'interruption' ? ['parked', 'interrupt:request'] : []),
        'close:mailer', 'held:worker=false:observer=false', 'release:go', 'closed:mailer', 'observed'],
      native: native[side],
    })), `${side}: release quickstart differed from the expected trace or native outcome`);
  }
  for (const { scenario, effna, effect } of scenarios) {
    console.log(`MATCH ${scenario}: Effna ${effna.join(' ')}; Effect ${effect.join(' ')}`);
  }
}

export async function main(args: string[]) {
  const checkNdjson = args.length === 1 && args[0] === '--ndjson';
  assert(args.length === 0 || checkNdjson, 'Usage: node integration/package/check.ts [--ndjson]');
  const setting = process.env.ZENA ?? 'zena';
  const zena = setting.includes('/') ? resolve(setting) : setting;
  const zenaCheckout = resolve(process.env.ZENA_CHECKOUT ?? join(deps, 'zena-source'));
  const effectCheckout = resolve(process.env.EFFECT_CHECKOUT ?? join(deps, 'effect'));
  const scratchBase = join(homedir(), '.cache/opencode/tmp');
  if (!process.env.PACKAGE_CHECK_SCRATCH) await mkdir(scratchBase, { recursive: true });
  const base = await realpath(process.env.PACKAGE_CHECK_SCRATCH || scratchBase);
  const rel = relative(await realpath(root), base);
  assert(rel === '..' || rel.startsWith(`..${sep}`) || isAbsolute(rel), 'Scratch must be outside the Effna workspace');
  for (let parent = base; ; parent = dirname(parent)) {
    // In particular, do not let a custom scratch base inherit a Zena workspace.
    const zenaProject = await lstat(join(parent, 'zena-package.json')).catch((e) => {
      if (e.code !== 'ENOENT') throw e;
    });
    assert(!zenaProject, `Scratch must not be under a Zena package: ${parent}`);
    if (dirname(parent) === parent) break;
  }
  const scratch = await mkdtemp(join(base, 'effna-package.'));
  console.log(`Scratch: ${scratch}`);
  const { stdout: version } = await run(zena, ['--version'], scratch, await cleanEnv(scratch));
  assert.match(version.trim(), /^zena 0\.0\.2-preview\.1 \(compiler 0\.0\.2-preview\.1, package-manager 0\.0\.1-preview\.1\)$/);
  const [effna, effect] = await Promise.all([
    stage(zena, scratch, zenaCheckout).then(async (staged) => {
      const [stdout] = await Promise.all([downstream(zena, scratch, staged), ...(checkNdjson ? [ndjson(zena, scratch)] : [])]);
      return stdout;
    }),
    reference(scratch, effectCheckout, checkNdjson),
  ]);
  compare(effna, effect);
}
