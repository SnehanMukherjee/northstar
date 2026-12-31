import { useState, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { sendChat, requestBriefing, fetchTodayBriefing } from './api';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

/** Local chat session state backed by the Edge Function. */
export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const send = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || sending) return;
      setMessages((m) => [...m, { role: 'user', content: trimmed }]);
      setSending(true);
      try {
        const res = await sendChat(trimmed, conversationId);
        if (res.conversation_id) setConversationId(res.conversation_id);
        setMessages((m) => [...m, { role: 'assistant', content: res.reply }]);
      } finally {
        setSending(false);
      }
    },
    [conversationId, sending]
  );

  const reset = useCallback(() => {
    setMessages([]);
    setConversationId(null);
  }, []);

  return { messages, send, sending, reset };
}

/** Today's cached briefing (read-only); generate on demand via requestBriefing. */
export function useBriefing() {
  return useQuery({
    queryKey: ['ai_briefing', 'today'],
    queryFn: fetchTodayBriefing,
    staleTime: 1000 * 60 * 30,
  });
}

export { requestBriefing };
