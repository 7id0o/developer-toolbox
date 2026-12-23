#!/usr/bin/env node
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const entry = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'dist-cli', 'dtb.js');

if (!existsSync(entry)) {
  console.error('dtb is not built yet. Run "npm run build:cli" in the developer-toolbox project, then try again.');
  process.exit(1);
}

await import(pathToFileURL(entry).href);
