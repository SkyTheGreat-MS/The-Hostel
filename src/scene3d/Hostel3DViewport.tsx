import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { Backpack, Compass, DoorOpen, Eye, FileText, Hammer, Lock, Volume2 } from 'lucide-react';
import { useGameProgress } from '../store/GameProgressContext';
import { HeldItemId } from '../ui/InventoryDrawerModal';
import { CompassMinimap } from '../components/CompassMinimap';
import { CompassMapModal } from '../components/CompassMapModal';
import { MobileControls, useTouchDevice } from '../components/MobileControls';
import {
  MobileActionTrigger,
  MobileInputState,
  createInitialMobileInputState,
} from '../types/mobileInput';
import { resolveRoomFromWorldPos } from '../data/mapData';
import {
  CrosshairTargetInfo,
  PromptIconType,
  Room4BScene,
} from './Room4BScene';

export interface Hostel3DViewportProps {
  isInteractionPaused: boolean;
  activeHeldItem?: HeldItemId;
  onActiveHeldItemChange?: (item: HeldItemId) => void;
  onInspectTarget?: (inspectId: string) => void;
  onThoughtSubtitle: (message: string) => void;
  caretakerDoorUnlocked?: boolean;
  onOpenCaretakerKeypad?: () => void;
  onChapter1CaretakerClimaxComplete?: () => void;
  currentChapter?: number;
  radioHasBatteries?: boolean;
  onInsertRadioBatteries?: () => void;
  radioTuned?: boolean;
  onOpenRadioTuner?: () => void;
  onBalconyMayResolved?: () => void;
  onStairwellDescentToChapter3?: () => void;
  onChapter3FinaleComplete?: () => void;
  natSummoned?: boolean;
  natAudienceConcluded?: boolean;
  onOpenNatDialogue?: () => void;
  altarLitCandlesOverride?: number | null;
  onNatResummoned?: () => void;
  mobileInputRef?: React.MutableRefObject<MobileInputState>;
  onToggleInventory?: () => void;
}

const renderPromptIcon = (icon: PromptIconType) => {
  switch (icon) {
    case 'door_open':
      return <DoorOpen className="w-3.5 h-3.5 text-[#6ea889] shrink-0" />;
    case 'lock':
      return <Lock className="w-3.5 h-3.5 text-[#6ea889] shrink-0" />;
    case 'file_text':
      return <FileText className="w-3.5 h-3.5 text-[#6ea889] shrink-0" />;
    case 'hammer':
      return <Hammer className="w-3.5 h-3.5 text-[#6ea889] shrink-0" />;
    case 'compass':
      return <Compass className="w-3.5 h-3.5 text-[#c7a458] shrink-0" />;
    case 'eye':
    default:
      return <Eye className="w-3.5 h-3.5 text-[#6ea889] shrink-0" />;
  }
};

const getCardinalLabel = (deg: number): string => {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const idx = Math.round(((deg % 360) / 45)) % 8;
  return dirs[idx];
};

