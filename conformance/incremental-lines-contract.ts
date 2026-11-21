export const incrementalLinesMatchedCases = [
  'incremental-lines-framing', 'incremental-lines-eof', 'incremental-lines-early-stop', 'incremental-lines-read-error',
];

type Observation = {
  id: string;
  outcome: { kind: 'success' | 'failure'; value: string };
  trace: string[];
  native: string[];
};

const bare = 'incremental-lines-bare-cr';
const utf8 = 'incremental-lines-invalid-utf8';

export const incrementalLinesContracts = new Map<string, { effect: Observation; effna: Observation }>([
  [bare, {
    effect: {
      id: bare,
      outcome: { kind: 'success', value: 'ok:2' },
      trace: ['0:line:1:{"id":"one"}', '0:line:2:{"id":"two"}', '0:pulls:3'],
      native: ['CR terminates a line'],
    },
    effna: {
      id: bare,
      outcome: { kind: 'failure', value: 'record:1:invalid JSON' },
      trace: ['0:line:1:{"id":"one"}\r{"id":"two"}', '0:pulls:2'],
      native: ['LF terminates a line'],
    },
  }],
  [utf8, {
    effect: {
      id: utf8,
      outcome: { kind: 'failure', value: 'ok:1,record:2:invalid JSON' },
      trace: ['0:line:1:{"id":"�"}', '0:pulls:4', '1:line:1:{"id":"ok"}', '1:line:2:�', '1:pulls:3'],
      native: ['replacement U+FFFD'],
    },
    effna: {
      id: utf8,
      outcome: { kind: 'failure', value: 'record:1:invalid UTF-8,record:2:invalid UTF-8' },
      trace: ['0:pulls:3', '1:line:1:{"id":"ok"}', '1:pulls:3'],
      native: ['strict UTF-8 record rejection'],
    },
  }],
]);
