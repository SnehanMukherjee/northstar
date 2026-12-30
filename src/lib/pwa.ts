import { registerSW } from 'virtual:pwa-register';

/**
 * Registers the service worker that makes NORTHSTAR installable and caches the
 * app shell for fast loads / an offline shell. `autoUpdate` (set in
 * vite.config.ts) applies new versions automatically on next load.
 *
 * Note: the service worker is only generated in a production build, so this is
 * a no-op during `npm run dev`.
 */
export function initPWA() {
  if (import.meta.env.DEV) return;
  registerSW({ immediate: true });
}
