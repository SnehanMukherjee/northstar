import { defineConfig } from 'vitest/config';

/**
 * Integration tests that require a running local Supabase (RLS verification).
 * Kept separate from the default unit config so `npm test` stays fast and
 * database-free. Run with:
 *   npx vitest run --config vitest.integration.config.ts
 */
export default defineConfig({
  test: {
    include: ['supabase/tests/**/*.test.ts'],
    environment: 'node',
    testTimeout: 30_000,
    hookTimeout: 30_000,
  },
});
