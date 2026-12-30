import { QueryClient } from '@tanstack/react-query';

/**
 * Shared TanStack Query client. Sensible defaults for a data-heavy app:
 * - staleTime keeps the UI from refetching on every focus
 * - one retry avoids hammering on a real failure
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});
