import React from 'react';
import { Compass, Map as MapIcon } from 'lucide-react';
import {
  HOSTEL_MAP_ROOMS,
  OUTER_GROUNDS_ROOMS,
  MapRoomDef,
  MapZoneId,
  worldToHostelMapSvg,
} from '../data/mapData';

export interface CompassMinimapProps {
  hasCompass: boolean;
  visitedRooms: string[];
  mapBlurPx: number;
  compassBearing?: number;
  playerWorldPos?: { x: number; z: number } | null;
  currentRoomId?: string | null;
  currentZone?: MapZoneId;
  onOpenFullMap: () => void;
  /** Compact inline variant for 2D VN top HUD; default is 3D corner square minimap */
  variant?: 'corner' | 'compact';
}

const COMPACT_ROOM_CODES = new Set(['4B', '4A', '4D', '4F', '4H', '4J', '101']);

function renderMinimapShape(
  room: MapRoomDef,
  props: React.SVGProps<SVGPathElement & SVGRectElement>
) {
  if (room.shapePath) {
    return <path d={room.shapePath} {...(props as React.SVGProps<SVGPathElement>)} />;
  }
  return (
    <rect
      x={room.x}
      y={room.y}
      width={room.w}
      height={room.h}
      {...(props as React.SVGProps<SVGRectElement>)}
    />
  );
}

