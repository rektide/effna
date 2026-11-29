const id = 'managed-disposal-fault';
const trace = [
  'layer:build', 'worker:shared-service', 'first:start', 'layer:releasing',
  'overlap:start', 'gate:open', 'layer:died', 'disposers:observed',
];
const effnaDispose = (at: string) => [
  `${at}:threw:ScopeCleanupError`, `${at}:body:Ok:null`, `${at}:release:Error(release-marker)`,
];

export const managedDisposalFault = {
  effect: {
    id, outcome: { kind: 'failure' as const, value: 'Failure' }, trace,
    native: [
      'worker:Exit.Failure', 'worker:Interrupt',
      'late:during:Exit.Failure', 'late:during:Die:String(ManagedRuntime disposed)',
      'first:Exit.Failure', 'first:Die:Error(release-marker)',
      'overlap:Exit.Success', 'overlap:value:undefined',
      'later:Exit.Success', 'later:value:undefined',
      'late:after:Exit.Failure', 'late:after:Die:String(ManagedRuntime disposed)',
    ],
  },
  effna: {
    id, outcome: { kind: 'failure' as const, value: 'ScopeCleanupError' }, trace,
    native: [
      'worker:Interrupted', 'late:during:AdmissionClosed',
      ...effnaDispose('first'), ...effnaDispose('overlap'), ...effnaDispose('later'),
      'disposals:same-error', 'late:after:AdmissionClosed', 'sink:length:0',
    ],
  },
};
