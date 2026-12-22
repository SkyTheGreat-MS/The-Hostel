import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Backpack, Hand, Package, PackageCheck } from 'lucide-react';
import type {
  MobileActionTrigger,
  MobileInputState,
} from '../../types/mobileInput';

export interface ActionButtonsProps {
  inputRef: React.MutableRefObject<MobileInputState>;
  disabled?: boolean;
  hasInteractTarget?: boolean;
  interactLabel?: string;
  inventoryCount?: number;
  hasEquippedItem?: boolean;
  canEquip?: boolean;
  onAction?: (action: MobileActionTrigger) => void;
  className?: string;
}

const SHARED_TOUCH_STYLE: React.CSSProperties = {
  touchAction: 'none',
  userSelect: 'none',
  WebkitUserSelect: 'none',
  WebkitTouchCallout: 'none',
};

const CornerTicks: React.FC<{ colorClass: string }> = ({ colorClass }) => (
  <>
    <span
      className={`pointer-events-none absolute -left-px -top-px h-1.5 w-1.5 border-l border-t ${colorClass}`}
    />
    <span
      className={`pointer-events-none absolute -right-px -top-px h-1.5 w-1.5 border-r border-t ${colorClass}`}
    />
    <span
      className={`pointer-events-none absolute -bottom-px -left-px h-1.5 w-1.5 border-b border-l ${colorClass}`}
    />
    <span
      className={`pointer-events-none absolute -bottom-px -right-px h-1.5 w-1.5 border-b border-r ${colorClass}`}
    />
  </>
);

