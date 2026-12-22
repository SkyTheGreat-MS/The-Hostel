import React, { useEffect, useRef, useState } from 'react';
import { ITEMS } from '../data/gameData';
import { ITEM_DATABASE } from '../data/items';
import {
  Anchor,
  Archive,
  Bell,
  Compass,
  Disc,
  Eye,
  FileText,
  Flame,
  Hammer,
  Hand,
  Key,
  Lock,
  Mail,
  Package,
  Sword,
  Wind,
  Zap,
} from 'lucide-react';
import { sound } from '../engine/audioEngine';
import { InspectionModal } from './InspectionModal';

export { ITEM_DATABASE };

export type HeldItemId =
  | 'wooden_bat'
  | 'magnetic_compass'
  | 'black_beeswax_candle'
  | 'matchbox_three_stars'
  | 'bronze_prayer_bell'
  | 'battery_pair'
  | 'letter_ko_zaw'
  | 'clue_letter_4b'
  | 'key_14'
  | 'key_stairway_gate'
  | 'rusty_machete'
  | 'coiled_nylon_rope'
  | 'nylon_rope'
  | 'iron_pulley'
  | null;

export interface InventoryDrawerProps {
  isOpen?: boolean;
  isInventoryDrawerOpen?: boolean;
  onClose?: () => void;
  setIsInventoryDrawerOpen?: (open: boolean) => void;
  inventory: string[];
  onSelectItem?: (itemId: string) => void;
  onInspectItem?: (itemId: string) => void;
  isInspectionOpen?: boolean;
  is3DMode?: boolean;
  activeHeldItem?: HeldItemId;
  onEquipItem?: (itemId: Exclude<HeldItemId, null>) => void;
  onStowItem?: () => void;
}

const GRID_COLUMNS = 3;
const EQUIPPABLE_ITEMS = new Set<string>([
  'wooden_bat',
  'magnetic_compass',
  'black_beeswax_candle',
  'matchbox_three_stars',
  'bronze_prayer_bell',
  'battery_pair',
  'letter_ko_zaw',
  'clue_letter_4b',
  'key_14',
  'key_stairway_gate',
  'rusty_machete',
  'coiled_nylon_rope',
  'nylon_rope',
  'iron_pulley',
]);

export const ItemIcon: React.FC<{ name: string; className?: string }> = ({
  name,
  className = 'w-3.5 h-3.5 text-[#8fa89b]',
}) => {
  if (name === 'key' || name === 'pin') return <Key className={className} />;
  if (name === 'hammer' || name === 'club') return <Hammer className={className} />;
  if (name === 'wind' || name === 'rope') return <Wind className={className} />;
  if (name === 'flame' || name === 'candle' || name === 'match') return <Flame className={className} />;
  if (name === 'bell') return <Bell className={className} />;
  if (name === 'compass') return <Compass className={className} />;
  if (name === 'zap') return <Zap className={className} />;
  if (name === 'mail' || name === 'letter') return <Mail className={className} />;
  if (name === 'paper' || name === 'file-text') return <FileText className={className} />;
  if (name === 'anchor') return <Anchor className={className} />;
  if (name === 'disc') return <Disc className={className} />;
  if (name === 'sword') return <Sword className={className} />;
  if (name === 'lock') return <Lock className={className} />;
  if (name === 'eye') return <Eye className={className} />;
  return <Package className={className} />;
};

