#!/usr/bin/env node
import { realpath } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

if (process.argv[1]) {
  realpath(process.argv[1]).then(async (entry) => {
    if (entry !== fileURLToPath(import.meta.url)) return;
    const { main } = await import('./runner.ts');
    process.exitCode = await main(process.argv.slice(2));
  });
}
