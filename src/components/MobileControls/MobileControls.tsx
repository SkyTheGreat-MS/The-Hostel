import React, { useEffect } from 'react';
import {
  MOBILE_CONTROLS_ATTR,
  resetMobileInputState,
  type MobileActionTrigger,
  type MobileInputState,
} from '../../types/mobileInput';
import { ActionButtons } from './ActionButtons';
import { TouchLookZone } from './TouchLookZone';
import { useTouchDevice } from './useTouchDevice';
import { VirtualJoystick } from './VirtualJoystick';

export interface MobileControlsProps {
  inputRef: React.MutableRefObject<MobileInputState>;
  disabled?: boolean;
  hasInteractTarget?: boolean;
  interactLabel?: string;
  inventoryCount?: number;
  hasEquippedItem?: boolean;
  canEquip?: boolean;
  onAction?: (action: MobileActionTrigger) => void;
}

/**
 * Full-bleed touch controls overlay rendered exclusively on touch / coarse-pointer
 * devices while gameplay input is active. Writes directly into `inputRef` without
 * triggering per-frame React re-renders.
 */
export const MobileControls: React.FC<MobileControlsProps> = ({
  inputRef,
  disabled = false,
  hasInteractTarget = false,
  interactLabel,
  inventoryCount = 0,
  hasEquippedItem = false,
  canEquip = false,
  onAction,
}) => {
  const isTouchDevice = useTouchDevice();

  useEffect(() => {
    if (disabled || !isTouchDevice) {
      resetMobileInputState(inputRef.current);
    }
  }, [disabled, inputRef, isTouchDevice]);

  useEffect(() => {
    return () => {
      resetMobileInputState(inputRef.current);
    };
  }, [inputRef]);

  if (!isTouchDevice || disabled) {
    return null;
  }

  return (
    <div
      {...{ [MOBILE_CONTROLS_ATTR]: 'true' }}
      className="pointer-events-none fixed inset-0 z-[24] overflow-hidden"
      style={{
        touchAction: 'none',
        userSelect: 'none',
        WebkitUserSelect: 'none',
        WebkitTouchCallout: 'none',
      }}
    >
      {/* Right-side touch-look surface (behind action buttons) */}
      <TouchLookZone
        inputRef={inputRef}
        disabled={disabled}
        className="absolute inset-y-0 right-0 z-0 w-1/2"
      />

      {/* Bottom-left virtual movement joystick */}
      <div
        className="pointer-events-none absolute bottom-0 left-0 z-10"
        style={{
          paddingLeft: 'max(1rem, env(safe-area-inset-left, 0px))',
          paddingBottom: 'max(1rem, env(safe-area-inset-bottom, 0px))',
        }}
      >
        <VirtualJoystick inputRef={inputRef} disabled={disabled} />
      </div>

      {/* Bottom-right thumb action cluster */}
      <div
        className="pointer-events-none absolute bottom-0 right-0 z-20"
        style={{
          paddingRight: 'max(1rem, env(safe-area-inset-right, 0px))',
          paddingBottom: 'max(1rem, env(safe-area-inset-bottom, 0px))',
        }}
      >
        <ActionButtons
          inputRef={inputRef}
          disabled={disabled}
          hasInteractTarget={hasInteractTarget}
          interactLabel={interactLabel}
          inventoryCount={inventoryCount}
          hasEquippedItem={hasEquippedItem}
          canEquip={canEquip}
          onAction={onAction}
        />
      </div>
    </div>
  );
};
