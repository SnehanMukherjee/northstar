import { supabase } from '@/lib/supabase';
import type { Tables } from '@/types/database.types';

export type AiMessage = Tables<'ai_messages'>;
export type AiInsight = Tables<'ai_insights'>;

export interface ChatResponse {
  reply: string;
  conversation_id: string | null;
  error?: string;
}

/**
 * Calls the northstar-ai Edge Function. The browser never sees the Gemini key;
 * it only invokes the trusted function with the user's session.
 */
export async function sendChat(
  message: string,
  conversationId: string | null
): Promise<ChatResponse> {
  const { data, error } = await supabase.functions.invoke('northstar-ai', {
    body: { mode: 'chat', message, conversation_id: conversationId },
  });
  if (error) {
    // functions.invoke surfaces non-2xx as error; still try to read a reply.
    return {
      reply:
        'The AI service is unavailable. Make sure the northstar-ai function is deployed and GEMINI_API_KEY is set.',
      conversation_id: conversationId,
      error: error.message,
    };
  }
  return data as ChatResponse;
}

/** Request (and cache) today's dashboard briefing. */
export async function requestBriefing(): Promise<string | null> {
  const { data, error } = await supabase.functions.invoke('northstar-ai', {
    body: { mode: 'briefing' },
  });
  if (error) return null;
  return (data as { reply?: string })?.reply ?? null;
}

/** Read today's cached briefing from the DB (no AI call). */
export async function fetchTodayBriefing(): Promise<string | null> {
  const today = new Date().toISOString().slice(0, 10);
  const { data } = await supabase
    .from('ai_insights')
    .select('content')
    .eq('kind', 'daily_briefing')
    .eq('generated_for', today)
    .maybeSingle();
  return data?.content ?? null;
}
