// NORTHSTAR AI — Supabase Edge Function (Deno runtime).
//
// Responsibilities:
//  - Verify the caller via their JWT (no anonymous access).
//  - Enforce a per-user daily message cap.
//  - Gather a COMPACT, cross-module summary of ONLY the caller's data, honoring
//    the user's ai_modules privacy preference.
//  - Call Gemini (key is a server-side secret, never shipped to the browser).
//  - Persist the exchange to ai_messages for history + usage counting.
//
// Provider abstraction: the Gemini call is isolated in callGemini(); swapping to
// another provider or model is a localized change. Model is config-driven.
//
// Secrets (set via `supabase secrets set`):
//   GEMINI_API_KEY   — required
//   GEMINI_MODEL     — optional, defaults to a cost-efficient flash model
//
// This file targets the Deno edge runtime; the // @ts-nocheck keeps the app's
// browser TypeScript build (Node/Vite) from trying to type-check Deno globals.
// @ts-nocheck
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const DAILY_LIMIT = Number(Deno.env.get('AI_DAILY_LIMIT') ?? '50');
const MODEL = Deno.env.get('GEMINI_MODEL') ?? 'gemini-1.5-flash';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization') ?? '';
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;

    // Client bound to the caller's JWT — all reads below run under their RLS.
    const supabase = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const {
      data: { user },
      error: userErr,
    } = await supabase.auth.getUser();
    if (userErr || !user) {
      return json({ error: 'Unauthorized' }, 401);
    }

    const body = await req.json().catch(() => ({}));
    const mode: 'chat' | 'briefing' = body.mode === 'briefing' ? 'briefing' : 'chat';
    const message: string = (body.message ?? '').toString().slice(0, 2000);
    const conversationId: string | null = body.conversation_id ?? null;

    if (mode === 'chat' && !message.trim()) {
      return json({ error: 'Empty message' }, 400);
    }

    // --- Daily usage cap ---
    const since = new Date();
    since.setHours(0, 0, 0, 0);
    const { count } = await supabase
      .from('ai_messages')
      .select('id', { count: 'exact', head: true })
      .eq('role', 'user')
      .gte('created_at', since.toISOString());
    if ((count ?? 0) >= DAILY_LIMIT) {
      return json(
        {
          error: 'daily_limit',
          reply: `You've reached today's AI limit (${DAILY_LIMIT}). It resets tomorrow.`,
        },
        429
      );
    }

    // --- Gather compact, privacy-aware context (caller's own rows only) ---
    const context = await buildContext(supabase, user.id);

    const geminiKey = Deno.env.get('GEMINI_API_KEY');
    if (!geminiKey) {
      return json(
        { error: 'not_configured', reply: 'AI is not configured yet (missing GEMINI_API_KEY).' },
        200
      );
    }

    const prompt =
      mode === 'briefing'
        ? briefingPrompt(context)
        : chatPrompt(context, message);

    const reply = await callGemini(geminiKey, MODEL, prompt);

    // --- Persist exchange (chat only) ---
    if (mode === 'chat') {
      let convId = conversationId;
      if (!convId) {
        const { data: conv } = await supabase
          .from('ai_conversations')
          .insert({ user_id: user.id, title: message.slice(0, 60) })
          .select()
          .single();
        convId = conv?.id ?? null;
      }
      if (convId) {
        await supabase.from('ai_messages').insert([
          { user_id: user.id, conversation_id: convId, role: 'user', content: message },
          { user_id: user.id, conversation_id: convId, role: 'assistant', content: reply },
        ]);
      }
      return json({ reply, conversation_id: convId }, 200);
    }

    // Briefing: cache one per day.
    await supabase.from('ai_insights').upsert(
      {
        user_id: user.id,
        kind: 'daily_briefing',
        content: reply,
        generated_for: new Date().toISOString().slice(0, 10),
      },
      { onConflict: 'user_id,kind,generated_for' }
    );
    return json({ reply }, 200);
  } catch (e) {
    return json({ error: 'server_error', detail: String(e) }, 500);
  }
});

function json(obj: unknown, status: number) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

async function buildContext(supabase: any, userId: string) {
  // Read the user's AI-module privacy preference.
  const { data: profile } = await supabase
    .from('profiles')
    .select('preferences')
    .eq('id', userId)
    .maybeSingle();
  const allowed: string[] | null = profile?.preferences?.ai_modules ?? null;
  const can = (m: string) => !allowed || allowed.includes(m);

  const ctx: Record<string, unknown> = {};

  if (can('planner')) {
    const { data } = await supabase
      .from('tasks')
      .select('title,status,due_at,priority')
      .neq('status', 'done')
      .order('due_at', { ascending: true })
      .limit(15);
    ctx.open_tasks = data ?? [];
  }
  if (can('goals')) {
    const { data: goals } = await supabase
      .from('goals')
      .select('title,progress,status')
      .eq('status', 'active')
      .limit(10);
    ctx.goals = goals ?? [];
    const { data: habits } = await supabase
      .from('habit_stats')
      .select('name,current_streak')
      .limit(10);
    ctx.habit_streaks = habits ?? [];
  }
  if (can('academics')) {
    const { data } = await supabase
      .from('assignments')
      .select('title,due_at,status,type')
      .neq('status', 'graded')
      .order('due_at', { ascending: true })
      .limit(10);
    ctx.upcoming_assignments = data ?? [];
  }
  if (can('finances')) {
    const { data } = await supabase
      .from('monthly_spending')
      .select('category,spent')
      .limit(10);
    ctx.monthly_spending = data ?? [];
  }
  return ctx;
}

function systemPreamble() {
  return `You are Northstar AI, the assistant inside NORTHSTAR, a personal operating system.
Be concise, warm, and practical. Use the provided JSON context, which is the user's
own data. If the context is empty, say so briefly and encourage adding data. Never
invent data that isn't in the context. Format with short paragraphs or tight bullet lists.`;
}

function chatPrompt(ctx: unknown, message: string) {
  return `${systemPreamble()}

USER DATA (JSON):
${JSON.stringify(ctx)}

USER QUESTION:
${message}`;
}

function briefingPrompt(ctx: unknown) {
  return `${systemPreamble()}

Write a short daily briefing (3-5 sentences max) for the user based on this data.
Highlight what needs attention today, acknowledge momentum (streaks, progress),
and suggest one focus. Be encouraging and specific.

USER DATA (JSON):
${JSON.stringify(ctx)}`;
}

// --- Provider boundary: Gemini. Swap model/provider here only. ---
async function callGemini(apiKey: string, model: string, prompt: string): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.6, maxOutputTokens: 500 },
    }),
  });
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`Gemini error ${res.status}: ${detail.slice(0, 200)}`);
  }
  const data = await res.json();
  const text =
    data?.candidates?.[0]?.content?.parts?.map((p: any) => p.text).join('') ??
    'I could not generate a response right now.';
  return text.trim();
}
