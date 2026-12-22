import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { MobileInputState } from '../../types/mobileInput';

export interface VirtualJoystickProps {
  inputRef: React.MutableRefObject<MobileInputState>;
  disabled?: boolean;
  /** Reposition the joystick reticle base where the thumb first touches inside the pad. */
  dynamic?: boolean;
  /** Maximum knob travel radius in CSS pixels. Defaults to 44. */
  maxRadius?: number;
  /** Normalized radial deadzone below which movement snaps to zero. Defaults to 0.08. */
  deadzone?: number;
  /** Normalized radial threshold above which sprint engages. Defaults to 0.88. */
  sprintThreshold?: number;
  className?: string;
}

const DEFAULT_MAX_RADIUS = 44;
const DEFAULT_DEADZONE = 0.08;
const DEFAULT_SPRINT_THRESHOLD = 0.88;

export const VirtualJoystick: React.FC<VirtualJoystickProps> = ({
  inputRef,
  disabled = false,
  dynamic = false,
  maxRadius = DEFAULT_MAX_RADIUS,
  deadzone = DEFAULT_DEADZONE,
  sprintThreshold = DEFAULT_SPRINT_THRESHOLD,
  className = '',
}) => {
  const zoneRef = useRef<HTMLDivElement | null>(null);
  const baseRef = useRef<HTMLDivElement | null>(null);
  const knobRef = useRef<HTMLDivElement | null>(null);

  const activePointerIdRef = useRef<number | null>(null);
  const originRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const isActiveRef = useRef<boolean>(false);
  const isSprintingRef = useRef<boolean>(false);

  const [isActive, setIsActive] = useState(false);
  const [isSprinting, setIsSprinting] = useState(false);

  const updateKnobVisual = useCallback((offsetX: number, offsetY: number) => {
    if (knobRef.current) {
      knobRef.current.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0)`;
    }
  }, []);

  const resetBasePosition = useCallback(() => {
    if (baseRef.current) {
      baseRef.current.style.left = '50%';
      baseRef.current.style.top = '50%';
    }
  }, []);

  const resetJoystick = useCallback(() => {
    activePointerIdRef.current = null;

    inputRef.current.move.x = 0;
    inputRef.current.move.y = 0;
    inputRef.current.sprint = false;

    updateKnobVisual(0, 0);
    if (dynamic) {
      resetBasePosition();
    }

    if (isActiveRef.current) {
      isActiveRef.current = false;
      setIsActive(false);
    }
    if (isSprintingRef.current) {
      isSprintingRef.current = false;
      setIsSprinting(false);
    }
  }, [dynamic, inputRef, resetBasePosition, updateKnobVisual]);

  const applyVectorFromPointer = useCallback(
    (clientX: number, clientY: number) => {
      const dx = clientX - originRef.current.x;
      const dy = clientY - originRef.current.y;
      const distance = Math.hypot(dx, dy);
      const clampedDistance = Math.min(distance, maxRadius);
      const angle = distance > 0 ? Math.atan2(dy, dx) : 0;

      const knobX = distance > 0 ? Math.cos(angle) * clampedDistance : 0;
      const knobY = distance > 0 ? Math.sin(angle) * clampedDistance : 0;
      updateKnobVisual(knobX, knobY);

      const rawMagnitude = maxRadius > 0 ? Math.min(distance / maxRadius, 1) : 0;

      if (rawMagnitude <= deadzone) {
        inputRef.current.move.x = 0;
        inputRef.current.move.y = 0;
        inputRef.current.sprint = false;
        if (isSprintingRef.current) {
          isSprintingRef.current = false;
          setIsSprinting(false);
        }
        return;
      }

      // Rescale smoothly from [deadzone, 1] -> [0, 1] so motion starts without a jump.
      const scaledMagnitude = Math.min(
        (rawMagnitude - deadzone) / (1 - deadzone),
        1
      );
      const unitX = Math.cos(angle);
      const unitY = Math.sin(angle);

      // Invert screen Y so dragging UP produces positive forward movement (+1).
      inputRef.current.move.x = Math.max(-1, Math.min(1, unitX * scaledMagnitude));
      inputRef.current.move.y = Math.max(-1, Math.min(1, -unitY * scaledMagnitude));

      const sprinting = rawMagnitude > sprintThreshold;
      inputRef.current.sprint = sprinting;
      if (isSprintingRef.current !== sprinting) {
        isSprintingRef.current = sprinting;
        setIsSprinting(sprinting);
      }
    },
    [deadzone, inputRef, maxRadius, sprintThreshold, updateKnobVisual]
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (disabled || activePointerIdRef.current !== null) return;

      e.preventDefault();
      e.stopPropagation();

      activePointerIdRef.current = e.pointerId;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable in synthetic test events.
      }

      const zoneRect = zoneRef.current?.getBoundingClientRect();
      if (dynamic && zoneRect && baseRef.current) {
        const localX = Math.max(
          maxRadius * 0.6,
          Math.min(zoneRect.width - maxRadius * 0.6, e.clientX - zoneRect.left)
        );
        const localY = Math.max(
          maxRadius * 0.6,
          Math.min(zoneRect.height - maxRadius * 0.6, e.clientY - zoneRect.top)
        );
        baseRef.current.style.left = `${localX}px`;
        baseRef.current.style.top = `${localY}px`;
        originRef.current = {
          x: zoneRect.left + localX,
          y: zoneRect.top + localY,
        };
      } else if (baseRef.current) {
        const baseRect = baseRef.current.getBoundingClientRect();
        originRef.current = {
          x: baseRect.left + baseRect.width / 2,
          y: baseRect.top + baseRect.height / 2,
        };
      } else {
        originRef.current = { x: e.clientX, y: e.clientY };
      }

      if (!isActiveRef.current) {
        isActiveRef.current = true;
        setIsActive(true);
      }

      applyVectorFromPointer(e.clientX, e.clientY);
    },
    [applyVectorFromPointer, disabled, dynamic, maxRadius]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (disabled || e.pointerId !== activePointerIdRef.current) return;
      e.preventDefault();
      e.stopPropagation();
      applyVectorFromPointer(e.clientX, e.clientY);
    },
    [applyVectorFromPointer, disabled]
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
          // Ignore release errors when pointer is already gone.
        }
      }
      resetJoystick();
    },
    [resetJoystick]
  );

  useEffect(() => {
    if (disabled) {
      resetJoystick();
    }
  }, [disabled, resetJoystick]);

  useEffect(() => {
    const handleBlur = () => resetJoystick();
    const handleVisibilityChange = () => {
      if (document.hidden) resetJoystick();
    };

    window.addEventListener('blur', handleBlur);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('blur', handleBlur);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      resetJoystick();
    };
  }, [resetJoystick]);

  const baseSize = maxRadius * 2 + 24;

  return (
    <div
      ref={zoneRef}
      data-mobile-joystick="true"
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
      className={`pointer-events-auto relative h-36 w-36 select-none ${className}`}
      aria-label="Movement joystick"
    >
      {/* Sharp obsidian/verdigris reticle base */}
      <div
        ref={baseRef}
        style={{
          width: baseSize,
          height: baseSize,
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
        }}
        className={`pointer-events-none absolute flex items-center justify-center rounded-none border transition-colors duration-150 ${
          isSprinting
            ? 'border-[#c7a458]/80 bg-[#060b08]/75 shadow-[0_0_16px_rgba(199,164,88,0.22)]'
            : isActive
              ? 'border-[#6ea889]/75 bg-[#060b08]/70 shadow-[0_0_14px_rgba(110,168,137,0.18)]'
              : 'border-[#6ea889]/35 bg-[#020504]/50'
        } backdrop-blur-[2px]`}
      >
        {/* Corner reticle ticks */}
        <span className="absolute -left-px -top-px h-2.5 w-2.5 border-l-2 border-t-2 border-[#b1d4c2]/75" />
        <span className="absolute -right-px -top-px h-2.5 w-2.5 border-r-2 border-t-2 border-[#b1d4c2]/75" />
        <span className="absolute -bottom-px -left-px h-2.5 w-2.5 border-b-2 border-l-2 border-[#b1d4c2]/75" />
        <span className="absolute -bottom-px -right-px h-2.5 w-2.5 border-b-2 border-r-2 border-[#b1d4c2]/75" />

        {/* Subtle axis hairlines */}
        <span className="pointer-events-none absolute left-2 right-2 top-1/2 h-px -translate-y-1/2 bg-[#6ea889]/15" />
        <span className="pointer-events-none absolute bottom-2 top-2 left-1/2 w-px -translate-x-1/2 bg-[#6ea889]/15" />

        {/* Sprint indicator micro-label */}
        {isSprinting && (
          <span className="pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 font-mono text-[9px] uppercase tracking-[0.22em] text-[#c7a458]">
            RUN
          </span>
        )}

        {/* Movable thumb puck */}
        <div
          ref={knobRef}
          style={{ willChange: 'transform' }}
          className={`pointer-events-none flex h-11 w-11 items-center justify-center rounded-none border transition-colors duration-100 ${
            isSprinting
              ? 'border-[#c7a458] bg-[#241b0b]/90 shadow-[0_0_12px_rgba(199,164,88,0.4)]'
              : isActive
                ? 'border-[#e0f0e7]/90 bg-[#112319]/90 shadow-[0_0_10px_rgba(110,168,137,0.35)]'
                : 'border-[#6ea889]/60 bg-[#0b140f]/80'
          }`}
        >
          <span
            className={`h-2 w-2 rotate-45 border ${
              isSprinting
                ? 'border-[#c7a458] bg-[#c7a458]/50'
                : isActive
                  ? 'border-[#e0f0e7] bg-[#6ea889]/60'
                  : 'border-[#6ea889]/60 bg-transparent'
            }`}
          />
        </div>
      </div>
    </div>
  );
};
