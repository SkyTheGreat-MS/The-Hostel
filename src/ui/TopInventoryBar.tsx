import React from 'react';
import { ITEM_DATABASE } from '../data/items';
import { ItemIcon } from './InventoryDrawerModal';

export { ITEM_DATABASE };

export interface TopInventoryBarProps {
  inventory: string[];
  setIsInventoryDrawerOpen?: (open: boolean) => void;
  onOpen?: () => void;
  onItemClick?: (itemId: string) => void;
}

export const TopInventoryBar: React.FC<TopInventoryBarProps> = ({
  inventory,
  setIsInventoryDrawerOpen,
  onOpen,
  onItemClick,
}) => {
  const handleOpen = () => {
    if (setIsInventoryDrawerOpen) {
      setIsInventoryDrawerOpen(true);
    } else if (onOpen) {
      onOpen();
    }
  };

  return (
    <div className="flex items-center gap-1 sm:gap-1.5 bg-[#020504]/60 backdrop-blur-sm px-1.5 py-1 sm:px-2.5 sm:py-1.5 rounded-none">
      {/* Up to 2 visible quick-slots on mobile, 3 on sm+ */}
      <div className="flex items-center gap-1 sm:gap-1.5">
        {inventory.slice(0, 3).map((itemId, idx) => {
          const item = ITEM_DATABASE[itemId] || { id: itemId, shortLabel: itemId, icon: 'key' };
          return (
            <div
              key={`${itemId}-${idx}`}
              title={item.shortLabel}
              onClick={() => onItemClick?.(itemId)}
              className={`w-7 h-7 rounded-none bg-[#060b08]/70 hover:bg-[#112319]/80 items-center justify-center p-1 cursor-pointer transition-colors ${
                idx === 2 ? 'hidden sm:flex' : 'flex'
              }`}
            >
              <ItemIcon className="w-3.5 h-3.5 text-[#6ea889]" name={item.icon} />
            </div>
          );
        })}
      </div>

      {/* Collapsible Drawer Trigger Button */}
      <button
        onClick={handleOpen}
        className="ml-0.5 sm:ml-1 px-2 sm:px-2.5 py-1 min-h-[34px] sm:min-h-0 rounded-none bg-[#060b08]/70 hover:bg-[#112319]/90 text-[10px] sm:text-[11px] font-burmese text-[#b1d4c2] hover:text-[#e0f0e7] flex items-center gap-1 transition-colors cursor-pointer leading-[1.75] active:scale-[0.98]"
      >
        <span>ပစ္စည်း</span>
        {inventory.length > 2 && (
          <span className="sm:hidden text-[10px] font-mono tabular-nums text-[#c7a458] font-bold">
            +{inventory.length - 2}
          </span>
        )}
        {inventory.length > 3 && (
          <span className="hidden sm:inline text-[10px] font-mono tabular-nums text-[#c7a458] font-bold">
            +{inventory.length - 3}
          </span>
        )}
      </button>
    </div>
  );
};

export default TopInventoryBar;
