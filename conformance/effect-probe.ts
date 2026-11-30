import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { runIncrementalLinesReference } from './incremental-lines-reference.ts';
import { runEffectRuntimeReference } from './effect-runtime-reference.ts';
import { runBracketReference } from './bracket-reference.ts';
import { runMaskReference } from './mask-reference.ts';
import { runSelfStopReference } from './self-stop-reference.ts';
import { runContextReference } from './context-reference.ts';

import { runBaseReference } from './base-reference.ts';

// Load public modules from the exact checkout verified by the runner. The
// version on npm is not built from this commit.
const source = pathToFileURL(resolve(process.argv[2], 'packages/effect/src') + '/');
await runBaseReference(source, process.argv[3] === '--negative-control');
await runIncrementalLinesReference(source);
await runEffectRuntimeReference(source);
await runBracketReference(source);
await runMaskReference(source);
await runSelfStopReference(source);
await runContextReference(source);
