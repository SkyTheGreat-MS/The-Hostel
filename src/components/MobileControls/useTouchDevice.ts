import { useEffect, useState } from 'react';

const TOUCH_MEDIA_QUERIES = [
  '(pointer: coarse)',
  '(any-pointer: coarse)',
  '(hover: none)',
] as const;

function detectTouchDevice(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }

  const matchesMedia =
    typeof window.matchMedia === 'function' &&
    TOUCH_MEDIA_QUERIES.some((query) => window.matchMedia(query).matches);

  const hasTouchPoints =
    typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0;

  const hasTouchEvent = 'ontouchstart' in window;

  return matchesMedia || hasTouchPoints || hasTouchEvent;
}

/**
 * Reactively detects whether the current device supports touch / coarse pointer input.
 * Listens to relevant media query changes and window resize events. SSR-safe.
 */
export function useTouchDevice(): boolean {
  const [isTouchDevice, setIsTouchDevice] = useState<boolean>(detectTouchDevice);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const update = () => {
      setIsTouchDevice((prev) => {
        const next = detectTouchDevice();
        return prev === next ? prev : next;
      });
    };

    update();

    const mediaQueryLists: MediaQueryList[] =
      typeof window.matchMedia === 'function'
        ? TOUCH_MEDIA_QUERIES.map((query) => window.matchMedia(query))
        : [];

    for (const mql of mediaQueryLists) {
      if (typeof mql.addEventListener === 'function') {
        mql.addEventListener('change', update);
      } else if (typeof mql.addListener === 'function') {
        mql.addListener(update);
      }
    }

    window.addEventListener('resize', update);

    return () => {
      for (const mql of mediaQueryLists) {
        if (typeof mql.removeEventListener === 'function') {
          mql.removeEventListener('change', update);
        } else if (typeof mql.removeListener === 'function') {
          mql.removeListener(update);
        }
      }
      window.removeEventListener('resize', update);
    };
  }, []);

  return isTouchDevice;
}
