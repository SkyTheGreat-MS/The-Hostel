import React from 'react';
import { Compass, Map as MapIcon } from 'lucide-react';
import {
  HOSTEL_MAP_ROOMS,
  OUTER_GROUNDS_ROOMS,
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
  let markerX = 471;
  let markerY = 339;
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

  if (variant === 'compact') {
    return (
      <button
        onClick={onOpenFullMap}
        className="relative group px-2.5 py-1.5 rounded-none bg-[#020504]/70 border border-[#193828] hover:border-[#6ea889] hover:bg-[#060b08]/90 text-[#82a996] flex items-center gap-1.5 cursor-pointer transition-colors"
        title="သံလိုက်အိမ်မြှောင် မြေပုံ ဖွင့်ရန် [M]"
      >
        <MapIcon className="w-3.5 h-3.5 text-[#c7a458]" />
        <span className="text-[10px] font-burmese font-bold text-[#b1d4c2] hidden lg:inline leading-[1.75]">
          မြေပုံ
        </span>
        <span className="text-[9px] font-mono text-[#447d60] hidden sm:inline">[M]</span>
        {mapBlurPx > 0.5 && (
          <span className="w-1.5 h-1.5 bg-[#ba2929] animate-pulse" title="မေ၏ ဝိညာဉ် နှောင့်ယှက်မှု" />
        )}
      </button>
    );
  }

  // Local 320x240 viewBox centered around player marker
  const vbW = 340;
  const vbH = 260;
  const vbX = Math.max(0, Math.min(900 - vbW, markerX - vbW / 2));
  const vbY = Math.max(0, Math.min(540 - vbH, markerY - vbH / 2));

  return (
    <button
      type="button"
      onClick={onOpenFullMap}
      className="group relative w-36 h-36 sm:w-40 sm:h-40 border border-[#193828] hover:border-[#6ea889] bg-[#020504]/80 backdrop-blur-md overflow-hidden cursor-pointer transition-colors text-left shadow-[0_0_24px_rgba(2,5,4,0.85)]"
      title="မြေပုံချဲ့ကြည့်ရန် [M]"
    >
      {/* Map SVG with May-encounter blur */}
      <div
        className="w-full h-full transition-[filter] duration-500"
        style={{
          filter: mapBlurPx > 0 ? `blur(${mapBlurPx.toFixed(2)}px)` : undefined,
        }}
      >
        <svg viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`} className="w-full h-full">
          {rooms.map((room) => {
            const isVisited = visitedRooms.includes(room.id);
            return (
              <g key={room.id}>
                <rect
                  x={room.x}
                  y={room.y}
                  width={room.w}
                  height={room.h}
                  fill={isVisited ? '#0b1912' : '#030705'}
                  fillOpacity={isVisited ? 0.9 : 0.45}
                  stroke={isVisited ? '#6ea889' : '#193828'}
                  strokeWidth={isVisited ? 1.8 : 1.1}
                  strokeDasharray={isVisited ? undefined : '4 3'}
                />
                <text
                  x={room.centerX}
                  y={room.centerY + 3}
                  textAnchor="middle"
                  fill={isVisited ? '#b1d4c2' : '#29543e'}
                  fontSize="11"
                  fontFamily="monospace"
                >
                  {isVisited ? room.code : '???'}
                </text>
              </g>
            );
          })}

          {/* Player heading cone + dot */}
          <g transform={`translate(${markerX}, ${markerY}) rotate(${compassBearing})`}>
            <polygon
              points="0,-24 -10,0 10,0"
              fill="#c7a458"
              fillOpacity={0.22}
            />
            <circle cx={0} cy={0} r={5.5} fill="#c7a458" stroke="#020504" strokeWidth={1.5} />
          </g>
        </svg>
      </div>

      {/* Subtle static overlay when May interference is active */}
      {mapBlurPx > 0.5 && (
        <div
          className="pointer-events-none absolute inset-0 bg-[#330808]/15 mix-blend-screen animate-pulse"
        />
      )}

      {/* Top corner bearing + expand hint */}
      <div className="pointer-events-none absolute top-1.5 left-1.5 right-1.5 flex items-center justify-between font-mono text-[9px] text-[#c7a458]">
        <span className="flex items-center gap-1 bg-[#020504]/80 px-1 py-0.5">
          <Compass className={`w-2.5 h-2.5 ${mapBlurPx > 0.5 ? 'animate-compass-jitter' : ''}`} />
          {Math.round(compassBearing).toString().padStart(3, '0')}°
        </span>
        <span className="bg-[#020504]/80 px-1 py-0.5 text-[#6ea889] group-hover:text-[#e0f0e7]">
          [M] MAP
        </span>
      </div>
    </button>
  );
};

export default CompassMinimap;
