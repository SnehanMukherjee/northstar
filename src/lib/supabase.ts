import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database.types';
import { env } from './env';

/**
 * The single Supabase client for the browser.
 *
 * It uses the ANON key, which is safe to ship: it only grants access in
 * combination with a logged-in user's session, and the database enforces
 * Row-Level Security so a user can never read another user's rows.
 *
 * The service-role key and the Gemini key are SECRETS and live only inside
 * Supabase Edge Functions — never in this bundle.
 */
export const supabase = createClient<Database>(
  env.VITE_SUPABASE_URL,
  env.VITE_SUPABASE_ANON_KEY,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
);
