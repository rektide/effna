const initial = [
  'start:1', 'start:2', 'initial:starts=2:active=2:cleaning=0:closes=0:worker=false:observer=false',
];

const ordered = {
  id: 'bounded-files-ordered',
  outcome: { kind: 'success', value: 'ok:2,bad:line:2,ok:1' } as const,
  trace: [...initial, 'read:2',
    'second-cleaning:starts=2:active=2:cleaning=1:closes=0:worker=false:observer=false', 'close:2', 'start:3',
    'refilled:starts=3:active=2:cleaning=1:closes=1:worker=false:observer=false', 'read:3', 'close:3',
    'first-held:starts=3:active=1:cleaning=1:closes=2:worker=false:observer=false', 'read:1', 'close:1', 'observed'],
};

const cancelled = {
  id: 'bounded-files-cancel',
  outcome: { kind: 'failure', value: 'interrupted' } as const,
  trace: [...initial, 'cancel:request',
    'both-held:starts=2:active=2:cleaning=2:closes=0:worker=false:observer=false', 'close:2',
    'one-held:starts=2:active=1:cleaning=2:closes=1:worker=false:observer=false', 'close:1', 'observed'],
};

const defect = {
  id: 'bounded-files-defect',
  outcome: { kind: 'failure', value: 'read defect' } as const,
  trace: [...initial, 'read:2', 'close:2',
    'defect-held:starts=2:active=1:cleaning=1:closes=1:worker=false:observer=false', 'close:1', 'observed'],
};

type Observation = {
  id: string;
  outcome: { kind: 'success' | 'failure'; value: string };
  trace: string[];
  native: string[];
};

export const boundedFilesContracts = new Map<string, { effect: Observation; effna: Observation }>([
  [ordered.id, {
    effect: { ...ordered, native: ['Exit.Success'] },
    effna: { ...ordered, native: ['Returned'] },
  }],
  [cancelled.id, {
    effect: { ...cancelled, native: ['Exit.Failure', 'Interrupt:23'] },
    effna: { ...cancelled, native: ['Interrupted'] },
  }],
  [defect.id, {
    effect: { ...defect, native: ['Exit.Failure', 'Die:read defect'] },
    effna: { ...defect, native: ['Defect:read defect'] },
  }],
]);