export const Hostel3DViewport: React.FC<Hostel3DViewportProps> = ({
  isInteractionPaused,
  activeHeldItem: controlledHeldItem,
  onActiveHeldItemChange,
  onInspectTarget,
  onThoughtSubtitle,
  caretakerDoorUnlocked,
  onOpenCaretakerKeypad,
  onChapter1CaretakerClimaxComplete,
  currentChapter = 1,
  radioHasBatteries = false,
  onInsertRadioBatteries,
  radioTuned = false,
  onOpenRadioTuner,
  onBalconyMayResolved,
  onStairwellDescentToChapter3,
  onChapter3FinaleComplete,
  natSummoned = false,
  natAudienceConcluded = false,
  onOpenNatDialogue,
  altarLitCandlesOverride = null,
  onNatResummoned,
  mobileInputRef,
  onToggleInventory,
}) => {
  const isTouchDevice = useTouchDevice();
  const internalMobileInputRef = useRef<MobileInputState>(createInitialMobileInputState());
  const effectiveMobileInputRef = mobileInputRef ?? internalMobileInputRef;
  const {
    mind,
    maxMind,
    hasMagneticCompass,
    inventory,
    visitedMapRooms,
    markMapRoomVisited,
    mayEncounterCount,
    mapBlurPx,
  } = useGameProgress();
  const [wellTransitionDark, setWellTransitionDark] = useState(false);
  const [endingWarmFade, setEndingWarmFade] = useState(false);
  const [target, setTarget] = useState<CrosshairTargetInfo | null>(null);
  const [isHiding, setIsHiding] = useState(false);
  const [isPointerLocked, setIsPointerLocked] = useState(false);
  const [isCrouching, setIsCrouching] = useState(false);
  const [internalHeldItem, setInternalHeldItem] = useState<HeldItemId>(null);
  const [compassBearing, setCompassBearing] = useState<number>(0);
  const [playerMapPos, setPlayerMapPos] = useState<{ x: number; z: number }>({ x: 0.35, z: 0.45 });
  const [currentMapRoomId, setCurrentMapRoomId] = useState<string | null>('room4b');
  const [isMapModalOpen, setIsMapModalOpen] = useState(false);
  const [noiseAlertMessage, setNoiseAlertMessage] = useState<string | null>(null);
  const [wakeFadeOpacity, setWakeFadeOpacity] = useState<number>(() => (currentChapter === 1 ? 1 : 0));

  useEffect(() => {
    if (currentChapter !== 1) return;
    const t0 = setTimeout(() => setWakeFadeOpacity(0), 120);
    return () => clearTimeout(t0);
  }, [currentChapter]);

  const activeHeldItem =
    controlledHeldItem !== undefined ? controlledHeldItem : internalHeldItem;
  const handleHeldItemChange = useCallback(
    (next: HeldItemId) => {
      setInternalHeldItem(next);
      onActiveHeldItemChange?.(next);
    },
    [onActiveHeldItemChange]
  );
  const equippedItem = activeHeldItem === 'wooden_bat' ? 'wooden_stick' : null;

  const handleTargetChange = useCallback((nextTarget: CrosshairTargetInfo | null) => {
    setTarget(nextTarget);
  }, []);

  const handleHidingChange = useCallback((hiding: boolean) => {
    setIsHiding(hiding);
  }, []);

  const handlePointerLockChange = useCallback((locked: boolean) => {
    setIsPointerLocked(locked);
  }, []);

  const handleNoiseAlert = useCallback((msg?: string) => {
    setNoiseAlertMessage(msg || 'NOISE ALERT • SOUND ECHOED OUTSIDE ROOM 4B');
  }, []);

  const handleCompassBearingChange = useCallback((deg: number) => {
    setCompassBearing(Math.round(deg) % 360);
  }, []);

  const showCompassHud = hasMagneticCompass || inventory.includes('magnetic_compass');

  const handlePlayerMapPositionChange = useCallback(
    (x: number, z: number) => {
      setPlayerMapPos({ x, z });
      if (!showCompassHud) return;
      const roomId = resolveRoomFromWorldPos(x, z, currentChapter);
      if (roomId) {
        setCurrentMapRoomId(roomId);
        markMapRoomVisited(roomId);
      }
    },
    [showCompassHud, currentChapter, markMapRoomVisited]
  );

  useEffect(() => {
    if (!showCompassHud) {
      setIsMapModalOpen(false);
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      const targetEl = e.target as HTMLElement | null;
      if (targetEl && (targetEl.tagName === 'INPUT' || targetEl.tagName === 'TEXTAREA')) return;
      if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        setIsMapModalOpen((prev) => {
          const next = !prev;
          if (next && document.pointerLockElement) {
            try {
              document.exitPointerLock?.();
            } catch {}
          }
          return next;
        });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showCompassHud]);

  useEffect(() => {
    if (!noiseAlertMessage) return;
    const timer = setTimeout(() => setNoiseAlertMessage(null), 3000);
    return () => clearTimeout(timer);
  }, [noiseAlertMessage]);

  const activePrompt: CrosshairTargetInfo | null = isHiding
    ? { id: 'wooden_wardrobe', label: '[E] Exit Wardrobe', icon: 'door_open' }
    : target;

  const displayPromptLabel = activePrompt
    ? isTouchDevice
      ? activePrompt.label.replace(/^\[E\]\s*/i, '')
      : activePrompt.label
    : '';

  const handleMobileAction = useCallback(
    (action: MobileActionTrigger) => {
      if (action === 'inventory') {
        if (onToggleInventory) {
          onToggleInventory();
        } else {
          window.dispatchEvent(
            new KeyboardEvent('keydown', {
              code: 'Tab',
              key: 'Tab',
              bubbles: true,
              cancelable: true,
            })
          );
        }
        return;
      }
      effectiveMobileInputRef.current.actions[action] = true;
    },
    [onToggleInventory, effectiveMobileInputRef]
  );

  // Subtle MP-scaled dynamic eyesight vignette (keeps surroundings clearly navigable)
  const mpRatio = Math.max(0, Math.min(1, mind / (maxMind || 100)));
  const clearRadiusPct = Math.round(62 + mpRatio * 18);
  const edgeAlpha = (0.38 - mpRatio * 0.22).toFixed(2);

  return (
    <div className="absolute inset-0 z-10 w-full h-full bg-[#020504] select-none overflow-hidden">
      <Suspense
        fallback={
          <div className="w-full h-full flex flex-col items-center justify-center bg-[#020504] text-[#6ea889] gap-2">
            <span className="font-mono text-xs tracking-widest uppercase">
              ROOM 4B • INITIALIZING 1998 ARCHITECTURE
            </span>
          </div>
        }
      >
        <Canvas
          shadows
          dpr={[1, 1.5]}
          camera={{
            fov: 68,
            near: 0.05,
            far: 95,
            position: currentChapter >= 3 ? [-23.35, 0.0, -12.6] : [0.35, 1.7, 0.45],
          }}
          gl={{
            powerPreference: 'high-performance',
            antialias: false,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.42,
          }}
          className="w-full h-full block"
        >
          <Room4BScene
            isInteractionPaused={isInteractionPaused}
            activeHeldItem={activeHeldItem}
            onActiveHeldItemChange={handleHeldItemChange}
            onInspectTarget={onInspectTarget}
            onTargetChange={handleTargetChange}
            onHidingChange={handleHidingChange}
            onPointerLockChange={handlePointerLockChange}
            onThoughtSubtitle={onThoughtSubtitle}
            onCrouchChange={setIsCrouching}
            onCompassBearingChange={handleCompassBearingChange}
            onPlayerMapPositionChange={handlePlayerMapPositionChange}
            onNoiseAlert={handleNoiseAlert}
            caretakerDoorUnlocked={caretakerDoorUnlocked}
            onOpenCaretakerKeypad={onOpenCaretakerKeypad}
            onChapter1CaretakerClimaxComplete={onChapter1CaretakerClimaxComplete}
            currentChapter={currentChapter}
            radioHasBatteries={radioHasBatteries}
            onInsertRadioBatteries={onInsertRadioBatteries}
            radioTuned={radioTuned}
            onOpenRadioTuner={onOpenRadioTuner}
            onBalconyMayResolved={onBalconyMayResolved}
            onStairwellDescentToChapter3={onStairwellDescentToChapter3}
            onWellDescentFade={setWellTransitionDark}
            onEndingWarmFade={setEndingWarmFade}
            onChapter3FinaleComplete={onChapter3FinaleComplete}
            natSummoned={natSummoned}
            natAudienceConcluded={natAudienceConcluded}
            onOpenNatDialogue={onOpenNatDialogue}
            altarLitCandlesOverride={altarLitCandlesOverride}
            onNatResummoned={onNatResummoned}
            mobileInputRef={effectiveMobileInputRef}
          />
        </Canvas>
      </Suspense>

      {/* Well Rope Descent Dark Transition */}
      <div
        className="pointer-events-none absolute inset-0 z-[26] bg-black transition-opacity duration-700 ease-in-out"
        style={{ opacity: wellTransitionDark ? 1 : 0 }}
      />

      {/* Chapter 3 Ending Warm Nostalgic Fade-Out */}
      <div
        className="pointer-events-none absolute inset-0 z-[28] bg-[#faf2dc] transition-opacity duration-[3500ms] ease-in-out"
        style={{ opacity: endingWarmFade ? 1 : 0 }}
      />

      {/* Wake-up Fade-in from Darkness (Chapter 1 Room 4B Bedside Arrival) */}
      {currentChapter === 1 && (
        <div
          className="pointer-events-none absolute inset-0 z-[25] bg-black transition-opacity duration-[1800ms] ease-out"
          style={{ opacity: wakeFadeOpacity }}
        />
      )}

      {/* MP-Scaled Dynamic Eyesight Vignette Darkness */}
      <div
        className="pointer-events-none absolute inset-0 z-[15] transition-opacity duration-300"
        style={{
          background: `radial-gradient(circle at center, transparent ${clearRadiusPct}%, rgba(2,5,4,${edgeAlpha}) 100%)`,
        }}
      />

      {/* Noise Alert Pulse Overlay (Trauma Crimson Breach) */}
      {noiseAlertMessage && (
        <div className="pointer-events-none absolute inset-x-0 top-24 flex justify-center z-20 animate-pulse">
          <div className="px-4 py-1.5 rounded-none bg-[#330808]/90 backdrop-blur-sm flex items-center gap-2">
            <Volume2 className="w-3.5 h-3.5 text-[#ba2929]" />
            <span className="font-mono text-[11px] tracking-widest uppercase text-[#fca5a5]">
              {noiseAlertMessage}
            </span>
          </div>
        </div>
      )}

      {/* Compass-Gated Minimap HUD */}
      {showCompassHud && (
        <div className="absolute top-28 sm:top-[7.25rem] left-4 z-20">
          <CompassMinimap
            hasCompass={showCompassHud}
            visitedRooms={visitedMapRooms}
            mapBlurPx={mapBlurPx}
            compassBearing={compassBearing}
            playerWorldPos={playerMapPos}
            currentRoomId={currentMapRoomId}
            currentZone={currentChapter >= 3 ? 'outer_grounds' : 'hostel_interior'}
            onOpenFullMap={() => {
              if (document.pointerLockElement) {
                try {
                  document.exitPointerLock?.();
                } catch {}
              }
              setIsMapModalOpen(true);
            }}
          />
        </div>
      )}

      <CompassMapModal
        isOpen={isMapModalOpen}
        onClose={() => setIsMapModalOpen(false)}
        hasCompass={showCompassHud}
        visitedRooms={visitedMapRooms}
        mapBlurPx={mapBlurPx}
        mayEncounterCount={mayEncounterCount}
        compassBearing={compassBearing}
        playerWorldPos={playerMapPos}
        currentRoomId={currentMapRoomId}
        defaultZone={currentChapter >= 3 ? 'outer_grounds' : 'hostel_interior'}
      />

      {/* Center Reticle & Verdigris Interaction Prompt */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-[25]">
        <div className="relative flex flex-col items-center">
          <div
            className={`transition-all duration-150 rounded-none ${
              activePrompt
                ? 'w-2 h-2 bg-[#e0f0e7] shadow-[0_0_8px_rgba(110,168,137,0.85)]'
                : 'w-1 h-1 bg-[#6ea889]/75'
            }`}
          />

          {activePrompt && (
            <div className="mt-4 px-3 py-1.5 rounded-none bg-[#020504]/70 backdrop-blur-sm flex items-center gap-2">
              {renderPromptIcon(activePrompt.icon)}
              <span className="font-mono text-xs tracking-wider text-[#6ea889] whitespace-nowrap">
                {displayPromptLabel}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Touch Controls (auto-hidden on desktop/fine-pointer devices) */}
      <MobileControls
        inputRef={effectiveMobileInputRef}
        disabled={isInteractionPaused || isMapModalOpen}
        hasInteractTarget={Boolean(activePrompt)}
        interactLabel={displayPromptLabel}
        inventoryCount={inventory.length}
        hasEquippedItem={Boolean(activeHeldItem)}
        canEquip={inventory.length > 0}
        onAction={handleMobileAction}
      />

      {/* Click-to-Look Atmospheric Prompt when Pointer Lock is released (Desktop only) */}
      {!isTouchDevice && !isPointerLocked && !isInteractionPaused && (
        <div className="pointer-events-none absolute inset-x-0 top-20 flex justify-center z-20">
          <div className="px-3.5 py-1.5 rounded-none bg-[#020504]/70 backdrop-blur-sm font-mono text-[11px] tracking-widest uppercase text-[#b1d4c2]">
            Click Viewport or Drag to Look • Arrows Turn • ESC Release
          </div>
        </div>
      )}

      {/* Subtle Bottom-Left Controls Telemetry (Desktop only) */}
      {!isTouchDevice && (
        <div className="pointer-events-none absolute bottom-4 left-4 z-20 px-3 py-1.5 rounded-none bg-[#020504]/60 backdrop-blur-sm flex items-center gap-3 font-mono text-[10px] tracking-wider uppercase text-[#6ea889]/85 flex-wrap">
          <span>WASD Move</span>
          <span>SHIFT Sprint</span>
          <span>SPACE Jump</span>
          <span className={isCrouching ? 'text-[#e0f0e7]' : ''}>
            C {isCrouching ? 'Crouching' : 'Crouch'}
          </span>
          <span>E Interact</span>
          <span>F Flashlight</span>
          <span className="flex items-center gap-1 text-[#b1d4c2]">
            <Backpack className="w-3 h-3 text-[#6ea889]" />
            TAB Bag ({inventory.length})
          </span>
          <span>I Inspect</span>
          {activeHeldItem && <span className="text-[#c7a458]">E Use</span>}
          {activeHeldItem && <span className="text-[#c7a458]">P Put Back</span>}
          {equippedItem === 'wooden_stick' && (
            <span className="text-[#c7a458]">LMB Swing Plank</span>
          )}
          {activeHeldItem === 'rusty_machete' && (
            <span className="text-[#c7a458]">LMB Slash Dhama</span>
          )}
        </div>
      )}
    </div>
  );
};

export default Hostel3DViewport;
