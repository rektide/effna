// From the repo root: node design/execution/witness/bracket-reference.ts [checkout]
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { runBracketReference } from '../../../conformance/bracket-reference.ts';

const checkout = resolve(process.argv[2] ?? process.env.EFFECT_CHECKOUT ?? 'conformance/.deps/effect');
const git = (...args: string[]) => execFileSync('git', ['-C', checkout, ...args], { encoding: 'utf8' }).trim();
assert.equal(git('rev-parse', 'HEAD'), '82904fe2d693f175e1cad7e0d755d6538ae8490a');
assert.equal(git('status', '--porcelain'), '');
await runBracketReference(pathToFileURL(resolve(checkout, 'packages/effect/src') + '/'));