export const ActionButtons: React.FC<ActionButtonsProps> = ({
  inputRef,
  disabled = false,
  hasInteractTarget = false,
  interactLabel,
  inventoryCount = 0,
  hasEquippedItem = false,
  canEquip = false,
  onAction,
  className = '',
}) => {
  const [pressedAction, setPressedAction] = useState<MobileActionTrigger | null>(
    null
  );
  const clearPressedTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (clearPressedTimeoutRef.current !== null) {
        window.clearTimeout(clearPressedTimeoutRef.current);
      }
    };
  }, []);

  const triggerAction = useCallback(
    (action: MobileActionTrigger) => (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();

      if (disabled) return;

      setPressedAction(action);
      if (clearPressedTimeoutRef.current !== null) {
        window.clearTimeout(clearPressedTimeoutRef.current);
      }
      clearPressedTimeoutRef.current = window.setTimeout(() => {
        setPressedAction((prev) => (prev === action ? null : prev));
      }, 120);

      if (onAction) {
        onAction(action);
      } else {
        inputRef.current.actions[action] = true;
      }
    },
    [disabled, inputRef, onAction]
  );

  const preventDefaultEvent = useCallback((e: React.SyntheticEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const interactActive = hasInteractTarget;
  const equipHighlighted = hasEquippedItem;
  const equipReady = !hasEquippedItem && canEquip;

  return (
    <div
      className={`pointer-events-none flex flex-col items-end gap-2.5 ${className}`}
    >
      {/* Secondary utility row: Inventory + Equip */}
      <div className="pointer-events-none flex items-center gap-2.5">
        <button
          type="button"
          data-mobile-action="true"
          disabled={disabled}
          onPointerDown={triggerAction('inventory')}
          onContextMenu={preventDefaultEvent}
          style={SHARED_TOUCH_STYLE}
          aria-label="Toggle inventory"
          className={`pointer-events-auto relative flex min-h-[48px] min-w-[48px] flex-col items-center justify-center gap-0.5 rounded-none border px-2 py-1.5 backdrop-blur-[2px] transition-transform duration-100 ${
            pressedAction === 'inventory' ? 'scale-95' : 'scale-100'
          } ${
            inventoryCount > 0
              ? 'border-[#6ea889]/60 bg-[#060b08]/75 text-[#b1d4c2]'
              : 'border-[#6ea889]/35 bg-[#020504]/60 text-[#6ea889]/80'
          } active:border-[#b1d4c2] active:text-[#e0f0e7]`}
        >
          <CornerTicks
            colorClass={
              inventoryCount > 0 ? 'border-[#b1d4c2]/65' : 'border-[#6ea889]/40'
            }
          />
          <Backpack className="h-4 w-4" strokeWidth={1.75} />
          <span className="font-mono text-[9px] uppercase leading-none tracking-[0.12em]">
            BAG
          </span>
          {inventoryCount > 0 && (
            <span className="pointer-events-none absolute -right-1.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-none border border-[#6ea889]/80 bg-[#0b140f] px-1 font-mono text-[9px] font-bold leading-none text-[#e0f0e7]">
              {inventoryCount > 99 ? '99+' : inventoryCount}
            </span>
          )}
        </button>

        <button
          type="button"
          data-mobile-action="true"
          disabled={disabled}
          onPointerDown={triggerAction('equip')}
          onContextMenu={preventDefaultEvent}
          style={SHARED_TOUCH_STYLE}
          aria-label={hasEquippedItem ? 'Stow equipped item' : 'Equip item'}
          className={`pointer-events-auto relative flex min-h-[48px] min-w-[48px] flex-col items-center justify-center gap-0.5 rounded-none border px-2 py-1.5 backdrop-blur-[2px] transition-all duration-100 ${
            pressedAction === 'equip' ? 'scale-95' : 'scale-100'
          } ${
            equipHighlighted
              ? 'border-[#c7a458] bg-[#241b0b]/85 text-[#f7eed8] shadow-[0_0_14px_rgba(199,164,88,0.3)]'
              : equipReady
                ? 'border-[#6ea889]/65 bg-[#060b08]/75 text-[#b1d4c2]'
                : 'border-[#6ea889]/30 bg-[#020504]/55 text-[#6ea889]/65'
          }`}
        >
          <CornerTicks
            colorClass={
              equipHighlighted
                ? 'border-[#c7a458]'
                : equipReady
                  ? 'border-[#b1d4c2]/65'
                  : 'border-[#6ea889]/35'
            }
          />
          {hasEquippedItem ? (
            <PackageCheck className="h-4 w-4 text-[#c7a458]" strokeWidth={1.8} />
          ) : (
            <Package className="h-4 w-4" strokeWidth={1.75} />
          )}
          <span
            className={`font-mono text-[9px] uppercase leading-none tracking-[0.12em] ${
              equipHighlighted ? 'text-[#c7a458]' : ''
            }`}
          >
            {hasEquippedItem ? 'STOW' : 'EQUIP'}
          </span>
        </button>
      </div>

      {/* Primary Interact action button */}
      <button
        type="button"
        data-mobile-action="true"
        disabled={disabled}
        onPointerDown={triggerAction('interact')}
        onContextMenu={preventDefaultEvent}
        style={SHARED_TOUCH_STYLE}
        aria-label={interactLabel || 'Interact'}
        title={interactLabel}
        className={`pointer-events-auto relative flex min-h-[60px] min-w-[60px] flex-col items-center justify-center gap-1 rounded-none border px-3 py-2 backdrop-blur-[2px] transition-all duration-150 ${
          pressedAction === 'interact' ? 'scale-95' : 'scale-100'
        } ${
          interactActive
            ? 'border-[#b1d4c2] bg-[#112319]/90 text-[#e0f0e7] shadow-[0_0_20px_rgba(110,168,137,0.45)]'
            : 'border-[#6ea889]/45 bg-[#060b08]/65 text-[#6ea889]/85'
        }`}
      >
        <CornerTicks
          colorClass={
            interactActive ? 'border-[#e0f0e7]' : 'border-[#6ea889]/55'
          }
        />
        <Hand
          className={`h-5 w-5 ${interactActive ? 'text-[#e0f0e7]' : ''}`}
          strokeWidth={interactActive ? 2 : 1.75}
        />
        <span className="font-mono text-[10px] font-semibold uppercase leading-none tracking-[0.16em]">
          USE
        </span>
      </button>
    </div>
  );
};