export const InventoryDrawerModal: React.FC<InventoryDrawerProps> = ({
  isOpen,
  isInventoryDrawerOpen,
  onClose,
  setIsInventoryDrawerOpen,
  inventory,
  onSelectItem,
  onInspectItem,
  isInspectionOpen = false,
  is3DMode = false,
  activeHeldItem = null,
  onEquipItem,
  onStowItem,
}) => {
  const activeOpen = isOpen !== undefined ? isOpen : Boolean(isInventoryDrawerOpen);
  const handleClose = onClose || (() => setIsInventoryDrawerOpen?.(false));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [localInspectId, setLocalInspectId] = useState<string | null>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const childInspectOpen = isInspectionOpen || Boolean(localInspectId);

  const uniqueItems = Array.from(new Set(inventory));
  const inspectedId =
    selectedId && uniqueItems.includes(selectedId) ? selectedId : uniqueItems[0] || null;
  const inspectedIndex = inspectedId ? uniqueItems.indexOf(inspectedId) : -1;

  const openInspectModal = (itemId: string) => {
    sound.playPaperRustle();
    if (onInspectItem) {
      onInspectItem(itemId);
    } else {
      setLocalInspectId(itemId);
    }
  };

  useEffect(() => {
    if (!activeOpen) {
      setLocalInspectId(null);
      return;
    }
    if (uniqueItems.length > 0 && (!selectedId || !uniqueItems.includes(selectedId))) {
      setSelectedId(uniqueItems[0]);
    }
  }, [activeOpen, uniqueItems, selectedId]);

  // Keep keyboard-focused tile visible if the grid scrolls
  useEffect(() => {
    if (activeOpen && inspectedIndex >= 0) {
      itemRefs.current[inspectedIndex]?.scrollIntoView({ block: 'nearest' });
    }
  }, [activeOpen, inspectedIndex]);

  // Keyboard grid navigation (Arrows / WASD) + Action hotkeys ([H] Hold/Put Back, [P] Put Back, [I] Inspect)
  useEffect(() => {
    if (!activeOpen || childInspectOpen) return;

    const triggerHoldAndClose = (id: Exclude<HeldItemId, null>) => {
      sound.playKeyClick();
      onEquipItem?.(id);
      handleClose();
    };

    const triggerPutBack = () => {
      sound.playWoodTap();
      onStowItem?.();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const code = e.code;
      if (code === 'Escape' || code === 'Tab') return;

      const len = uniqueItems.length;

      // Grid Navigation: Arrow keys & WASD
      if (
        code === 'ArrowRight' ||
        code === 'KeyD' ||
        code === 'ArrowLeft' ||
        code === 'KeyA' ||
        code === 'ArrowDown' ||
        code === 'KeyS' ||
        code === 'ArrowUp' ||
        code === 'KeyW'
      ) {
        e.preventDefault();
        e.stopPropagation();
        if (len === 0) return;

        const cur = inspectedIndex >= 0 ? inspectedIndex : 0;
        let next = cur;

        if (code === 'ArrowRight' || code === 'KeyD') {
          next = (cur + 1) % len;
        } else if (code === 'ArrowLeft' || code === 'KeyA') {
          next = (cur - 1 + len) % len;
        } else if (code === 'ArrowDown' || code === 'KeyS') {
          next = cur + GRID_COLUMNS < len ? cur + GRID_COLUMNS : cur % GRID_COLUMNS;
        } else if (code === 'ArrowUp' || code === 'KeyW') {
          if (cur - GRID_COLUMNS >= 0) {
            next = cur - GRID_COLUMNS;
          } else {
            let bottom = cur % GRID_COLUMNS;
            while (bottom + GRID_COLUMNS < len) bottom += GRID_COLUMNS;
            next = bottom;
          }
        }

        if (next !== cur) {
          sound.playMenuHover();
          const nextId = uniqueItems[next];
          setSelectedId(nextId);
          onSelectItem?.(nextId);
        }
        return;
      }

      if (e.repeat || !inspectedId) return;

      // [H]: Hold in Hand (auto-closes back to 3D view) OR Put Back if already held
      if (code === 'KeyH') {
        e.preventDefault();
        e.stopPropagation();
        if (is3DMode && EQUIPPABLE_ITEMS.has(inspectedId)) {
          if (activeHeldItem === inspectedId) {
            triggerPutBack();
          } else {
            triggerHoldAndClose(inspectedId as Exclude<HeldItemId, null>);
          }
        } else {
          openInspectModal(inspectedId);
        }
        return;
      }

      // [P]: Put Back held item into bag
      if (code === 'KeyP') {
        e.preventDefault();
        e.stopPropagation();
        if (is3DMode && EQUIPPABLE_ITEMS.has(inspectedId) && activeHeldItem === inspectedId) {
          triggerPutBack();
        }
        return;
      }

      // [I]: Open universal centered inspection overlay
      if (code === 'KeyI') {
        e.preventDefault();
        e.stopPropagation();
        openInspectModal(inspectedId);
        return;
      }

      // [Enter] / [Space]: Hold equippable tool (auto-close) or inspect non-equippable item
      if (code === 'Enter' || code === 'Space') {
        e.preventDefault();
        e.stopPropagation();
        if (is3DMode && EQUIPPABLE_ITEMS.has(inspectedId)) {
          if (activeHeldItem === inspectedId) {
            triggerPutBack();
          } else {
            triggerHoldAndClose(inspectedId as Exclude<HeldItemId, null>);
          }
        } else {
          openInspectModal(inspectedId);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [
    activeOpen,
    childInspectOpen,
    uniqueItems,
    inspectedId,
    inspectedIndex,
    is3DMode,
    activeHeldItem,
    onEquipItem,
    onStowItem,
    onSelectItem,
    onInspectItem,
    handleClose,
  ]);

  if (!activeOpen) return null;

  const inspectedDef = inspectedId ? ITEMS[inspectedId] : null;
  const inspectedFallback = inspectedId ? ITEM_DATABASE[inspectedId] : null;
  const isSelectedEquippable = Boolean(is3DMode && inspectedId && EQUIPPABLE_ITEMS.has(inspectedId));
  const isSelectedHeld = Boolean(is3DMode && inspectedId && activeHeldItem === inspectedId);

  return (
    <>
      <div
        onClick={handleClose}
        className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 select-none cursor-default"
      >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[min(28rem,100%)] max-h-[85dvh] overflow-y-auto bg-[#060b08]/96 rounded-none p-3 sm:p-5 space-y-3 sm:space-y-4"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-2 gap-2">
          <div>
            <span className="font-burmese text-xs tracking-wider text-[#78b394] font-semibold tabular-nums leading-[1.75] block">
              ပစ္စည်းအိတ် ({uniqueItems.length})
            </span>
            <span className="touch-hidden font-mono text-[9px] tracking-widest text-[#447d60] uppercase block mt-0.5">
              {is3DMode
                ? '[Arrows / WASD] Select • [H] Hold • [I] Inspect • [TAB] Close'
                : '[Arrows / WASD] Select • [I] Inspect • [ESC] Close'}
            </span>
            <span className="touch-only font-mono text-[10px] tracking-wider text-[#447d60] uppercase mt-0.5">
              Tap item to select
            </span>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="text-xs font-mono text-[#5a7a69] hover:text-[#a3c2b2] uppercase transition-colors cursor-pointer min-h-[36px] min-w-[44px] sm:min-h-0 sm:min-w-0 flex items-center justify-end shrink-0"
          >
            [Close]
          </button>
        </div>

        {/* Responsive Grid: 2 columns on mobile, 3 on sm+ */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-2.5 max-h-[42vh] overflow-y-auto pr-1">
          {uniqueItems.length === 0 ? (
            <div className="col-span-2 sm:col-span-3 py-8 text-center font-burmese text-xs text-[#447d60] leading-[1.75]">
              ပစ္စည်းအိတ်ထဲတွင် ဘာမျှ မရှိသေးပါ။
            </div>
          ) : (
            uniqueItems.map((itemId, idx) => {
              const item = ITEM_DATABASE[itemId] || {
                id: itemId,
                shortLabel: itemId,
                icon: 'key',
              };
              const isSelected = inspectedId === itemId;
              const isHeld = is3DMode && activeHeldItem === itemId;
              const itemCount = inventory.filter((id) => id === itemId).length;
              const showCountBadge = itemId === 'black_beeswax_candle' || itemCount > 1;

              return (
                <button
                  key={`${itemId}-${idx}`}
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={() => {
                    sound.playPaperRustle();
                    setSelectedId(itemId);
                    onSelectItem?.(itemId);
                  }}
                  className={`flex items-center gap-2 px-2.5 py-2 min-h-[44px] sm:min-h-0 rounded-none select-none cursor-pointer transition-colors text-left ${
                    isSelected
                      ? 'bg-[#122018] ring-1 ring-[#6ea889]/75 shadow-[inset_0_0_12px_rgba(110,168,137,0.12)]'
                      : 'bg-[#0b140f] hover:bg-[#101c15]'
                  }`}
                >
                  <div className="w-6 h-6 rounded-none bg-[#020504] flex items-center justify-center shrink-0">
                    <ItemIcon
                      className={`w-3.5 h-3.5 ${isHeld ? 'text-[#c7a458]' : 'text-[#8fa89b]'}`}
                      name={item.icon}
                    />
                  </div>
                  <span
                    className={`font-burmese text-xs truncate font-medium leading-[1.75] ${
                      isHeld ? 'text-[#f7eed8]' : 'text-[#cce0d5]'
                    }`}
                  >
                    {item.shortLabel}
                  </span>
                  {showCountBadge && (
                    <span className="ml-auto px-1.5 py-0.5 text-[10px] font-mono font-semibold bg-[#020504] text-[#c7a458] border border-[#6ea889]/30 shrink-0">
                      x{itemCount}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Compact Selected Item Details & Keyboard-Bound Actions */}
        {inspectedId && (
          <div className="bg-[#020504]/80 p-3 space-y-2 border-t border-[#6ea889]/20">
            <div className="flex items-center justify-between gap-2">
              <span className="font-burmese text-xs font-semibold text-[#e0f0e7] leading-[1.75] truncate">
                {inspectedDef?.name || inspectedFallback?.shortLabel || inspectedId}
              </span>
              {isSelectedHeld && (
                <span className="font-mono text-[9px] uppercase tracking-widest text-[#c7a458] shrink-0">
                  In Hand
                </span>
              )}
            </div>

            {inspectedDef?.description && (
              <p className="font-burmese text-[11px] text-[#82a996] leading-[1.75] line-clamp-2">
                {inspectedDef.description}
              </p>
            )}

            <div className="flex items-center gap-2 pt-1 flex-wrap">
              {isSelectedEquippable && (
                isSelectedHeld ? (
                  <button
                    type="button"
                    onClick={() => {
                      sound.playWoodTap();
                      onStowItem?.();
                    }}
                    className="min-h-[44px] sm:min-h-0 px-3 sm:px-2.5 py-2 sm:py-1 rounded-none bg-[#0b140f] hover:bg-[#193828] text-[#b1d4c2] font-mono text-[10px] uppercase tracking-wider flex items-center gap-1.5 cursor-pointer border border-[#6ea889]/30"
                  >
                    <Archive className="w-3 h-3" />
                    <span className="touch-hidden text-[#6ea889]">[H / P]</span>
                    <span>Put Back</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      sound.playKeyClick();
                      onEquipItem?.(inspectedId as Exclude<HeldItemId, null>);
                      handleClose();
                    }}
                    className="min-h-[44px] sm:min-h-0 px-3 sm:px-2.5 py-2 sm:py-1 rounded-none bg-[#241b0b]/80 hover:bg-[#4a3818] text-[#f7eed8] font-mono text-[10px] uppercase tracking-wider flex items-center gap-1.5 cursor-pointer border border-[#c7a458]/50"
                  >
                    <Hand className="w-3 h-3 text-[#c7a458]" />
                    <span className="touch-hidden text-[#c7a458]">[H]</span>
                    <span>Hold in Hand</span>
                  </button>
                )
              )}

              <button
                type="button"
                onClick={() => openInspectModal(inspectedId)}
                className="min-h-[44px] sm:min-h-0 px-3 sm:px-2.5 py-2 sm:py-1 rounded-none bg-[#060b08] hover:bg-[#101c15] text-[#6ea889] hover:text-[#e0f0e7] font-mono text-[10px] uppercase tracking-wider flex items-center gap-1.5 cursor-pointer border border-[#6ea889]/25"
              >
                <Eye className="w-3 h-3" />
                <span className="touch-hidden text-[#e0f0e7]">[I]</span>
                <span>Inspect</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
    {!onInspectItem && (
      <InspectionModal
        inspectId={localInspectId}
        onClose={() => setLocalInspectId(null)}
      />
    )}
    </>
  );
};

export default InventoryDrawerModal;
