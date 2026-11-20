const shared = {
  id: 'map-error-drain',
  outcome: { kind: 'failure', value: 'interrupted' } as const,
  trace: ['direct', 'mapped'].flatMap((mode) => [
    'accepted:7', 'parked', 'cancel:request', 'cleaning',
    'held:worker=false:observer=false:releases=0:translations=0',
    'gate:open', 'flushed:7', 'disconnected', 'observed', 'final:releases=1:translations=0',
  ].map((event) => `${mode}:${event}`)),
};

export const mapErrorDrain = {
  effect: { ...shared, native: ['direct:Exit.Failure', 'direct:Interrupt:23', 'mapped:Exit.Failure', 'mapped:Interrupt:23'] },
  effna: { ...shared, native: ['direct:Interrupted', 'mapped:Interrupted'] },
};
