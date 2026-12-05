import { useState, useEffect } from 'react';

/**
 * React hook that tracks whether a CSS media query matches.
 *
 * @example
 * const isMobile = useMediaQuery('(max-width: 768px)');
 * const isDark = useMediaQuery('(prefers-color-scheme: dark)');
 */
export function useMediaQuery(query: string): boolean {
  const getMatches = (q: string): boolean => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia(q).matches;
  };

  const [matches, setMatches] = useState<boolean>(getMatches(query));

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mediaQueryList = window.matchMedia(query);
    const handler = (e: MediaQueryListEvent) => setMatches(e.matches);

    // Modern browsers
    mediaQueryList.addEventListener('change', handler);
    // Set initial value (in case it changed since useState init)
    setMatches(mediaQueryList.matches);

    return () => mediaQueryList.removeEventListener('change', handler);
  }, [query]);

  return matches;
}

// ── Pre-built breakpoint hooks ─────────────────────────────────────────────────
/** true when viewport width < 640px */
export const useIsMobile = () => useMediaQuery('(max-width: 639px)');

/** true when viewport width < 1024px */
export const useIsTablet = () => useMediaQuery('(max-width: 1023px)');

/** true when viewport width ≥ 1024px */
export const useIsDesktop = () => useMediaQuery('(min-width: 1024px)');

/** true when OS prefers dark mode */
export const usePrefersDark = () =>
  useMediaQuery('(prefers-color-scheme: dark)');

/** true when OS prefers reduced motion */
export const usePrefersReducedMotion = () =>
  useMediaQuery('(prefers-reduced-motion: reduce)');
