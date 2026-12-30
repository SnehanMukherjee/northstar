import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { z } from 'zod';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  Input,
} from '@/components/ui';
import {
  signInWithPassword,
  signUpWithPassword,
  signInWithOAuth,
} from './api';
import { enabledOAuthProviders } from './providers';

const credentialsSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

type Mode = 'signin' | 'signup';

export default function AuthPage() {
  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const parsed = credentialsSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signin') {
        await signInWithPassword(email, password);
        // AuthProvider picks up the session; the router redirects.
      } else {
        await signUpWithPassword(email, password);
        setNotice('Check your email to confirm your account, then sign in.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  }

  async function onOAuth(providerId: Parameters<typeof signInWithOAuth>[0]) {
    setError(null);
    try {
      await signInWithOAuth(providerId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'OAuth sign-in failed.');
    }
  }

  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-base px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-2 text-center">
          <div className="flex size-12 items-center justify-center rounded-lg bg-accent/10 text-accent">
            <Sparkles className="size-6" />
          </div>
          <h1 className="font-display text-2xl font-semibold tracking-tight">
            NORTHSTAR
          </h1>
          <p className="text-sm text-muted">Your personal operating system.</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>
              {mode === 'signin' ? 'Welcome back' : 'Create your account'}
            </CardTitle>
            <CardDescription>
              {mode === 'signin'
                ? 'Sign in to continue.'
                : 'Start organizing your life.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {enabledOAuthProviders().length > 0 && (
              <div className="space-y-2">
                {enabledOAuthProviders().map((p) => (
                  <Button
                    key={p.id}
                    variant="secondary"
                    className="w-full"
                    type="button"
                    onClick={() => onOAuth(p.id)}
                  >
                    {p.label}
                  </Button>
                ))}
                <div className="flex items-center gap-3 py-1">
                  <div className="h-px flex-1 bg-border" />
                  <span className="text-xs text-subtle">or</span>
                  <div className="h-px flex-1 bg-border" />
                </div>
              </div>
            )}

            <form onSubmit={onSubmit} className="space-y-3">
              <div className="space-y-1.5">
                <label htmlFor="email" className="text-sm text-muted">
                  Email
                </label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="password" className="text-sm text-muted">
                  Password
                </label>
                <Input
                  id="password"
                  type="password"
                  autoComplete={
                    mode === 'signin' ? 'current-password' : 'new-password'
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>

              {error && (
                <p role="alert" className="text-sm text-danger">
                  {error}
                </p>
              )}
              {notice && (
                <p className="text-sm text-success">{notice}</p>
              )}

              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting
                  ? 'Please wait…'
                  : mode === 'signin'
                    ? 'Sign in'
                    : 'Create account'}
              </Button>
            </form>

            <p className="text-center text-sm text-muted">
              {mode === 'signin' ? "Don't have an account?" : 'Already have one?'}{' '}
              <button
                type="button"
                className="font-medium text-accent hover:underline"
                onClick={() => {
                  setMode(mode === 'signin' ? 'signup' : 'signin');
                  setError(null);
                  setNotice(null);
                }}
              >
                {mode === 'signin' ? 'Sign up' : 'Sign in'}
              </button>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
