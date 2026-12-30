import { z } from 'zod';

/**
 * Validate environment variables at startup so a missing/misconfigured value
 * fails loudly and early, not deep inside a request. Only VITE_-prefixed vars
 * exist in the browser bundle; secrets never appear here.
 */
const envSchema = z.object({
  VITE_SUPABASE_URL: z.string().url('VITE_SUPABASE_URL must be a valid URL'),
  VITE_SUPABASE_ANON_KEY: z
    .string()
    .min(1, 'VITE_SUPABASE_ANON_KEY is required'),
});

const parsed = envSchema.safeParse(import.meta.env);

if (!parsed.success) {
  const issues = parsed.error.issues
    .map((i) => `  - ${i.path.join('.')}: ${i.message}`)
    .join('\n');
  throw new Error(
    `Invalid environment configuration. Check your .env.local file:\n${issues}`
  );
}

export const env = parsed.data;