export const CompassMinimap: React.FC<CompassMinimapProps> = ({
  hasCompass,
  visitedRooms,
  mapBlurPx,
  compassBearing = 0,
  playerWorldPos = null,
  currentRoomId = null,
  currentZone = 'hostel_interior',
  onOpenFullMap,
  variant = 'corner',
}) => {
  if (!hasCompass) return null;

  const rooms = currentZone === 'outer_grounds' ? OUTER_GROUNDS_ROOMS : HOSTEL_MAP_ROOMS;

  // Determine marker position in 900x540 space
  let markerX = 468;
  let markerY = 373;
  if (playerWorldPos && currentZone === 'hostel_interior') {
    const mapped = worldToHostelMapSvg(playerWorldPos.x, playerWorldPos.z);
    markerX = mapped.svgX;
    markerY = mapped.svgY;
  } else if (currentRoomId) {
    const activeRoom = rooms.find((r) => r.id === currentRoomId);
    if (activeRoom) {
      markerX = activeRoom.centerX;
      markerY = activeRoom.centerY;
    }
  }

  const normalizedBearing = ((Math.round(compassBearing) % 360) + 360) % 360;

  if (variant === 'compact') {
    return (
      <button
        type="button"
        onClick={onOpenFullMap}
        className="relative group px-2.5 py-1.5 min-h-[36px] min-w-[36px] sm:min-h-0 sm:min-w-0 justify-center rounded-none bg-[#020504]/60 backdrop-blur-sm hover:bg-[#060b08]/90 text-[#82a996] flex items-center gap-1.5 cursor-pointer transition-colors"
        title="သံလိုက်အိမ်မြှောင် မြေပုံ ဖွင့်ရန် [M]"
      >
        <MapIcon className="w-3.5 h-3.5 text-[#c7a458]" />
        <span className="text-[10px] font-burmese font-bold text-[#b1d4c2] group-hover:text-[#e0f0e7] hidden lg:inline leading-[1.75]">
          မြေပုံ
        </span>
        {mapBlurPx > 0.5 && (
          <span className="w-1.5 h-1.5 bg-[#ba2929] animate-pulse" title="မေ၏ ဝိညာဉ် နှောင့်ယှက်မှု" />
        )}
      </button>
    );
  }

  // Local 340x260 viewBox centered around player marker
  const vbW = 340;
  const vbH = 260;
  const vbX = Math.max(0, Math.min(900 - vbW, markerX - vbW / 2));
  const vbY = Math.max(0, Math.min(540 - vbH, markerY - vbH / 2));

  return (
    <button
      type="button"
      onClick={onOpenFullMap}
      className="group relative w-24 h-24 sm:w-36 sm:h-36 md:w-40 md:h-40 rounded-none bg-[#0b140f]/88 backdrop-blur-md overflow-hidden cursor-pointer transition-colors text-left ring-1 ring-[#6ea889]/20 hover:ring-[#c7a458]/45 shadow-[0_8px_28px_rgba(2,5,4,0.8)]"
      title="မြေပုံချဲ့ကြည့်ရန် [M]"
    >
      {/* Brass corner registration ticks */}
      <span className="pointer-events-none absolute top-0 left-0 w-2.5 h-2.5 border-t border-l border-[#755926]/70 z-10" />
      <span className="pointer-events-none absolute top-0 right-0 w-2.5 h-2.5 border-t border-r border-[#755926]/70 z-10" />
      <span className="pointer-events-none absolute bottom-0 left-0 w-2.5 h-2.5 border-b border-l border-[#755926]/70 z-10" />
      <span className="pointer-events-none absolute bottom-0 right-0 w-2.5 h-2.5 border-b border-r border-[#755926]/70 z-10" />

      {/* Map SVG with May-encounter blur */}
      <div
        className="w-full h-full transition-[filter] duration-500"
        style={{
          filter: mapBlurPx > 0 ? `blur(${mapBlurPx.toFixed(2)}px)` : undefined,
        }}
      >
        <svg viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`} className="w-full h-full">
          <defs>
            <linearGradient id="cmm-cone" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#c7a458" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#c7a458" stopOpacity="0" />
            </linearGradient>
            <pattern id="cmm-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="8" stroke="#193828" strokeOpacity="0.28" strokeWidth="1" />
            </pattern>
          </defs>

          {rooms.map((room) => {
            const isVisited = visitedRooms.includes(room.id);
            const isCurrent = currentRoomId === room.id;
            return (
              <g key={room.id}>
                {renderMinimapShape(room, {
                  fill: !isVisited
                    ? '#060b08'
                    : isCurrent
                      ? '#241b0b'
                      : room.isCorridor
                        ? '#0b140f'
                        : '#112319',
                  fillOpacity: isVisited ? 0.96 : 0.82,
                  stroke: isCurrent
                    ? '#c7a458'
                    : isVisited
                      ? '#447d60'
                      : '#224a35',
                  strokeWidth: isCurrent ? 1.6 : isVisited ? 1.2 : 0.9,
                  strokeOpacity: isVisited ? 0.9 : 0.55,
                })}
                {!isVisited &&
                  renderMinimapShape(room, {
                    fill: 'url(#cmm-hatch)',
                  })}
                {isVisited && COMPACT_ROOM_CODES.has(room.code) && (
                  <text
                    x={room.centerX}
                    y={room.centerY + 4}
                    textAnchor="middle"
                    fill={isCurrent ? '#f7eed8' : '#b1d4c2'}
                    fontSize="11"
                    fontFamily="'Cinzel', serif"
                    fontWeight="bold"
                  >
                    {room.code}
                  </text>
                )}
              </g>
            );
          })}

          {/* Player heading cone + brass pin */}
          <g transform={`translate(${markerX}, ${markerY}) rotate(${compassBearing})`}>
            <polygon
              points="0,-28 -12,0 12,0"
              fill="url(#cmm-cone)"
            />
            <circle cx={0} cy={0} r={5} fill="#c7a458" stroke="#020504" strokeWidth={1.5} />
          </g>
        </svg>
      </div>

      {/* Soft perimeter vignette so minimap blends into dark surroundings */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: 'radial-gradient(circle at center, transparent 52%, rgba(2, 5, 4, 0.72) 100%)',
        }}
      />

      {/* Subtle static overlay when May interference is active */}
      {mapBlurPx > 0.5 && (
        <div
          className="pointer-events-none absolute inset-0 bg-[#330808]/18 mix-blend-screen animate-pulse"
        />
      )}

      {/* Top corner bearing + quiet map key */}
      <div className="pointer-events-none absolute top-1 left-1.5 right-1.5 sm:top-1.5 sm:left-2 sm:right-2 flex items-center justify-between text-[9px] sm:text-[10px] text-[#c7a458]">
        <span className="flex items-center gap-0.5 sm:gap-1 font-mono tabular-nums drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]">
          <Compass className={`w-2.5 h-2.5 sm:w-3 sm:h-3 ${mapBlurPx > 0.5 ? 'animate-compass-jitter' : ''}`} />
          {normalizedBearing.toString().padStart(3, '0')}°
        </span>
        <span className="touch-hidden font-cinzel text-[9px] tracking-widest text-[#6ea889]/80 group-hover:text-[#e0f0e7] transition-colors drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]">
          [M]
        </span>
      </div>
    </button>
  );
};

export default CompassMinimap;
