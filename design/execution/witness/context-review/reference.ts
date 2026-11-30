#!/usr/bin/env node
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = new URL('../../../../', import.meta.url);
const checkout = process.env.EFFECT_CHECKOUT ? pathToFileURL(resolve(process.env.EFFECT_CHECKOUT) + '/') : new URL('conformance/.deps/effect/', root);
const run = promisify(execFile);
const git = async (...args: string[]) => (await run('git', args, { cwd: checkout })).stdout.trim();
assert.equal(await git('rev-parse', 'HEAD'), '82904fe2d693f175e1cad7e0d755d6538ae8490a');
assert.equal(await git('status', '--porcelain'), '');
type C = typeof import('../../../../conformance/.deps/effect/packages/effect/src/Context.ts');
type E = typeof import('../../../../conformance/.deps/effect/packages/effect/src/Effect.ts');
const C: C = await import(new URL('packages/effect/src/Context.ts', checkout).href);
const E: E = await import(new URL('packages/effect/src/Effect.ts', checkout).href);

// Distinct nominal brands; TypeScript only removes the fields at runtime.
class Base { declare private base: void }
class Child extends Base { declare private child: void }
class Other { declare private other: void }
const base = C.Service<Base, string>('base');
const child = C.Service<Child, string>('child');
const other = C.Service<Other, number>('other');
const ctx = C.make(base, 'base value');
assert.throws(() => C.get(ctx, child), /Service not found: child/);
assert.throws(() => E.runSync(E.provideContext(child, ctx)), /Service not found: child/);
assert.throws(() => E.runSync(E.provideService(child, base, 'local')), /Service not found: child/);
const broad = C.Service<Child | Other, string>('broad');
assert.throws(() => C.get(C.make(broad, 'one binding'), other), /Service not found: other/);
assert.throws(() => E.runSync(C.Service<never, string>('bottom')), /Service not found: bottom/);
assert.equal(E.runSync(E.provideService(child, C.Service<Child, string>('child'), 'supplied')), 'supplied');
const narrow = C.Service<Other, Child>('shared');
const widened = C.Service<Other, Base>('shared');
const value = new Child();
assert.equal(C.get(C.make(narrow, value), widened), value);

const paired = E.flatMap(child, s => E.map(other, n => `${s}:${n}`));
const partialService = E.provideService(paired, child, 'local');
const partialContext = E.provideContext(paired, C.make(child, 'local'));
assert.equal(E.runSyncWith(C.make(other, 42))(partialService), 'local:42');
assert.equal(E.runSyncWith(C.make(other, 42))(partialContext), 'local:42');
assert.throws(() => {
  // @ts-expect-error Other is still required.
  E.runSync(partialService);
}, /Service not found: other/);
assert.throws(() => {
  // @ts-expect-error Other is still required.
  E.runSync(partialContext);
}, /Service not found: other/);
console.log('PIN: same identifier counterexamples; both partial-provision forms infer Other');
