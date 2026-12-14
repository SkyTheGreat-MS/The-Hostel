import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Compass, AlertTriangle, X } from 'lucide-react';
import { sound } from '../engine/audioEngine';
import {
  HOSTEL_MAP_ROOMS,
  OUTER_GROUNDS_ROOMS,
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

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 select-none"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 bg-[#020504]/92 backdrop-blur-md"
            onClick={onClose}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-5xl max-h-[92vh] overflow-hidden flex flex-col border border-[#193828] bg-[#060b08]/97 shadow-[0_0_60px_rgba(2,5,4,0.95)]"
          >
            {/* Header */}
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 border-b border-[#193828] bg-[#020504]/75 px-4 py-3">
              <div className="flex items-center gap-3 min-w-0">
                <Compass
                  className={`w-5 h-5 shrink-0 text-[#c7a458] ${
                    mapBlurPx > 0.5 ? 'animate-compass-jitter' : ''
                  }`}
                />
                <div className="min-w-0">
                  <span className="block font-mono text-[9px] uppercase tracking-[0.26em] text-[#447d60]">
                    RELIC COMPASS SURVEY · HOSTEL FLOORPLAN 1998
                  </span>
                  <h2 className="font-burmese text-base sm:text-lg leading-[1.75] font-bold text-[#b1d4c2] truncate">
                    သံလိုက်အိမ်မြှောင် အဆောင်မြေပုံ
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveZone('hostel_interior')}
                  className={`px-3 py-1 text-xs font-burmese border cursor-pointer transition-colors leading-[1.75] ${
                    activeZone === 'hostel_interior'
                      ? 'border-[#6ea889] bg-[#112319] text-[#e0f0e7]'
                      : 'border-[#193828] bg-[#020504] text-[#6ea889] hover:text-[#b1d4c2]'
                  }`}
                >
                  အဆောင်အတွင်းပိုင်း
                </button>
                <button
                  onClick={() => setActiveZone('outer_grounds')}
                  className={`px-3 py-1 text-xs font-burmese border cursor-pointer transition-colors leading-[1.75] ${
                    activeZone === 'outer_grounds'
                      ? 'border-[#6ea889] bg-[#112319] text-[#e0f0e7]'
                      : 'border-[#193828] bg-[#020504] text-[#6ea889] hover:text-[#b1d4c2]'
                  }`}
                >
                  အဆောင်ပြင်ပ ခြံဝင်း
                </button>
                <button
                  onClick={onClose}
                  className="p-1.5 border border-[#112319] bg-[#0b140f] text-[#6ea889] hover:text-[#e0f0e7] hover:border-[#29543e] transition-colors cursor-pointer"
                  title="မြေပုံ ပိတ်ရန် [M / ESC]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* May-encounter distortion warning */}
            {mapBlurPx > 0.5 && (
              <div className="shrink-0 flex items-center gap-2 px-4 py-2 border-b border-[#330808] bg-[#1a0505]/80 text-xs font-burmese text-[#fca5a5] leading-[1.75]">
                <AlertTriangle className="w-4 h-4 shrink-0 text-[#ba2929] animate-pulse" />
                <span>
                  မေ၏ ဝိညာဉ် နှောင့်ယှက်မှု ({mayEncounterCount} ကြိမ်) ကြောင့် မြေပုံ ဝေဝါးနေသည် — ဘုရားခန်းတွင် စိတ်တည်ငြိမ်မှု ပြန်လည်ရယူပါ။
                </span>
              </div>
            )}

            {/* Architectural Drafting Plate */}
            <div className="relative flex-1 min-h-0 overflow-y-auto p-3 sm:p-4">
              <div
                className="transition-[filter] duration-500"
                style={{
                  filter: mapBlurPx > 0 ? `blur(${mapBlurPx.toFixed(2)}px)` : undefined,
                }}
              >
                <svg
                  viewBox="0 0 900 540"
                  className="w-full h-auto border border-[#112319] bg-[#020504]"
                  aria-label="Compass Hostel Floorplan"
                >
                  <defs>
                    <pattern id="cm-grid-fine" width="20" height="20" patternUnits="userSpaceOnUse">
                      <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#193828" strokeOpacity="0.35" strokeWidth="0.6" />
                    </pattern>
                    <pattern id="cm-grid-major" width="100" height="100" patternUnits="userSpaceOnUse">
                      <path d="M 100 0 L 0 0 0 100" fill="none" stroke="#193828" strokeOpacity="0.55" strokeWidth="1" />
                    </pattern>
                  </defs>

                  <rect x="0" y="0" width="900" height="540" fill="url(#cm-grid-fine)" />
                  <rect x="0" y="0" width="900" height="540" fill="url(#cm-grid-major)" />

                  {/* Compass Rose */}
                  <g transform="translate(845, 58)">
                    <circle cx="0" cy="0" r="24" fill="none" stroke="#193828" strokeWidth="1.2" />
                    <line x1="0" y1="-28" x2="0" y2="28" stroke="#29543e" strokeWidth="1" />
                    <line x1="-28" y1="0" x2="28" y2="0" stroke="#29543e" strokeWidth="1" />
                    <text x="0" y="-31" textAnchor="middle" fill="#c7a458" fontSize="10" fontFamily="monospace">N</text>
                    <text x="0" y="39" textAnchor="middle" fill="#447d60" fontSize="9" fontFamily="monospace">S</text>
                    <text x="34" y="3" textAnchor="middle" fill="#447d60" fontSize="9" fontFamily="monospace">E</text>
                    <text x="-34" y="3" textAnchor="middle" fill="#447d60" fontSize="9" fontFamily="monospace">W</text>
                  </g>

                  {/* Rooms */}
                  {rooms.map((room) => {
                    const isVisited = visitedRooms.includes(room.id);
                    const isSelected = selectedRoomId === room.id;
                    const isCurrent = currentRoomId === room.id;
                    return (
                      <g
                        key={room.id}
                        onClick={() => setSelectedRoomId(room.id)}
                        className="cursor-pointer"
                      >
                        <rect
                          x={room.x}
                          y={room.y}
                          width={room.w}
                          height={room.h}
                          fill={
                            isSelected
                              ? '#163022'
                              : isVisited
                                ? '#0b1912'
                                : '#030605'
                          }
                          fillOpacity={isVisited ? 0.92 : 0.4}
                          stroke={
                            isCurrent
                              ? '#c7a458'
                              : isSelected
                                ? '#b1d4c2'
                                : isVisited
                                  ? '#6ea889'
                                  : '#193828'
                          }
                          strokeWidth={isCurrent || isSelected ? 2.2 : isVisited ? 1.5 : 1}
                          strokeDasharray={isVisited ? undefined : '5 4'}
                        />
                        <text
                          x={room.centerX}
                          y={room.centerY - 4}
                          textAnchor="middle"
                          fill={isVisited ? '#e0f0e7' : '#29543e'}
                          fontSize="12"
                          fontFamily="monospace"
                          fontWeight="bold"
                        >
                          {isVisited ? room.code : '???'}
                        </text>
                        {isVisited && (
                          <text
                            x={room.centerX}
                            y={room.centerY + 13}
                            textAnchor="middle"
                            fill="#6ea889"
                            fontSize="10"
                            className="font-burmese"
                          >
                            {room.titleBurmese}
                          </text>
                        )}
                      </g>
                    );
                  })}

                  {/* Player Position & Compass Cone */}
                  {marker && (
                    <g transform={`translate(${marker.x}, ${marker.y}) rotate(${compassBearing})`}>
                      <polygon
                        points="0,-36 -14,0 14,0"
                        fill="#c7a458"
                        fillOpacity={0.26}
                      />
                      <circle cx={0} cy={0} r={7} fill="#c7a458" stroke="#020504" strokeWidth={2} />
                    </g>
                  )}
                </svg>
              </div>
            </div>

            {/* Footer Room Inspector */}
            <div className="shrink-0 border-t border-[#193828] bg-[#020504]/85 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                {selectedRoom ? (
                  isSelectedVisited ? (
                    <div className="flex flex-col">
                      <span className="font-mono text-[10px] tracking-widest text-[#6ea889]">
                        {selectedRoom.code} · {selectedRoom.titleLatin}
                      </span>
                      <span className="font-burmese text-sm text-[#e0f0e7] leading-[1.75]">
                        {selectedRoom.titleBurmese}
                      </span>
                    </div>
                  ) : (
                    <div className="flex flex-col">
                      <span className="font-mono text-[10px] tracking-widest text-[#447d60]">
                        UNEXPLORED SECTOR
                      </span>
                      <span className="font-burmese text-sm text-[#6ea889] leading-[1.75]">
                        ??? (မစူးစမ်းရသေးသော နေရာ)
                      </span>
                    </div>
                  )
                ) : (
                  <span className="font-burmese text-xs text-[#6ea889] leading-[1.75]">
                    အခန်းတစ်ခုခုကို နှိပ်၍ စစ်ဆေးပါ • မှောင်နေသော ??? နေရာများသည် မဝင်ရောက်ရသေးသော အခန်းများဖြစ်သည်။
                  </span>
                )}
              </div>
              <div className="font-mono text-[11px] text-[#c7a458]">
                BEARING: {Math.round(compassBearing).toString().padStart(3, '0')}°
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default CompassMapModal;
