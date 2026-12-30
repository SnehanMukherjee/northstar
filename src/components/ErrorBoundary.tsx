import { Component, type ReactNode } from 'react';
import { Button } from '@/components/ui';

interface State {
  error: Error | null;
}

/**
 * Catches render-time errors so a single broken component doesn't white-screen
 * the whole app. Logs for debugging and offers a reload.
 */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error) {
    // Replace with a real logger / error reporter later.
    console.error('Unhandled error:', error);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 bg-base px-4 text-center">
          <h1 className="font-display text-xl font-semibold">
            Something went wrong
          </h1>
          <p className="max-w-sm text-sm text-muted">
            An unexpected error occurred. Reloading usually fixes it.
          </p>
          <Button onClick={() => window.location.reload()}>Reload</Button>
        </div>
      );
    }
    return this.props.children;
  }
}
