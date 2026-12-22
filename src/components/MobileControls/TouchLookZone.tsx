import React, { useCallback, useEffect, useRef } from 'react';
import type { MobileInputState } from '../../types/mobileInput';

export interface TouchLookZoneProps {
  inputRef: React.MutableRefObject<MobileInputState>;
  disabled?: boolean;
  className?: string;
}

function isNestedInteractiveControl(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest(
      'button, a, input, select, textarea, [role="button"], [data-mobile-action="true"], [data-mobile-joystick="true"]'
    )
  );
}

/**
 * Right-side touch-look pad sitting behind the action buttons so dragging the
 * open right viewport rotates the camera while button taps stay responsive.
 * Accumulates CSS pixel deltas into `inputRef.current.look` without clearing them.
 */
export const TouchLookZone: React.FC<TouchLookZoneProps> = ({
  inputRef,
  disabled = false,
  className = '',
}) => {
  const activePointerIdRef = useRef<number | null>(null);
  const lastPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const releaseTracking = useCallback(() => {
    activePointerIdRef.current = null;
  }, []);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (disabled || activePointerIdRef.current !== null) return;
      if (isNestedInteractiveControl(e.target)) return;

      e.preventDefault();
      e.stopPropagation();

      activePointerIdRef.current = e.pointerId;
      lastPosRef.current = { x: e.clientX, y: e.clientY };

      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable.
      }
    },
    [disabled]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (disabled || e.pointerId !== activePointerIdRef.current) return;

      e.preventDefault();
      e.stopPropagation();

      const dx = e.clientX - lastPosRef.current.x;
      const dy = e.clientY - lastPosRef.current.y;
      lastPosRef.current = { x: e.clientX, y: e.clientY };

      // Positive dx = look right, positive dy = look down.
      // Never zero look deltas here; the input bridge consumes and resets them per frame.
      inputRef.current.look.dx += dx;
      inputRef.current.look.dy += dy;
    },
    [disabled, inputRef]
  );

  const handlePointerEnd = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerId !== activePointerIdRef.current) return;

      e.preventDefault();
      e.stopPropagation();

      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        try {
          e.currentTarget.releasePointerCapture(e.pointerId);
        } catch {
          // Ignore release errors.
        }
      }
      releaseTracking();
    },
    [releaseTracking]
  );

  useEffect(() => {
    if (disabled) {
      releaseTracking();
    }
  }, [disabled, releaseTracking]);

  useEffect(() => {
    const handleBlur = () => releaseTracking();
    const handleVisibilityChange = () => {
      if (document.hidden) releaseTracking();
    };

    window.addEventListener('blur', handleBlur);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('blur', handleBlur);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      releaseTracking();
    };
  }, [releaseTracking]);

  return (
    <div
      data-mobile-look-zone="true"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onLostPointerCapture={handlePointerEnd}
      onContextMenu={(e) => e.preventDefault()}
      style={{
        touchAction: 'none',
        userSelect: 'none',
        WebkitUserSelect: 'none',
        WebkitTouchCallout: 'none',
      }}
      className={`pointer-events-auto select-none ${className}`}
      aria-label="Camera look area"
    />
  );
};
