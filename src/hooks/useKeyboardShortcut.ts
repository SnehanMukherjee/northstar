import { useEffect } from 'react';

/**
 * Fire `handler` when the user presses `key` with cmd (mac) or ctrl (others).
 * Ignores presses while typing in inputs unless `allowInInput` is set.
 */
export function useModKey(
  key: string,
  handler: () => void,
  { allowInInput = false }: { allowInInput?: boolean } = {}
) {
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const isMod = e.metaKey || e.ctrlKey;
      if (!isMod || e.key.toLowerCase() !== key.toLowerCase()) return;

      if (!allowInInput) {
        const target = e.target as HTMLElement | null;
        const tag = target?.tagName;
        if (
          tag === 'INPUT' ||
          tag === 'TEXTAREA' ||
          target?.isContentEditable
        ) {
          return;
        }
      }
      e.preventDefault();
      handler();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [key, handler, allowInInput]);
}
