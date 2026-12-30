/**
 * Supabase-generated database types.
 *
 * This is a PLACEHOLDER so the app type-checks before any tables exist.
 * Regenerate it from the real schema once migrations are applied:
 *
 *   npm run db:types
 *
 * (which runs: supabase gen types typescript --local > src/types/database.types.ts)
 */
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: Record<string, never>;
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
