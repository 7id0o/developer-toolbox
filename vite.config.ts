import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Relative base keeps static hosting on a sub-path (for example GitHub Pages
// project sites at /repo-name/) working without extra configuration.
export default defineConfig({
  base: './',
  plugins: [react()],
  test: {
    environment: 'node',
    include: ['tests/unit/**/*.test.ts'],
  },
});
