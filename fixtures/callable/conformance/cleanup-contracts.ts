// Expected records for the deliberately different native projections. These
// are not imported by the probes; each probe reports what it observed.
type CleanupObservation = {
  id: string;
  outcome: { kind: 'failure'; value: string };
  trace: string[];
  native: string[];
};

const effectExit = (at: string, ...reasons: string[]) =>
  [`${at}:Exit.Failure`, ...reasons.map((reason) => `${at}:${reason}`)];
const effnaFault = (body: string) => [
  'outer:ScopeCleanupError', `outer:body:${body}`, 'outer:release:cleanup-marker',
  'worker:Defect', 'worker:ScopeCleanupError', `worker:body:${body}`, 'worker:release:cleanup-marker',
  'sink:length:0',
];
const bodyFailure = 'Fail:body-marker';
const bodyErr = 'Err:body-marker';
const bodyDie = 'Die:body-marker';
const cleanupDie = 'Die:Error(cleanup-marker)';
const interrupt = 'Interrupt:23';
const mixed = [
  ...effectExit('inner', bodyFailure), ...effectExit('outer', bodyDie, cleanupDie),
  ...effectExit('worker', bodyDie, cleanupDie),
];

export const cleanupContracts = new Map<string, { effect: CleanupObservation; effna: CleanupObservation }>();
function expect(mode: string, trace: string[], effect: string[], effna: string[],
    effectValue: string, effnaValue: string, effnaTrace = trace) {
  const id = `scope-cleanup-${mode}`;
  cleanupContracts.set(id, {
    effect: { id, outcome: { kind: 'failure', value: effectValue }, trace, native: effect },
    effna: { id, outcome: { kind: 'failure', value: effnaValue }, trace: effnaTrace, native: effna },
  });
}

expect('throw', ['body', 'inner', 'cleanup:throw', 'outer', 'observed'],
  mixed, [`inner:${bodyErr}`, ...effnaFault(bodyErr)], 'Die,Die', 'Defect');
expect('gated', ['body', 'inner', 'cleanup:wait', 'gate:open', 'cleanup:defect', 'outer', 'observed'],
  mixed, [`inner:${bodyErr}`, ...effnaFault(bodyErr)], 'Die,Die', 'Defect');
expect('success-throw', ['body', 'inner', 'cleanup:throw', 'outer', 'observed'], [
  'inner:Exit.Success', 'inner:value:body-value', ...effectExit('outer', cleanupDie), ...effectExit('worker', cleanupDie),
], ['inner:Ok:body-value', ...effnaFault('Ok:body-value')], 'Die', 'Defect');
expect('err-clean', ['body', 'inner', 'cleanup:ok', 'outer', 'observed'], [
  ...effectExit('inner', bodyFailure), ...effectExit('outer', bodyFailure), ...effectExit('worker', bodyFailure),
], [`inner:${bodyErr}`, `outer:${bodyErr}`, 'worker:Failure:body-marker', 'sink:length:0'], 'Fail', 'Failure');

expect('interrupt-throw', [
  'body', 'cancel:request', 'inner', 'cleanup:wait', 'gate:open', 'cleanup:throw', 'outer', 'on-interrupt', 'observed',
], [
  ...effectExit('inner', interrupt), ...effectExit('outer', interrupt, cleanupDie),
  'on-interrupt:23', ...effectExit('worker', interrupt, cleanupDie),
], ['inner:cancel', 'inner:none', 'outer:cancel', 'worker:Interrupted', 'sink:length:1', 'sink:release:cleanup-marker'],
  'Interrupt,Die', 'Interrupted');

const lateRelease = ['body', 'inner', 'cleanup:wait', 'cancel:request', 'gate:open', 'cleanup:defect', 'outer'];
expect('late-interrupt', [...lateRelease, 'on-interrupt', 'observed'], [
  ...effectExit('inner', bodyFailure), ...effectExit('outer', bodyDie, cleanupDie, interrupt),
  'on-interrupt:23', ...effectExit('worker', bodyDie, cleanupDie, interrupt),
], [`inner:${bodyErr}`, ...effnaFault(bodyErr)], 'Die,Die,Interrupt', 'Defect', [...lateRelease, 'observed']);
