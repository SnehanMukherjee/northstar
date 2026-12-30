import type { Provider } from '@supabase/supabase-js';

/**
 * OAuth providers are configured here, not hard-coded in the UI. Adding Apple
 * later is a one-line change plus enabling it in the Supabase dashboard — no
 * component edits. (Requirement: provider-agnostic, Apple-ready.)
 */
export interface OAuthProviderConfig {
  id: Provider;
  label: string;
  enabled: boolean;
}

export const OAUTH_PROVIDERS: OAuthProviderConfig[] = [
  { id: 'google', label: 'Continue with Google', enabled: true },
  // Flip to true once Apple is configured in Supabase Auth:
  { id: 'apple', label: 'Continue with Apple', enabled: false },
];

export const enabledOAuthProviders = () =>
  OAUTH_PROVIDERS.filter((p) => p.enabled);
