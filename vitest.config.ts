import { defineConfig } from 'vitest/config';
import path from 'node:path';

/**
 * Vitest config kept separate from vite.config.ts so the production build uses
 * Vite's own defineConfig (which doesn't accept a `test` block). No React plugin
 * here: Vitest transforms TSX via esbuild, and avoiding the plugin sidesteps a
 * Vite 6 / Vitest 2 plugin-type overload mismatch under tsc.
 */
export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: true,
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    exclude: ['node_modules', 'dist', 'supabase/**'],
  },
});
