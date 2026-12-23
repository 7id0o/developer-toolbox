import { resolve } from 'node:path';
import { defineConfig } from 'vite';

// Bundle the terminal command into one Node ESM file with a shebang.
// The CLI reuses the pure tool modules in src/tools and needs no runtime dependencies.
export default defineConfig({
  build: {
    ssr: resolve(import.meta.dirname, 'src/cli/main.ts'),
    outDir: 'dist-cli',
    emptyOutDir: true,
    target: 'node20',
    minify: false,
    rollupOptions: {
      output: {
        entryFileNames: 'dtb.js',
        banner: '#!/usr/bin/env node',
      },
    },
  },
});
