/**
 * Row-Level Security verification.
 *
 * Proves the security backbone: one user cannot read or write another user's
 * rows. This is a Phase 0 exit criterion and must pass before auth ships.
 *
 * It needs a running local Supabase (`supabase start`) and these env vars:
 *   SUPABASE_URL                e.g. http://127.0.0.1:54321
 *   SUPABASE_ANON_KEY           local anon key (from `supabase status`)
 *   SUPABASE_SERVICE_ROLE_KEY   local service-role key (for test user setup/teardown)
 *
 * Run it with the dedicated config so it is NOT part of the normal unit suite
 * (which runs without a database):
 *   npx vitest run --config vitest.integration.config.ts
 *
 * As new user-owned tables are added in later phases, extend TABLES below.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const URL = process.env.SUPABASE_URL;
const ANON = process.env.SUPABASE_ANON_KEY;
const SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY;

const ready = Boolean(URL && ANON && SERVICE);

// Tables to verify. Each later migration adds its tables here.
const TABLES = ['profiles'] as const;

describe.runIf(ready)('Row-Level Security', () => {
  const admin = createClient(URL!, SERVICE!, {
    auth: { persistSession: false },
  });

  let userA: { id: string; client: SupabaseClient };
  let userB: { id: string; client: SupabaseClient };

  async function makeUser(email: string) {
    const password = 'Password123!';
    const { data, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    if (error) throw error;
    const client = createClient(URL!, ANON!, {
      auth: { persistSession: false },
    });
    const { error: signInErr } = await client.auth.signInWithPassword({
      email,
      password,
    });
    if (signInErr) throw signInErr;
    return { id: data.user!.id, client };
  }

  beforeAll(async () => {
    const stamp = Date.now();
    userA = await makeUser(`rls-a-${stamp}@example.test`);
    userB = await makeUser(`rls-b-${stamp}@example.test`);
  });

  afterAll(async () => {
    if (userA) await admin.auth.admin.deleteUser(userA.id);
    if (userB) await admin.auth.admin.deleteUser(userB.id);
  });

  it('both test clients are authenticated as the right users', async () => {
    // Guard against a false pass: if a client were unauthenticated it would
    // also "see nothing", making the isolation tests meaningless.
    const a = await userA.client.auth.getUser();
    const b = await userB.client.auth.getUser();
    expect(a.data.user?.id).toBe(userA.id);
    expect(b.data.user?.id).toBe(userB.id);
    expect(userA.id).not.toBe(userB.id);
  });

  it('a user can read their own profile (positive control)', async () => {
    const { data, error } = await userA.client
      .from('profiles')
      .select('id')
      .eq('id', userA.id)
      .single();
    expect(error).toBeNull();
    expect(data?.id).toBe(userA.id);

    // And user B can read B's own profile — proves B is a working, authed client.
    const { data: bOwn } = await userB.client
      .from('profiles')
      .select('id')
      .eq('id', userB.id)
      .single();
    expect(bOwn?.id).toBe(userB.id);
  });

  it('user B cannot SELECT user A rows', async () => {
    for (const table of TABLES) {
      const { data } = await userB.client
        .from(table)
        .select('*')
        .eq(table === 'profiles' ? 'id' : 'user_id', userA.id);
      // RLS returns zero rows rather than an error for forbidden selects.
      expect(data ?? []).toHaveLength(0);
    }
  });

  it('user B cannot UPDATE user A profile', async () => {
    const { data } = await userB.client
      .from('profiles')
      .update({ display_name: 'hacked' })
      .eq('id', userA.id)
      .select();
    // No rows matched under B's RLS scope -> nothing updated.
    expect(data ?? []).toHaveLength(0);

    // Confirm A's row is untouched.
    const { data: check } = await admin
      .from('profiles')
      .select('display_name')
      .eq('id', userA.id)
      .single();
    expect(check?.display_name).not.toBe('hacked');
  });

  it('user B cannot DELETE user A profile', async () => {
    await userB.client.from('profiles').delete().eq('id', userA.id);
    const { data } = await admin
      .from('profiles')
      .select('id')
      .eq('id', userA.id)
      .single();
    expect(data?.id).toBe(userA.id); // still there
  });
});

describe.skipIf(ready)('Row-Level Security (skipped)', () => {
  it('needs a local Supabase + env vars; see file header', () => {
    expect(true).toBe(true);
  });
});
