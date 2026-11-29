import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { isDeepStrictEqual, promisify } from 'node:util';
import { cleanupContracts } from './cleanup-contracts.ts';
import { bracketCases } from './bracket-reference.ts';
import { maskCases } from './mask-reference.ts';
import { managedDisposalFault } from './managed-contract.ts';
import { mapErrorDrain } from './map-error-drain-contract.ts';
import { journalDeadline, journalDeadlineCallerCancel } from './journal-deadline-contracts.ts';
import { boundedFilesContracts } from './bounded-files-contract.ts';
import { noticeQueueEnd, noticeQueueShutdown } from './notice-queue-contracts.ts';
import { receiptReconcileBeforeCommit, receiptReconcileAfterCommit } from './receipt-reconcile-contracts.ts';
import { incrementalLinesMatchedCases, incrementalLinesContracts } from './incremental-lines-contract.ts';

const here = import.meta.dirname;
const effectCommit = '82904fe2d693f175e1cad7e0d755d6538ae8490a';
const effectVersion = '4.1.4';
const zenaVersion = '0.0.2-preview.1';
const exec = promisify(execFile);

type Observation = {
  id: string;
  outcome: { kind: 'success' | 'failure'; value: string };
  trace: string[];
  native?: string[];
};

const adaptedContracts = new Map<string, { effect: Required<Observation>; effna: Required<Observation> }>([
  ...cleanupContracts,
  [managedDisposalFault.effect.id, managedDisposalFault],
  [mapErrorDrain.effect.id, mapErrorDrain],
  [journalDeadline.effect.id, journalDeadline],
  [journalDeadlineCallerCancel.effect.id, journalDeadlineCallerCancel],
  ...boundedFilesContracts,
  [noticeQueueEnd.effect.id, noticeQueueEnd],
  [noticeQueueShutdown.effect.id, noticeQueueShutdown],
  [receiptReconcileBeforeCommit.effect.id, receiptReconcileBeforeCommit],
  [receiptReconcileAfterCommit.effect.id, receiptReconcileAfterCommit],
  ...incrementalLinesContracts,
]);
const cases = [
  'typed-short-circuit', 'retry-exhaustion', 'scope-close',
  ...adaptedContracts.keys(),
  ...incrementalLinesMatchedCases,
  'program-cause-replay', 'program-catch-if', 'program-finalizer-defect',
  'stop-pre-inline', 'stop-pre-parked', 'stop-live-parked', 'stop-completion-first',
  'IC-START-HOOK', 'IC-START-HOOK-THROW', 'IC-SAME-TURN',
  ...bracketCases,
  ...maskCases,
];

async function run(file: string, args: string[], cwd = here) {
  return (await exec(file, args, { cwd, timeout: 60_000 })).stdout;
}

async function effectProbe(negative: boolean) {
  const checkout = resolve(process.env.EFFECT_CHECKOUT ?? resolve(here, '.deps/effect'));
  const git = (...args: string[]) => run('git', ['-C', checkout, ...args]);
  const head = (await git('rev-parse', '--verify', 'HEAD')).trim();
  if (head !== effectCommit) throw new Error(`Expected Effect commit ${effectCommit}, got ${head}`);
  const changed = await git('status', '--porcelain', '--untracked-files=all', '--', 'packages/effect');
  if (changed) throw new Error(`Effect package must be unmodified:\n${changed.trimEnd()}`);
  const manifest = JSON.parse(await readFile(resolve(checkout, 'packages/effect/package.json'), 'utf8'));
  if (manifest.version !== effectVersion) throw new Error(`Expected effect@${effectVersion}, got ${manifest.version}`);
  return run(process.execPath, ['effect-probe.ts', checkout, ...(negative ? ['--negative-control'] : [])]);
}

async function effnaProbe() {
  const setting = process.env.ZENA ?? 'zena';
  const zena = /[\\/]/.test(setting) ? resolve(setting) : setting;
  const version = (await run(zena, ['--version'])).trim();
  const actual = /^zena (\S+)/.exec(version)?.[1];
  if (actual !== zenaVersion) throw new Error(`Expected Zena ${zenaVersion}, got ${version}`);
  return run(zena, ['run', '--no-cache', 'effna-probe.zena']);
}

function isTrace(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function records(stdout: string) {
  const observations = new Map<string, Observation>();
  for (const line of stdout.split(/\r?\n/)) {
    if (!line.startsWith('CONTRACT ')) continue;
    const record = JSON.parse(line.slice('CONTRACT '.length));
    const id = record?.id;
    if (!cases.includes(id)) throw new Error(`Unexpected contract: ${JSON.stringify(id)}`);
    if (observations.has(id)) throw new Error(`Duplicate contract: ${id}`);
    if (!['success', 'failure'].includes(record.outcome?.kind) || typeof record.outcome?.value !== 'string' ||
        !isTrace(record.trace) || (adaptedContracts.has(id) ? !isTrace(record.native) : 'native' in record)) {
      throw new Error(`Malformed observation for ${id}: ${line}`);
    }
    observations.set(id, record);
  }
  const missing = cases.filter((id) => !observations.has(id));
  if (missing.length) throw new Error(`Missing contract observations: ${missing.join(', ')}\n${stdout}`);
  return observations;
}

async function observe(side: string, probe: () => Promise<string>, setup: string) {
  try {
    const observations = records(await probe());
    console.log(`${side}: ran ${observations.size} scenarios`);
    return observations;
  } catch (error) {
    console.error(`${side}: probe did not complete; ${setup}`, error);
    return undefined;
  }
}

export async function main(args: string[]) {
  const negative = args.length === 1 && args[0] === '--negative-control';
  if (args.length !== 0 && !negative) {
    console.error('Usage: node conformance/run.ts [--negative-control]');
    return 2;
  }
  const [effect, effna] = await Promise.all([
    observe(`Effect ${effectVersion}@${effectCommit.slice(0, 8)}`, () => effectProbe(negative),
      'see conformance/README.md for the pinned checkout or set EFFECT_CHECKOUT.'),
    observe(`Effna on Zena ${zenaVersion}`, effnaProbe,
      'see conformance/README.md for the pinned CLI or set ZENA.'),
  ]);
  if (!effect || !effna) {
    console.error('No comparison: both probes must complete.');
    return 2;
  }
  let mismatches = 0;
  for (const id of cases) {
    const reference = effect.get(id);
    const current = effna.get(id);
    const adapted = adaptedContracts.get(id);
    const pair = `  Effect: ${JSON.stringify(reference)}\n  Effna:  ${JSON.stringify(current)}`;
    if (adapted && isDeepStrictEqual(reference, adapted.effect) && isDeepStrictEqual(current, adapted.effna)) {
      console.log(`ADAPTED ${id}\n${pair}`);
    } else if (!adapted && isDeepStrictEqual(reference, current)) {
      console.log(`MATCH ${id}`);
    } else {
      mismatches += 1;
      console.error(`MISMATCH ${id}\n${pair}`);
      if (adapted) {
        if (!isDeepStrictEqual(reference, adapted.effect)) console.error(`  Expected Effect: ${JSON.stringify(adapted.effect)}`);
        if (!isDeepStrictEqual(current, adapted.effna)) console.error(`  Expected Effna:  ${JSON.stringify(adapted.effna)}`);
      }
    }
  }
  if (negative && !mismatches) {
    console.error('Negative control failed to produce a mismatch.');
    return 2;
  }
  return mismatches ? 1 : 0;
}
