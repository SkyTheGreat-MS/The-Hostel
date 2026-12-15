import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Compass, AlertTriangle, X } from 'lucide-react';
import { sound } from '../engine/audioEngine';
import {
  HOSTEL_MAP_ROOMS,
  OUTER_GROUNDS_ROOMS,
  MapRoomDef,
  MapZoneId,
  worldToHostelMapSvg,
} from '../data/mapData';

export interface CompassMapModalProps {
  isOpen: boolean;
  onClose: () => void;
  hasCompass: boolean;
  visitedRooms: string[];
  mapBlurPx: number;
  mayEncounterCount: number;
  compassBearing?: number;
  playerWorldPos?: { x: number; z: number } | null;
  currentRoomId?: string | null;
  defaultZone?: MapZoneId;
}

const NUMBERED_ROOM_CODES = new Set(['4B', '4A', '4D', '4F', '4H', '4J', '101']);

function getCardinalLabel(deg: number): string {
  const norm = ((Math.round(deg) % 360) + 360) % 360;
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round(norm / 45) % 8];
}

function renderRoomShape(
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

export const CompassMapModal: React.FC<CompassMapModalProps> = ({
  isOpen,
  onClose,
  hasCompass,
  visitedRooms,
  mapBlurPx,
  mayEncounterCount,
  compassBearing = 0,
  playerWorldPos = null,
  currentRoomId = null,
  defaultZone = 'hostel_interior',
}) => {
  const [activeZone, setActiveZone] = useState<MapZoneId>(defaultZone);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(currentRoomId);

  useEffect(() => {
    if (isOpen) {
      setActiveZone(defaultZone);
      setSelectedRoomId(currentRoomId);
      try {
        sound.playPaperRustle?.();
      } catch {
        // best-effort audio
      }
    }
  }, [isOpen, defaultZone, currentRoomId]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', handleKeyDown, { capture: true });
  }, [isOpen, onClose]);

  if (!hasCompass) return null;

  const rooms = activeZone === 'outer_grounds' ? OUTER_GROUNDS_ROOMS : HOSTEL_MAP_ROOMS;
  const selectedRoom = rooms.find((r) => r.id === selectedRoomId) || null;
  const isSelectedVisited = selectedRoom ? visitedRooms.includes(selectedRoom.id) : false;

  // Player marker in SVG space
  let marker: { x: number; y: number } | null = null;
  if (activeZone === 'hostel_interior' && playerWorldPos) {
    const mapped = worldToHostelMapSvg(playerWorldPos.x, playerWorldPos.z);
    marker = { x: mapped.svgX, y: mapped.svgY };
  } else if (currentRoomId) {
    const r = rooms.find((item) => item.id === currentRoomId);
    if (r) marker = { x: r.centerX, y: r.centerY };
  }

  const normalizedBearing = ((Math.round(compassBearing) % 360) + 360) % 360;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 select-none"
          role="dialog"
          aria-modal="true"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="absolute inset-0 bg-[#020504]/92 backdrop-blur-md"
            onClick={onClose}
          />

          {/* Vintage 1998 Building Floorplan Sheet */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 8 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-5xl h-[90vh] max-h-[730px] overflow-hidden flex flex-col rounded-none bg-[#060b08]/97 ring-1 ring-[#6ea889]/12 shadow-[0_24px_80px_rgba(0,0,0,0.92)]"
          >
            {/* Header */}
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-4 bg-[#040806]/90 px-5 py-3.5 border-b border-[#6ea889]/10">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-9 h-9 bg-[#0b140f] flex items-center justify-center shrink-0">
                  <Compass
                    className={`w-5 h-5 text-[#c7a458] ${
                      mapBlurPx > 0.5 ? 'animate-compass-jitter' : ''
                    }`}
                  />
                </div>
                <div className="min-w-0">
                  <span className="block font-cinzel text-[10px] tracking-[0.22em] text-[#6ea889]/60 uppercase">
                    Hostel Floorplan · August 1998
                  </span>
                  <h2 className="font-burmese text-base sm:text-lg leading-[1.75] font-bold text-[#e0f0e7] truncate">
                    သံလိုက်အိမ်မြှောင် အဆောင်မြေပုံ
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center bg-[#020504]/80 p-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      sound.playMenuHover();
                      setActiveZone('hostel_interior');
                    }}
                    className={`px-3.5 py-1.5 text-xs font-burmese cursor-pointer transition-colors leading-[1.75] ${
                      activeZone === 'hostel_interior'
                        ? 'bg-[#112319] text-[#e0f0e7] border-b border-[#c7a458]'
                        : 'text-[#6ea889]/70 hover:text-[#b1d4c2]'
                    }`}
                  >
                    အဆောင်အတွင်းပိုင်း
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playMenuHover();
                      setActiveZone('outer_grounds');
                    }}
                    className={`px-3.5 py-1.5 text-xs font-burmese cursor-pointer transition-colors leading-[1.75] ${
                      activeZone === 'outer_grounds'
                        ? 'bg-[#112319] text-[#e0f0e7] border-b border-[#c7a458]'
                        : 'text-[#6ea889]/70 hover:text-[#b1d4c2]'
                    }`}
                  >
                    အဆောင်ပြင်ပ ခြံဝင်း
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="p-2 bg-[#0b140f]/80 text-[#6ea889] hover:text-[#e0f0e7] hover:bg-[#112319] transition-colors cursor-pointer"
                  title="မြေပုံ ပိတ်ရန် [M / ESC]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* May-encounter distortion warning */}
            {mapBlurPx > 0.5 && (
              <div className="shrink-0 flex items-center gap-2.5 px-5 py-2 bg-[#1a0505]/85 border-b border-[#591010]/40 text-xs font-burmese text-[#fca5a5] leading-[1.75]">
                <AlertTriangle className="w-4 h-4 shrink-0 text-[#ba2929] animate-pulse" />
                <span>
                  မေ၏ ဝိညာဉ် နှောင့်ယှက်မှု ({mayEncounterCount} ကြိမ်) ကြောင့် မြေပုံ ဝေဝါးနေသည် — ဘုရားခန်းတွင် စိတ်တည်ငြိမ်မှု ပြန်လည်ရယူပါ။
                </span>
              </div>
            )}

            {/* Overhead Hostel Floorplan */}
            <div className="relative flex-1 min-h-0 overflow-hidden flex items-center justify-center px-3 py-2 sm:px-5 sm:py-3 bg-[#020504]">
              <div
                className="w-full h-full flex items-center justify-center transition-[filter] duration-500"
                style={{
                  filter: mapBlurPx > 0 ? `blur(${mapBlurPx.toFixed(2)}px)` : undefined,
                }}
              >
                <svg
                  viewBox="0 0 900 540"
                  preserveAspectRatio="xMidYMid meet"
                  className="w-full h-full max-w-full max-h-full"
                  aria-label="Compass Hostel Floorplan"
                >
                  <defs>
                    {/* Subtle dark-green sheet separation from #020504 backdrop */}
                    <radialGradient id="cm-sheet-glow" cx="50%" cy="48%" r="68%">
                      <stop offset="0%" stopColor="#101c15" stopOpacity="0.98" />
                      <stop offset="68%" stopColor="#0b140f" stopOpacity="0.98" />
                      <stop offset="100%" stopColor="#060b08" stopOpacity="1" />
                    </radialGradient>

                    {/* Restrained green-tinted ambient highlight */}
                    <radialGradient id="cm-ambient-wash" cx="50%" cy="48%" r="48%">
                      <stop offset="0%" stopColor="#224a35" stopOpacity="0.16" />
                      <stop offset="60%" stopColor="#193828" stopOpacity="0.06" />
                      <stop offset="100%" stopColor="#060b08" stopOpacity="0" />
                    </radialGradient>

                    {/* Soft elevation shadow beneath building footprint */}
                    <filter id="cm-building-elevation" x="-6%" y="-6%" width="112%" height="116%">
                      <feDropShadow dx="0" dy="4" stdDeviation="5" floodColor="#020504" floodOpacity="0.72" />
                    </filter>

                    {/* Soft lantern aura around player */}
                    <radialGradient id="cm-player-aura" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#c7a458" stopOpacity="0.18" />
                      <stop offset="55%" stopColor="#6ea889" stopOpacity="0.07" />
                      <stop offset="100%" stopColor="#020504" stopOpacity="0" />
                    </radialGradient>

                    {/* Directional compass beam */}
                    <linearGradient id="cm-heading-cone" x1="0%" y1="100%" x2="0%" y2="0%">
                      <stop offset="0%" stopColor="#c7a458" stopOpacity="0.34" />
                      <stop offset="65%" stopColor="#c7a458" stopOpacity="0.1" />
                      <stop offset="100%" stopColor="#c7a458" stopOpacity="0" />
                    </linearGradient>

                    {/* Subtle ink hatching for unmapped/unvisited interior spaces */}
                    <pattern id="cm-uncharted-hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                      <line x1="0" y1="0" x2="0" y2="9" stroke="#224a35" strokeOpacity="0.28" strokeWidth="1" />
                    </pattern>
                  </defs>

                  {/* Base Sheet (raised slightly above #020504 surround) */}
                  <rect x="0" y="0" width="900" height="540" fill="url(#cm-sheet-glow)" />
                  <rect x="0" y="0" width="900" height="540" fill="url(#cm-ambient-wash)" />

                  {/* Player aura */}
                  {marker && (
                    <circle cx={marker.x} cy={marker.y} r="135" fill="url(#cm-player-aura)" />
                  )}

                  {/* Subtle sheet inset frame & inner edge shadow */}
                  <rect
                    x="18"
                    y="18"
                    width="864"
                    height="504"
                    fill="none"
                    stroke="#020504"
                    strokeOpacity="0.6"
                    strokeWidth="3"
                  />
                  <rect
                    x="18"
                    y="18"
                    width="864"
                    height="504"
                    fill="none"
                    stroke="#224a35"
                    strokeOpacity="0.55"
                    strokeWidth="1"
                  />

                  {/* Subtle Wing Label */}
                  <text
                    x="34"
                    y="44"
                    fill="#6ea889"
                    fillOpacity="0.65"
                    fontSize="9"
                    fontFamily="'Cinzel', serif"
                    letterSpacing="2"
                  >
                    {activeZone === 'hostel_interior'
                      ? 'UPPER DORMITORY WING'
                      : 'HOSTEL GROUNDS & COMPOUND'}
                  </text>

                  {/* LAYER 1: Continuous Building / Compound Floor Mass with Soft Elevation */}
                  {activeZone === 'hostel_interior' ? (
                    <g pointerEvents="none">
                      {/* Connected building slab */}
                      <path
                        d="M 46 158 L 114 158 L 114 102 L 181 102 L 181 148 L 258 148 L 258 156 L 350 156 L 350 148 L 444 148 L 444 234 L 676 234 L 676 130 L 756 130 L 756 140 L 842 140 L 842 298 L 854 298 L 854 448 L 742 448 L 742 426 L 520 426 L 520 448 L 416 448 L 416 424 L 296 424 L 296 394 L 248 394 L 248 384 L 92 384 L 92 310 L 46 310 Z"
                        fill="#060b08"
                        fillOpacity="0.96"
                        filter="url(#cm-building-elevation)"
                      />
                      {/* Quiet courtyard / lightwell recess between Dorm 4A and Caretaker Office */}
                      <text
                        x="560"
                        y="196"
                        textAnchor="middle"
                        fill="#447d60"
                        fillOpacity="0.45"
                        fontSize="8.5"
                        fontFamily="'Cinzel', serif"
                        letterSpacing="2.2"
                      >
                        OPEN COURTYARD
                      </text>
                    </g>
                  ) : (
                    <g pointerEvents="none">
                      {/* Compound floor mass with soft elevation */}
                      <path
                        d="M 134 118 L 268 118 L 268 156 L 604 156 L 604 122 L 782 122 L 782 268 L 638 268 L 638 358 L 504 358 L 504 474 L 376 474 L 376 358 L 236 358 L 236 258 L 114 258 L 114 140 Z"
                        fill="#060b08"
                        fillOpacity="0.9"
                        filter="url(#cm-building-elevation)"
                      />
                      {/* Compound perimeter boundary */}
                      <rect
                        x="94"
                        y="98"
                        width="712"
                        height="356"
                        fill="none"
                        stroke="#224a35"
                        strokeOpacity="0.42"
                        strokeWidth="1"
                      />
                      {/* Soft pathway trail leading through courtyard to gate */}
                      <path
                        d="M 192 225 Q 315 262 438 262 Q 555 262 678 210 M 438 262 L 440 468"
                        fill="none"
                        stroke="#224a35"
                        strokeOpacity="0.38"
                        strokeWidth="14"
                        strokeLinecap="round"
                      />
                    </g>
                  )}

                  {/* LAYER 2: Interactive Room & Corridor Floors (subtle contrast & inner depth) */}
                  {rooms.map((room) => {
                    const isVisited = visitedRooms.includes(room.id);
                    const isSelected = selectedRoomId === room.id;
                    const isCurrent = currentRoomId === room.id;

                    return (
                      <g
                        key={room.id}
                        onClick={() => {
                          sound.playMenuHover();
                          setSelectedRoomId(room.id);
                        }}
                        className="cursor-pointer"
                      >
                        {renderRoomShape(room, {
                          fill: !isVisited
                            ? '#060b08'
                            : isCurrent
                              ? '#241b0b'
                              : isSelected
                                ? '#193828'
                                : room.isCorridor
                                  ? '#0b140f'
                                  : '#112319',
                          fillOpacity: isVisited ? 0.96 : 0.86,
                          stroke: isSelected
                            ? '#b1d4c2'
                            : isCurrent
                              ? '#c7a458'
                              : '#020504',
                          strokeOpacity: isSelected || isCurrent ? 0.85 : 0.45,
                          strokeWidth: isSelected || isCurrent ? 1.5 : 1,
                        })}

                        {/* Uncharted hatching */}
                        {!isVisited &&
                          renderRoomShape(room, {
                            fill: 'url(#cm-uncharted-hatch)',
                            pointerEvents: 'none',
                          })}

                        {/* Subtle floor marks inside visited stairwell & wellhead */}
                        {isVisited && room.id === 'stairwell' && (
                          <g stroke="#366b50" strokeOpacity="0.65" strokeWidth="1" pointerEvents="none">
                            <line x1={room.x + 12} y1={room.y + 18} x2={room.x + room.w - 12} y2={room.y + 18} />
                            <line x1={room.x + 12} y1={room.y + 26} x2={room.x + room.w - 12} y2={room.y + 26} />
                            <line x1={room.x + 12} y1={room.y + 34} x2={room.x + room.w - 12} y2={room.y + 34} />
                            <line x1={room.x + 12} y1={room.y + 42} x2={room.x + room.w - 12} y2={room.y + 42} />
                          </g>
                        )}

                        {isVisited && room.id === 'banyan_well' && (
                          <circle
                            cx={room.centerX}
                            cy={room.centerY - 26}
                            r="11"
                            fill="none"
                            stroke="#6ea889"
                            strokeOpacity="0.55"
                            strokeWidth="1.2"
                            pointerEvents="none"
                          />
                        )}
                      </g>
                    );
                  })}

                  {/* LAYER 3: Shared Structural Walls, Exterior Facade & Doorway Openings */}
                  {activeZone === 'hostel_interior' ? (
                    <g pointerEvents="none" fill="none" strokeLinecap="square">
                      {/* Soft interior wall shadow for subtle raised wall depth */}
                      <path
                        d="M 92 310 L 46 310 L 46 158 L 114 158 L 114 102 L 181 102 L 181 148 L 258 148 L 258 156 L 350 156 L 350 148 L 444 148 L 444 234 L 676 234 L 676 130 L 756 130 L 756 140 L 842 140 L 842 298 L 854 298 L 854 448 L 742 448 L 742 426 L 520 426 L 520 448 L 416 448 L 416 424 L 296 424 L 296 394 L 248 394 L 248 384"
                        stroke="#020504"
                        strokeOpacity="0.65"
                        strokeWidth="4.6"
                      />

                      {/* Outer building perimeter walls (solid except balcony outer railing) */}
                      <path
                        d="M 92 310 L 46 310 L 46 158 L 114 158 L 114 102 L 181 102 L 181 148 L 258 148 L 258 156 L 350 156 L 350 148 L 444 148 L 444 234 L 676 234 L 676 130 L 756 130 L 756 140 L 842 140 L 842 298 L 854 298 L 854 448 L 742 448 L 742 426 L 520 426 L 520 448 L 416 448 L 416 424 L 296 424 L 296 394 L 248 394 L 248 384"
                        stroke="#447d60"
                        strokeOpacity="0.86"
                        strokeWidth="2.2"
                      />

                      {/* Overlook Balcony open veranda railing (south & west edge) */}
                      <path
                        d="M 92 310 L 92 384 L 248 384"
                        stroke="#6ea889"
                        strokeOpacity="0.65"
                        strokeWidth="1.3"
                        strokeDasharray="5 3"
                      />

                      {/* Corridor window marks overlooking central courtyard */}
                      <g stroke="#6ea889" strokeOpacity="0.52" strokeWidth="1.5">
                        <line x1="482" y1="234" x2="512" y2="234" />
                        <line x1="546" y1="234" x2="576" y2="234" />
                        <line x1="610" y1="234" x2="640" y2="234" />
                      </g>

                      {/* Interior Partition Walls between adjoining rooms */}
                      <g stroke="#366b50" strokeOpacity="0.88" strokeWidth="1.5">
                        {/* West wing & North dorm partitions */}
                        <line x1="114" y1="158" x2="114" y2="234" />
                        <line x1="181" y1="148" x2="181" y2="234" />
                        <line x1="258" y1="156" x2="258" y2="234" />
                        <line x1="350" y1="156" x2="350" y2="234" />
                        {/* Washroom south-east corner against balcony */}
                        <line x1="92" y1="310" x2="126" y2="310" />
                        <line x1="126" y1="298" x2="126" y2="310" />
                        {/* East wing north partition */}
                        <line x1="756" y1="140" x2="756" y2="234" />
                        {/* South wing partitions */}
                        <line x1="416" y1="298" x2="416" y2="424" />
                        <line x1="520" y1="298" x2="520" y2="426" />
                        <line x1="622" y1="298" x2="622" y2="426" />
                        <line x1="742" y1="298" x2="742" y2="426" />
                        {/* East end of corridor into Prayer Room / East Lockers */}
                        <line x1="816" y1="234" x2="816" y2="298" />
                      </g>

                      {/* Corridor Walls with Real Doorway Openings */}
                      <g stroke="#447d60" strokeOpacity="0.9" strokeWidth="1.8">
                        {/* West Washroom <-> Corridor wall (doorway y: 254..278) */}
                        <line x1="126" y1="234" x2="126" y2="254" />
                        <line x1="126" y1="278" x2="126" y2="310" />

                        {/* North Corridor Wall (y=234) with doorways into Stairwell, 4F, 4D, 4A, Office, Lockers */}
                        <line x1="126" y1="234" x2="140" y2="234" />
                        <line x1="162" y1="234" x2="208" y2="234" />
                        <line x1="230" y1="234" x2="294" y2="234" />
                        <line x1="316" y1="234" x2="386" y2="234" />
                        <line x1="408" y1="234" x2="444" y2="234" />
                        <line x1="676" y1="234" x2="705" y2="234" />
                        <line x1="727" y1="234" x2="782" y2="234" />
                        <line x1="804" y1="234" x2="842" y2="234" />

                        {/* South Corridor Wall (y=298) open across SW hallway (248..296), doorways into 4B, 4H, 4J, Prayer */}
                        <line x1="126" y1="298" x2="248" y2="298" />
                        <line x1="296" y1="298" x2="457" y2="298" />
                        <line x1="479" y1="298" x2="560" y2="298" />
                        <line x1="582" y1="298" x2="671" y2="298" />
                        <line x1="693" y1="298" x2="780" y2="298" />
                        <line x1="802" y1="298" x2="842" y2="298" />

                        {/* SW Hallway Branch Walls -> Balcony (west x=248) & Room 101 (east x=296) */}
                        <line x1="248" y1="298" x2="248" y2="338" />
                        <line x1="248" y1="362" x2="248" y2="394" />
                        <line x1="296" y1="298" x2="296" y2="342" />
                        <line x1="296" y1="366" x2="296" y2="394" />
                      </g>

                      {/* Subtle doorway threshold ticks */}
                      <g stroke="#6ea889" strokeOpacity="0.48" strokeWidth="1">
                        <line x1="140" y1="234" x2="162" y2="234" strokeDasharray="2 3" />
                        <line x1="208" y1="234" x2="230" y2="234" strokeDasharray="2 3" />
                        <line x1="294" y1="234" x2="316" y2="234" strokeDasharray="2 3" />
                        <line x1="386" y1="234" x2="408" y2="234" strokeDasharray="2 3" />
                        <line x1="705" y1="234" x2="727" y2="234" strokeDasharray="2 3" />
                        <line x1="782" y1="234" x2="804" y2="234" strokeDasharray="2 3" />
                        <line x1="457" y1="298" x2="479" y2="298" strokeDasharray="2 3" />
                        <line x1="560" y1="298" x2="582" y2="298" strokeDasharray="2 3" />
                        <line x1="671" y1="298" x2="693" y2="298" strokeDasharray="2 3" />
                        <line x1="780" y1="298" x2="802" y2="298" strokeDasharray="2 3" />
                      </g>
                    </g>
                  ) : (
                    <g pointerEvents="none" fill="none" strokeLinecap="square">
                      {/* Outer Grounds wall shadow */}
                      <path
                        d="M 134 118 L 268 118 L 268 156 L 604 156 L 604 122 L 782 122 L 782 268 L 638 268 L 638 358 L 504 358 L 504 474"
                        stroke="#020504"
                        strokeOpacity="0.6"
                        strokeWidth="4.2"
                      />
                      <path
                        d="M 376 474 L 376 358 L 236 358 L 236 258 L 114 258 L 114 140 Z"
                        stroke="#020504"
                        strokeOpacity="0.6"
                        strokeWidth="4.2"
                      />
                      {/* Outer Grounds connected boundary walls with courtyard openings */}
                      <path
                        d="M 134 118 L 268 118 L 268 156 L 604 156 L 604 122 L 782 122 L 782 268 L 638 268 L 638 358 L 504 358 L 504 474"
                        stroke="#447d60"
                        strokeOpacity="0.82"
                        strokeWidth="2"
                      />
                      <path
                        d="M 376 474 L 376 358 L 236 358 L 236 258 L 114 258 L 114 140 Z"
                        stroke="#447d60"
                        strokeOpacity="0.82"
                        strokeWidth="2"
                      />
                      {/* Zone thresholds (openings between courtyard, wellhead, garage, pathway) */}
                      <g stroke="#366b50" strokeOpacity="0.82" strokeWidth="1.5">
                        <line x1="268" y1="156" x2="268" y2="194" />
                        <line x1="268" y1="228" x2="268" y2="258" />
                        <line x1="604" y1="156" x2="604" y2="190" />
                        <line x1="604" y1="226" x2="604" y2="268" />
                        <line x1="376" y1="358" x2="418" y2="358" />
                        <line x1="462" y1="358" x2="504" y2="358" />
                      </g>
                    </g>
                  )}

                  {/* LAYER 4: Room Labels (Burmese Primary + Quiet Room Code) */}
                  {rooms.map((room) => {
                    const isVisited = visitedRooms.includes(room.id);
                    const isSelected = selectedRoomId === room.id;
                    const isCurrent = currentRoomId === room.id;
                    const showNumberTag = NUMBERED_ROOM_CODES.has(room.code);

                    return (
                      <g key={`label-${room.id}`} pointerEvents="none">
                        {isVisited ? (
                          <>
                            {showNumberTag && (
                              <text
                                x={room.centerX}
                                y={room.centerY - 9}
                                textAnchor="middle"
                                fill={isCurrent ? '#c7a458' : '#6ea889'}
                                fontSize="10"
                                fontFamily="'Cinzel', serif"
                                fontWeight="bold"
                                letterSpacing="1"
                              >
                                {room.code}
                              </text>
                            )}
                            <text
                              x={room.centerX}
                              y={showNumberTag ? room.centerY + 10 : room.centerY + 4}
                              textAnchor="middle"
                              fill={isCurrent ? '#f7eed8' : '#d8eae2'}
                              fontSize={room.w < 82 ? '9' : '11'}
                              className="font-burmese"
                            >
                              {room.titleBurmese}
                            </text>
                          </>
                        ) : (
                          <text
                            x={room.centerX}
                            y={room.centerY + 4}
                            textAnchor="middle"
                            fill="#29543e"
                            fillOpacity={isSelected ? 0.9 : 0.45}
                            fontSize="11"
                            fontFamily="'Cinzel', serif"
                          >
                            ?
                          </text>
                        )}
                      </g>
                    );
                  })}

                  {/* Compass Rose */}
                  <g transform="translate(832, 66)" pointerEvents="none">
                    <circle cx="0" cy="0" r="22" fill="#040806" fillOpacity="0.7" stroke="#4a3818" strokeOpacity="0.65" strokeWidth="1" />
                    <line x1="0" y1="-25" x2="0" y2="-18" stroke="#c7a458" strokeWidth="1.2" />
                    <line x1="0" y1="18" x2="0" y2="25" stroke="#29543e" strokeWidth="1" />
                    <line x1="-25" y1="0" x2="-18" y2="0" stroke="#29543e" strokeWidth="1" />
                    <line x1="18" y1="0" x2="25" y2="0" stroke="#29543e" strokeWidth="1" />
                    <polygon points="0,-15 3,-3 0,0 -3,-3" fill="#c7a458" fillOpacity="0.85" />
                    <polygon points="0,15 3,3 0,0 -3,3" fill="#193828" />
                    <polygon points="15,0 3,3 0,0 3,-3" fill="#29543e" fillOpacity="0.7" />
                    <polygon points="-15,0 -3,3 0,0 -3,-3" fill="#29543e" fillOpacity="0.7" />
                    <circle cx="0" cy="0" r="1.8" fill="#c7a458" />
                    <text x="0" y="-28" textAnchor="middle" fill="#c7a458" fontSize="9.5" fontFamily="'Cinzel', serif" fontWeight="bold">N</text>
                    <text x="0" y="34" textAnchor="middle" fill="#447d60" fontSize="8" fontFamily="'Cinzel', serif">S</text>
                    <text x="31" y="3" textAnchor="middle" fill="#447d60" fontSize="8" fontFamily="'Cinzel', serif">E</text>
                    <text x="-31" y="3" textAnchor="middle" fill="#447d60" fontSize="8" fontFamily="'Cinzel', serif">W</text>
                  </g>

                  {/* Player Position & Heading Cone */}
                  {marker && (
                    <g transform={`translate(${marker.x}, ${marker.y}) rotate(${compassBearing})`} pointerEvents="none">
                      <polygon
                        points="0,-48 -18,0 18,0"
                        fill="url(#cm-heading-cone)"
                      />
                      <circle cx={0} cy={0} r={10} fill="#c7a458" fillOpacity={0.18} />
                      <circle cx={0} cy={0} r={5.5} fill="#c7a458" stroke="#020504" strokeWidth={1.8} />
                      <circle cx={0} cy={0} r={1.8} fill="#020504" />
                    </g>
                  )}
                </svg>
              </div>
            </div>

            {/* Footer Room Inspector */}
            <div className="shrink-0 border-t border-[#6ea889]/10 bg-[#040806]/95 px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0">
                {selectedRoom ? (
                  isSelectedVisited ? (
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="font-cinzel text-[10px] tracking-[0.18em] text-[#6ea889]/75 uppercase">
                          {selectedRoom.titleLatin}
                        </span>
                        {currentRoomId === selectedRoom.id && (
                          <span className="text-[10px] font-burmese text-[#c7a458] leading-[1.75]">
                            • လက်ရှိနေရာ
                          </span>
                        )}
                      </div>
                      <span className="font-burmese text-sm text-[#e0f0e7] leading-[1.75]">
                        {selectedRoom.titleBurmese}
                      </span>
                    </div>
                  ) : (
                    <div className="flex flex-col">
                      <span className="font-burmese text-sm text-[#b1d4c2] leading-[1.75]">
                        မဝင်ရောက်ရသေးသော နေရာ
                      </span>
                      <span className="font-burmese text-xs text-[#6ea889]/70 leading-[1.75]">
                        ကိုယ်တိုင် ဝင်ရောက်စူးစမ်းပြီးမှ ဤအခန်း၏ အသေးစိတ်မြေပုံ ပေါ်လာမည်။
                      </span>
                    </div>
                  )
                ) : (
                  <span className="font-burmese text-xs text-[#6ea889]/80 leading-[1.75]">
                    မြေပုံပေါ်ရှိ အခန်းတစ်ခုခုကို နှိပ်၍ အသေးစိတ် ကြည့်ရှုနိုင်ပါသည်။
                  </span>
                )}
              </div>

              <div className="flex items-center gap-5 shrink-0">
                {/* Map Legend */}
                <div className="hidden sm:flex items-center gap-3.5 text-[11px] font-burmese text-[#6ea889]/75 leading-[1.75]">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 bg-[#c7a458]" />
                    <span>လက်ရှိ</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 bg-[#447d60]" />
                    <span>ရောက်ပြီး</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 bg-[#112319]" />
                    <span>မရောက်သေး</span>
                  </span>
                </div>

                {/* Compass Bearing Readout */}
                <div className="flex items-center gap-1.5 font-mono text-xs tabular-nums text-[#c7a458]">
                  <Compass className="w-3.5 h-3.5 text-[#c7a458]/80" />
                  <span>{normalizedBearing.toString().padStart(3, '0')}°</span>
                  <span className="font-cinzel text-[10px] text-[#6ea889]">
                    {getCardinalLabel(normalizedBearing)}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default CompassMapModal;
