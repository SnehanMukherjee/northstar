import { useEffect, useRef } from 'react';
import { Send, Sparkles, User } from 'lucide-react';
import { Button, Input } from '@/components/ui';
import { cn } from '@/lib/utils';
import { useChat } from './hooks';
import { useState } from 'react';

const SUGGESTIONS = [
  'How does my week look?',
  'What should I focus on today?',
  'Am I over budget this month?',
  'How are my habit streaks?',
];

/** Reusable chat surface used by the AI page (and can mount in a side sheet). */
export function AiChat() {
  const { messages, send, sending } = useChat();
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim()) return;
    send(input);
    setInput('');
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 space-y-4 overflow-y-auto">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 py-10 text-center">
            <div className="flex size-12 items-center justify-center rounded-xl bg-accent/15 text-accent">
              <Sparkles className="size-6" />
            </div>
            <div>
              <p className="font-medium">Ask Northstar AI</p>
              <p className="text-sm text-muted">
                It understands your tasks, goals, grades, and spending.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="rounded-full border border-border bg-surface px-3 py-1.5 text-sm text-muted transition-colors hover:border-accent hover:text-foreground"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m, i) => (
            <Bubble key={i} role={m.role} content={m.content} />
          ))
        )}
        {sending ? (
          <div className="flex items-center gap-2 text-sm text-muted">
            <Sparkles className="size-4 animate-pulse text-accent" />
            Thinking…
          </div>
        ) : null}
        <div ref={endRef} />
      </div>

      <form onSubmit={submit} className="mt-4 flex gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Message Northstar AI…"
          disabled={sending}
        />
        <Button
          type="submit"
          size="icon"
          disabled={sending || !input.trim()}
          aria-label="Send"
        >
          <Send className="size-4" />
        </Button>
      </form>
    </div>
  );
}

function Bubble({
  role,
  content,
}: {
  role: 'user' | 'assistant';
  content: string;
}) {
  const isUser = role === 'user';
  return (
    <div className={cn('flex gap-3', isUser && 'flex-row-reverse')}>
      <div
        className={cn(
          'flex size-8 shrink-0 items-center justify-center rounded-full',
          isUser ? 'bg-elevated text-muted' : 'bg-accent/15 text-accent'
        )}
      >
        {isUser ? <User className="size-4" /> : <Sparkles className="size-4" />}
      </div>
      <div
        className={cn(
          'max-w-[80%] whitespace-pre-wrap rounded-lg px-3 py-2 text-sm',
          isUser
            ? 'bg-accent text-accent-foreground'
            : 'bg-surface text-foreground'
        )}
      >
        {content}
      </div>
    </div>
  );
}
