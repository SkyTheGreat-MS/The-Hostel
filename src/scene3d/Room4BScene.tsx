import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { PointerLockControls, useGLTF } from '@react-three/drei';
import {
  CapsuleCollider,
  CuboidCollider,
  Physics,
  RapierRigidBody,
  RigidBody,
  useRapier,
} from '@react-three/rapier';
import { useGameProgress } from '../store/GameProgressContext';
import { getCharacterProfile } from '../data/characterData';
import { calculateReliefSurge } from '../store/gameStore';
import { PrologBridge } from '../engine/PrologBridge';
import { sound } from '../engine/audioEngine';
import { MONOLOGUE_LINES } from '../data/dialogues';
import { ITEMS } from '../data/gameData';
import { HeldItemId } from '../ui/InventoryDrawerModal';

export type InteractiveTargetId =
  | 'room4b_door'
  | 'desk_drawer'
  | 'desk_clue_note'
  | 'desk_clutter'
  | 'desk_hairpin'
  | 'room4b_desk_stool'
  | 'wooden_wardrobe'
  | 'wardrobe_door_L'
  | 'wardrobe_door_R'
  | 'wooden_stick'
  | 'wall_calendar_1998'
  | 'room4b_wall_mirror'
  | 'underbed_box'
  | 'box_lid'
  | 'relic_compass'
  | 'upstairs_blocked_door'
  | 'downstairs_steel_cage'
  | 'bathroom_mirrors'
  | 'washroom_key_32'
  | 'washroom_soaking_shirt'
  | 'washroom_shirt_pocket_flap'
  | 'washroom_overhead_rope'
  | 'washroom_stall_door_1'
  | 'washroom_stall_door_2'
  | 'washroom_stall_door_3'
  | 'washroom_stall_door_4'
  | 'locker_09'
  | 'locker_32'
  | 'prayer_altar'
  | 'balcony_door'
  | 'dorm_door_4ga'
  | 'dorm_door_4nga'
  | 'dorm_door_4hsa'
  | 'dorm_door_4zha'
  | 'dorm_door_4ta'
  | 'dorm_plaque_4ka'
  | 'dorm_plaque_4gha'
  | 'dorm_plaque_4sa'
  | 'dorm_plaque_4za'
  | 'dorm_plaque_4nya';

export type PromptIconType = 'eye' | 'door_open' | 'lock' | 'file_text' | 'hammer' | 'compass';

export interface CrosshairTargetInfo {
  id: InteractiveTargetId;
  label: string;
  icon: PromptIconType;
}

export interface Room4BSceneProps {
  isInteractionPaused: boolean;
  activeHeldItem?: HeldItemId;
  onActiveHeldItemChange?: (item: HeldItemId) => void;
  onInspectTarget?: (inspectId: string) => void;
  onTargetChange: (target: CrosshairTargetInfo | null) => void;
  onHidingChange: (isHiding: boolean) => void;
  onPointerLockChange: (isLocked: boolean) => void;
  onThoughtSubtitle: (message: string) => void;
  onCrouchChange?: (isCrouching: boolean) => void;
  onEquippedChange?: (equipped: 'wooden_stick' | null) => void;
  onCompassBearingChange?: (degrees: number) => void;
  onNoiseAlert?: (message?: string) => void;
}

const INTERACTIVE_NAMES = new Set<InteractiveTargetId>([
  'room4b_door',
  'desk_drawer',
  'desk_clue_note',
  'desk_clutter',
  'desk_hairpin',
  'room4b_desk_stool',
  'wooden_wardrobe',
  'wardrobe_door_L',
  'wardrobe_door_R',
  'wooden_stick',
  'wall_calendar_1998',
  'room4b_wall_mirror',
  'underbed_box',
  'box_lid',
  'relic_compass',
  'upstairs_blocked_door',
  'downstairs_steel_cage',
  'bathroom_mirrors',
  'washroom_key_32',
  'washroom_soaking_shirt',
  'washroom_shirt_pocket_flap',
  'washroom_overhead_rope',
  'washroom_stall_door_1',
  'washroom_stall_door_2',
  'washroom_stall_door_3',
  'washroom_stall_door_4',
  'locker_09',
  'locker_32',
  'prayer_altar',
  'balcony_door',
  'dorm_door_4ga',
  'dorm_door_4nga',
  'dorm_door_4hsa',
  'dorm_door_4zha',
  'dorm_door_4ta',
  'dorm_plaque_4ka',
  'dorm_plaque_4gha',
  'dorm_plaque_4sa',
  'dorm_plaque_4za',
  'dorm_plaque_4nya',
]);

interface DormRoomMetadata {
  burmeseLabel: string;
  code: string;
  locked: boolean;
  thought: string;
}

const DORM_ROOM_INTERACTIONS: Record<string, DormRoomMetadata> = {
  dorm_door_4ga: {
    burmeseLabel: '၄ဂ',
    code: '4C',
    locked: true,
    thought:
      '— အခန်း ၄ဂ (Room 4C) — The heavy teak door is bolted shut from the inside with a rusted iron bar. သော့ဂျက်အထဲမှ ပိတ်ထားပြီး တွန်းဖွင့်၍မရပါ။ —',
  },
  dorm_door_4nga: {
    burmeseLabel: '၄င',
    code: '4E',
    locked: true,
    thought:
      '— အခန်း ၄င (Room 4E) — Swollen monsoon wood and a heavy brass padlock keep Room 4E jammed tight. တံခါးဘောင် ရေစိုဖောင်းကားပြီး သော့ခတ်ထားသည်။ —',
  },
  dorm_door_4hsa: {
    burmeseLabel: '၄ဆ',
    code: '4G',
    locked: true,
    thought:
      '— အခန်း ၄ဆ (Room 4G) — Barricaded shut. Faint scratch marks score the teak frame beside the latch. တံခါးဂျက်နားတွင် လက်သည်းခြစ်ရာများ ကျန်နေသည်။ —',
  },
  dorm_door_4zha: {
    burmeseLabel: '၄ဈ',
    code: '4I',
    locked: true,
    thought:
      '— အခန်း ၄ဈ (Room 4I) — Bolted and unresponsive. Only damp silence answers from behind the timber. အခန်းတွင်းမှ တိတ်ဆိတ်အေးစက်မှုသာ ပြန်ကြားရသည်။ —',
  },
  dorm_door_4ta: {
    burmeseLabel: '၄ဋ',
    code: '4K',
    locked: true,
    thought:
      '— အခန်း ၄ဋ (Room 4K) — Jammed hard against the threshold, locked tight since 1998. ၁၉၉၈ ခုနှစ်ကတည်းက အသေပိတ်ထားပုံရသည်။ —',
  },
  dorm_plaque_4ka: {
    burmeseLabel: '၄က',
    code: '4A',
    locked: false,
    thought:
      '— အခန်း ၄က (Room 4A) — Weathered plaque above an ajar door. Inside, an overturned iron bed and collapsed desk gather dust and cobwebs. —',
  },
  dorm_plaque_4gha: {
    burmeseLabel: '၄ဃ',
    code: '4D',
    locked: false,
    thought:
      '— အခန်း ၄ဃ (Room 4D) — The door hangs crooked off its lower hinge. Broken furniture and thick cobwebs fill the abandoned dorm. —',
  },
  dorm_plaque_4sa: {
    burmeseLabel: '၄စ',
    code: '4F',
    locked: false,
    thought:
      '— အခန်း ၄စ (Room 4F) — Half-open doorway leading into a ransacked room of snapped bedframes and damp plaster. —',
  },
  dorm_plaque_4za: {
    burmeseLabel: '၄ဇ',
    code: '4H',
    locked: false,
    thought:
      '— အခန်း ၄ဇ (Room 4H) — Pushed ajar long ago. A toppled wardrobe leans against the peeling verdigris wall. —',
  },
  dorm_plaque_4nya: {
    burmeseLabel: '၄ည',
    code: '4J',
    locked: false,
    thought:
      '— အခန်း ၄ည (Room 4J) — Door sagging off its hinge; spiderwebs drape across the ruined bunk and study table. —',
  },
};

const MAX_REACH_METERS = 2.3;
const STAND_EYE_HEIGHT = 1.65;
const CROUCH_EYE_HEIGHT = 0.5;
const SIT_EYE_HEIGHT = 1.06;
const WALK_SPEED = 2.55;
const CROUCH_SPEED = 1.3;
const SPRINT_SPEED = 4.25;
const JUMP_VELOCITY = 4.65;
const PLAYER_GRAVITY_SCALE = 1.8;

const STOOL_ORIGIN = new THREE.Vector3(1.17, 0, 0);
const STOOL_ORIGIN_POS: [number, number, number] = [1.17, 0, 0];
const PLAYER_SPAWN_POS: [number, number, number] = [0.35, 0.05, 0.45];

const RapierWorldSync: React.FC<{
  rapierRef: React.MutableRefObject<ReturnType<typeof useRapier> | null>;
}> = ({ rapierRef }) => {
  const ctx = useRapier();
  useEffect(() => {
    rapierRef.current = ctx;
  }, [ctx, rapierRef]);
  return null;
};

// Wardrobe interior hiding camera position & exit spot (Three.js +Y Up space)
const WARDROBE_HIDE_POS = new THREE.Vector3(-1.45, 1.42, -2.22);
const WARDROBE_LOOK_TARGET = new THREE.Vector3(-1.25, 1.32, 0.2);
const WARDROBE_EXIT_POS = { x: -1.45, y: 0.05, z: -1.35 };
const COMPASS_BOX_ORIGIN = new THREE.Vector3(-1.425, 0.042, 1.2);
const BOX_SLIDE_DISTANCE = 0.45;
const BOX_SLIDE_DURATION = 0.5;
const BOX_LID_OPEN_ANGLE = -(105 * Math.PI) / 180;
const COMPASS_PICKUP_DURATION = 0.4;
const SWING_WINDUP_DURATION = 0.12;
const SWING_STRIKE_DURATION = 0.08;
const SWING_HITSTOP_DURATION = 0.045;
const SWING_RECOVER_DURATION = 0.25;
const PLANK_REACH_METERS = 2.0;

// Spiritual anomaly / objective coordinates in Three.js space for handheld brass compass
const COMPASS_OBJECTIVES = {
  room4bDoor: new THREE.Vector3(0.0, 1.0, -2.5),
  prayerAltar: new THREE.Vector3(24.0, 1.2, 0.48),
  bathroomMirrors: new THREE.Vector3(-27.55, 1.5, -6.96),
  downstairsCage: new THREE.Vector3(-23.35, -0.3, -9.86),
};

function resolveInteractiveId(obj: THREE.Object3D | null): InteractiveTargetId | null {
  let curr: THREE.Object3D | null = obj;
  while (curr) {
    if (INTERACTIVE_NAMES.has(curr.name as InteractiveTargetId)) {
      return curr.name as InteractiveTargetId;
    }
    curr = curr.parent;
  }
  return null;
}

/** Computes nearest safe stairwell landing/ramp height in Three.js world space (fallback recovery). */
function resolveStairwellSafetyY(x: number, z: number, curY: number): number {
  const yBlender = -z;
  if (yBlender <= 6.2) {
    return curY >= 2.2 ? 3.22 : 0.02;
  }
  if (yBlender >= 8.86) {
    return curY >= 0.4 || x <= -24.25 ? 1.62 : -1.58;
  }
  if (x <= -24.25) {
    const t = Math.max(0, Math.min(1, (yBlender - 6.08) / (8.86 - 6.08)));
    return t * 1.6 + 0.02;
  }
  if (curY >= 0.9) {
    const t = Math.max(0, Math.min(1, (8.86 - yBlender) / (8.86 - 6.2)));
    return 1.6 + t * 1.6 + 0.02;
  }
  const t = Math.max(0, Math.min(1, (yBlender - 6.2) / (8.86 - 6.2)));
  return -t * 1.6 + 0.02;
}

const CAGE_RAIN_COUNT = 260;
const BALCONY_RAIN_COUNT = 440;
const WINDOW_RAIN_COUNT = 260;
const TOTAL_RAIN_COUNT = CAGE_RAIN_COUNT + BALCONY_RAIN_COUNT + WINDOW_RAIN_COUNT;

const RainField: React.FC = () => {
  const pointsRef = useRef<THREE.Points | null>(null);

  const { geometry, speeds, streakTexture } = useMemo(() => {
    const positions = new Float32Array(TOTAL_RAIN_COUNT * 3);
    const vel = new Float32Array(TOTAL_RAIN_COUNT);

    for (let i = 0; i < TOTAL_RAIN_COUNT; i++) {
      const idx = i * 3;
      if (i < CAGE_RAIN_COUNT) {
        // Outside shifted downstairs_steel_cage (Three.js Z < -10.1, X in [-26.2, -20.5])
        positions[idx] = -26.2 + Math.random() * 5.7;
        positions[idx + 1] = -2.0 + Math.random() * 6.5;
        positions[idx + 2] = -15.8 + Math.random() * 5.6;
      } else if (i < CAGE_RAIN_COUNT + BALCONY_RAIN_COUNT) {
        // Outside / around shifted balcony_area (Three.js X in [26.9, 34.5], Z in [-9.0, 1.5])
        positions[idx] = 26.9 + Math.random() * 7.6;
        positions[idx + 1] = -1.6 + Math.random() * 7.4;
        positions[idx + 2] = -9.0 + Math.random() * 10.5;
      } else {
        // Outside Room 4B wide 3-bay window (Three.js Z in [2.75, 6.2], X in [-2.2, 2.2])
        positions[idx] = -2.2 + Math.random() * 4.4;
        positions[idx + 1] = 0.0 + Math.random() * 3.8;
        positions[idx + 2] = 2.75 + Math.random() * 3.45;
      }
      vel[i] = 10.5 + Math.random() * 4.0;
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    let tex: THREE.CanvasTexture | null = null;
    if (typeof document !== 'undefined') {
      const canvas = document.createElement('canvas');
      canvas.width = 16;
      canvas.height = 64;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const grad = ctx.createLinearGradient(0, 0, 0, 64);
        grad.addColorStop(0, 'rgba(180, 224, 208, 0.0)');
        grad.addColorStop(0.25, 'rgba(180, 224, 208, 0.45)');
        grad.addColorStop(0.75, 'rgba(215, 240, 232, 0.95)');
        grad.addColorStop(1, 'rgba(180, 224, 208, 0.0)');
        ctx.fillStyle = grad;
        ctx.fillRect(6, 0, 4, 64);
        tex = new THREE.CanvasTexture(canvas);
      }
    }

    return { geometry: geom, speeds: vel, streakTexture: tex };
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      streakTexture?.dispose();
    };
  }, [geometry, streakTexture]);

  useFrame((_, rawDelta) => {
    const pts = pointsRef.current;
    if (!pts) return;
    const dt = Math.min(rawDelta, 0.05);
    const posAttr = geometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;

    for (let i = 0; i < TOTAL_RAIN_COUNT; i++) {
      const idx = i * 3;
      arr[idx] += 0.9 * dt;
      arr[idx + 1] -= speeds[i] * dt;

      if (i < CAGE_RAIN_COUNT) {
        if (arr[idx + 1] < -2.0) {
          arr[idx] = -26.2 + Math.random() * 5.7;
          arr[idx + 1] = 4.5 + Math.random() * 1.2;
          arr[idx + 2] = -15.8 + Math.random() * 5.6;
        }
      } else if (i < CAGE_RAIN_COUNT + BALCONY_RAIN_COUNT) {
        if (arr[idx + 1] < -1.6) {
          arr[idx] = 26.9 + Math.random() * 7.6;
          arr[idx + 1] = 5.4 + Math.random() * 1.4;
          arr[idx + 2] = -9.0 + Math.random() * 10.5;
        }
      } else if (arr[idx + 1] < -0.1) {
        arr[idx] = -2.2 + Math.random() * 4.4;
        arr[idx + 1] = 3.6 + Math.random() * 0.8;
        arr[idx + 2] = 2.75 + Math.random() * 3.45;
      }
    }
    posAttr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        color="#a6cfc0"
        map={streakTexture ?? undefined}
        size={0.28}
        sizeAttenuation
        transparent
        opacity={0.62}
        depthWrite={false}
      />
    </points>
  );
};

export const Room4BScene: React.FC<Room4BSceneProps> = ({
  isInteractionPaused,
  activeHeldItem: controlledHeldItem,
  onActiveHeldItemChange,
  onInspectTarget,
  onTargetChange,
  onHidingChange,
  onPointerLockChange,
  onThoughtSubtitle,
  onCrouchChange,
  onEquippedChange,
  onCompassBearingChange,
  onNoiseAlert,
}) => {
  const gltf = useGLTF('/models/hostel_floor.glb');
  const { camera, scene, gl } = useThree();

  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.42;
  }, [gl]);

  const {
    selectedMC,
    hp,
    maxHp,
    setHp,
    mind,
    maxMind,
    restoreMind,
    applyDamage,
    inventory,
    addInventoryItem,
    removeInventoryItem,
    discoveredClues: _discoveredClues,
    addDiscoveredClue,
    desk4bLooted,
    setDesk4bLooted,
    setDeskMugMoved,
    hasBobbyPin,
    setHasBobbyPin,
    hasWoodenBat,
    setHasWoodenBat,
    hasMagneticCompass,
    setHasMagneticCompass,
    hasSmallBrassKey,
    setHasSmallBrassKey,
    hasNylonRope,
    setHasNylonRope,
    doorUnlocked,
    setDoorUnlocked,
    setDoorSmashed,
  } = useGameProgress();

  // Clone the GLTF scene per mount so materials, shadow flags, and moderate midtone lift remain isolated
  const parts = useMemo(() => {
    const cloned = gltf.scene.clone(true);
    const matCache = new Map<THREE.Material, THREE.Material>();

    const normalizeMaterial = (orig: THREE.Material): THREE.Material => {
      const existing = matCache.get(orig);
      if (existing) return existing;

      const mat = orig.clone();
      if ((mat as THREE.MeshStandardMaterial).isMeshStandardMaterial) {
        const std = mat as THREE.MeshStandardMaterial;
        const name = std.name || '';
        std.envMapIntensity = 0.16;
        // Suppress milky blowout & specular glare while preserving deep verdigris/teak contrast
        if (std.map) {
          if (name.startsWith('mat_peeling_plaster')) {
            std.color.setRGB(1.24, 1.24, 1.24);
            std.roughness = 0.94;
            std.metalness = 0.0;
          } else if (name.startsWith('mat_aged_teak') || name.startsWith('mat_door_4b') || name.startsWith('mat_stall4_teak_scratched')) {
            std.color.setRGB(1.48, 1.48, 1.48);
            std.roughness = 0.84;
            std.metalness = 0.0;
          } else if (name.startsWith('mat_corridor_plaster')) {
            std.color.setRGB(1.2, 1.2, 1.2);
            std.roughness = 0.94;
            std.metalness = 0.0;
          } else if (name.startsWith('mat_corridor_ceiling_tiles')) {
            std.color.setRGB(1.15, 1.15, 1.15);
            std.roughness = 0.92;
            std.metalness = 0.0;
          } else if (name.startsWith('mat_corridor_worn_floor')) {
            std.color.setRGB(1.12, 1.12, 1.12);
            std.roughness = 0.92;
            std.metalness = 0.0;
          } else if (name.startsWith('mat_plaque_')) {
            std.color.setRGB(1.28, 1.28, 1.28);
            std.roughness = 0.72;
            std.metalness = 0.2;
          } else if (name.startsWith('mat_washroom_tile')) {
            std.color.setRGB(1.18, 1.18, 1.18);
            std.roughness = 0.56;
            std.metalness = 0.04;
          } else if (name.startsWith('mat_washroom_mirror')) {
            std.color.setRGB(1.15, 1.18, 1.16);
            std.roughness = 0.12;
            std.metalness = 0.35;
          } else if (name.startsWith('mat_mirror_frame_clue')) {
            std.color.setRGB(1.35, 1.35, 1.35);
            std.roughness = 0.75;
            std.metalness = 0.0;
          } else if (name.startsWith('mat_key_tag_32')) {
            std.color.setRGB(1.25, 1.22, 1.18);
            std.roughness = 0.34;
            std.metalness = 0.72;
          } else if (name.startsWith('mat_stall_scratched')) {
            std.color.setRGB(1.24, 1.24, 1.24);
            std.roughness = 0.78;
            std.metalness = 0.0;
          } else if (name.startsWith('mat_washroom_puddle')) {
            std.transparent = true;
            std.depthWrite = false;
            std.roughness = 0.04;
            std.metalness = 0.25;
            std.envMapIntensity = 0.95;
            std.polygonOffset = true;
            std.polygonOffsetFactor = -1;
          }
        } else if (name.startsWith('mat_concrete_floor') || name.startsWith('mat_ceramic_tile')) {
          std.roughness = Math.max(std.roughness, 0.88);
          std.metalness = 0.0;
        } else if (name.startsWith('mat_mosquito_net')) {
          std.transparent = true;
          std.side = THREE.DoubleSide;
          std.depthWrite = false;
          std.roughness = 0.92;
        } else if (name.startsWith('mat_lamp_glass')) {
          std.transparent = true;
          std.opacity = 0.32;
          std.side = THREE.DoubleSide;
          std.depthWrite = false;
          std.roughness = 0.08;
        } else if (name.startsWith('mat_window_rain_glass')) {
          std.transparent = true;
          std.side = THREE.DoubleSide;
          std.depthWrite = false;
          std.roughness = 0.08;
          std.color.setRGB(1.15, 1.25, 1.35);
        } else if (name.startsWith('mat_mirror_glass')) {
          std.color.set('#506e64');
          std.metalness = 0.45;
          std.roughness = 0.16;
        } else if (name.startsWith('mat_cobweb')) {
          std.transparent = true;
          std.opacity = 0.85;
          std.side = THREE.DoubleSide;
          std.depthWrite = false;
          std.roughness = 0.95;
        } else if (name.startsWith('mat_tube_lit')) {
          std.emissive.set('#8edbb0');
          std.emissiveIntensity = 1.65;
        } else if (name.startsWith('mat_tube_flicker')) {
          std.emissive.set('#84d4a6');
          std.emissiveIntensity = 1.45;
        } else if (name.startsWith('mat_washroom_tube_lit')) {
          std.emissive.set('#88ccbb');
          std.emissiveIntensity = 1.75;
        } else if (name.startsWith('mat_washroom_puddle')) {
          std.transparent = true;
          std.opacity = 0.76;
          std.roughness = 0.05;
          std.metalness = 0.32;
          std.depthWrite = false;
        } else if (name.startsWith('mat_washroom_murky_water')) {
          std.transparent = true;
          std.opacity = 0.84;
          std.roughness = 0.1;
          std.metalness = 0.15;
          std.depthWrite = false;
        } else if (name.startsWith('mat_stairwell_bulkhead')) {
          std.emissive.set('#9ec98a');
          std.emissiveIntensity = 1.35;
        } else if (name.startsWith('mat_wet_courtyard_concrete')) {
          std.roughness = 0.14;
          std.metalness = 0.22;
        } else if (std.metalness > 0.65 && !name.startsWith('mat_aged_brass')) {
          std.metalness = 0.55;
        }
        std.needsUpdate = true;
      }
      matCache.set(orig, mat);
      return mat;
    };

    cloned.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        if (Array.isArray(mesh.material)) {
          mesh.material = mesh.material.map(normalizeMaterial);
        } else if (mesh.material) {
          mesh.material = normalizeMaterial(mesh.material);
        }
        const singleMatName = !Array.isArray(mesh.material) ? mesh.material?.name || '' : '';
        mesh.castShadow =
          mesh.name !== 'room4b_ceiling' &&
          mesh.name !== 'room4b_mosquito_net' &&
          mesh.name !== 'room4b_alley_backdrop' &&
          mesh.name !== 'corridor_ceiling' &&
          mesh.name !== 'corridor_tubes_dead' &&
          mesh.name !== 'corridor_tubes_lit' &&
          mesh.name !== 'corridor_tube_flicker' &&
          mesh.name !== 'dorm_cobwebs' &&
          mesh.name !== 'dorm_rooms_shell' &&
          mesh.name !== 'bathroom_room' &&
          mesh.name !== 'lockers_room' &&
          mesh.name !== 'prayer_room' &&
          mesh.name !== 'stairwell_collider' &&
          !singleMatName.startsWith('mat_window_rain_glass') &&
          !singleMatName.startsWith('mat_lamp_glass') &&
          !singleMatName.startsWith('mat_cobweb');
        mesh.receiveShadow = !singleMatName.startsWith('mat_cobweb');
      }
    });

    let flickerTubeMat: THREE.MeshStandardMaterial | null = null;
    let washroomTubeMat: THREE.MeshStandardMaterial | null = null;
    for (const mat of matCache.values()) {
      if ((mat as THREE.MeshStandardMaterial).isMeshStandardMaterial) {
        if (mat.name.startsWith('mat_tube_flicker')) {
          flickerTubeMat = mat as THREE.MeshStandardMaterial;
        } else if (mat.name.startsWith('mat_washroom_tube_lit')) {
          washroomTubeMat = mat as THREE.MeshStandardMaterial;
        }
      }
    }

    const getPart = (name: string): THREE.Object3D | null => cloned.getObjectByName(name) || null;

    const door = getPart('room4b_door');
    const wDoorL = getPart('wardrobe_door_L');
    const wDoorR = getPart('wardrobe_door_R');
    const balconyDoor = getPart('balcony_door');
    const deskStool = getPart('room4b_desk_stool');
    const relicCompass = getPart('relic_compass');
    const relicCompassNeedle = getPart('relic_compass_needle');

    const deskHairpin = getPart('desk_hairpin');
    const washroomStallDoor2 = getPart('washroom_stall_door_2');
    const washroomStallDoor4 = getPart('washroom_stall_door_4');
    const washroomShirtPocketFlap = getPart('washroom_shirt_pocket_flap');
    if (washroomStallDoor2) {
      washroomStallDoor2.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const m = child as THREE.Mesh;
          m.geometry = m.geometry.clone();
          m.geometry.translate(29.13, 0, 4.04);
          m.geometry.computeBoundingBox();
          m.geometry.computeBoundingSphere();
          m.frustumCulled = false;
        }
      });
    }
    if (washroomStallDoor4) {
      washroomStallDoor4.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const m = child as THREE.Mesh;
          m.geometry = m.geometry.clone();
          m.geometry.translate(29.13, 0, 6.36);
          m.geometry.computeBoundingBox();
          m.geometry.computeBoundingSphere();
          m.frustumCulled = false;
        }
      });
    }
    if (washroomShirtPocketFlap) {
      washroomShirtPocketFlap.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const m = child as THREE.Mesh;
          m.geometry = m.geometry.clone();
          m.geometry.translate(27.14, -0.66, 1.06);
          m.geometry.computeBoundingBox();
          m.geometry.computeBoundingSphere();
          m.frustumCulled = false;
        }
      });
    }
    const stairwellCollider = getPart('stairwell_collider');
    if (stairwellCollider) {
      stairwellCollider.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          child.visible = false;
          child.castShadow = false;
          child.receiveShadow = false;
        }
      });
    }

    if (door) door.position.set(0, 0, 0);
    if (wDoorL) wDoorL.position.set(0, 0, 0);
    if (wDoorR) wDoorR.position.set(0, 0, 0);
    if (balconyDoor) balconyDoor.position.set(0, 0, 0);
    if (deskHairpin) {
      deskHairpin.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const m = child as THREE.Mesh;
          m.geometry = m.geometry.clone();
          // Center the hairpin cleanly inside the metal pen tray open slot (tray center X=1.770)
          m.geometry.translate(0.025, 0.002, 0);
          m.geometry.computeBoundingBox();
          m.geometry.computeBoundingSphere();
        }
      });
    }
    if (deskStool) {
      deskStool.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const m = child as THREE.Mesh;
          m.geometry = m.geometry.clone();
          m.geometry.translate(-STOOL_ORIGIN.x, -STOOL_ORIGIN.y, -STOOL_ORIGIN.z);
          m.geometry.computeBoundingBox();
          m.geometry.computeBoundingSphere();
          m.frustumCulled = false;
        }
      });
    }
    if (relicCompass) {
      relicCompass.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const m = child as THREE.Mesh;
          m.geometry = m.geometry.clone();
          m.geometry.translate(
            -COMPASS_BOX_ORIGIN.x,
            -COMPASS_BOX_ORIGIN.y,
            -COMPASS_BOX_ORIGIN.z
          );
        }
      });
    }
    if (relicCompassNeedle) {
      relicCompassNeedle.position.set(0, 0.0125, 0);
    }

    const heldCompassBody = relicCompass ? relicCompass.clone(true) : null;
    const heldCompassNeedle = relicCompassNeedle ? relicCompassNeedle.clone(true) : null;

    return {
      // Room 4B
      floor: getPart('room4b_floor'),
      walls: getPart('room4b_walls'),
      ceiling: getPart('room4b_ceiling'),
      louvers: getPart('room4b_window_louvers'),
      bed: getPart('hostel_bed'),
      desk: getPart('study_desk'),
      drawer: getPart('desk_drawer'),
      clueNote: getPart('desk_clue_note'),
      deskClutter: getPart('desk_clutter'),
      deskHairpin,
      deskCandle: getPart('desk_candle'),
      deskStool,
      alleyBackdrop: getPart('room4b_alley_backdrop'),
      wallCalendar: getPart('wall_calendar_1998'),
      wallMirror: getPart('room4b_wall_mirror'),
      mosquitoNet: getPart('room4b_mosquito_net'),
      wardrobeBoxes: getPart('wardrobe_boxes'),
      doorSwitch: getPart('room4b_door_switch'),
      wardrobe: getPart('wooden_wardrobe'),
      woodenStick: getPart('wooden_stick'),
      underbedBox: getPart('underbed_box'),
      relicCompass,
      relicCompassNeedle,
      heldCompassBody,
      heldCompassNeedle,
      door,
      wDoorL,
      wDoorR,
      // Central Corridor
      corridorFloor: getPart('corridor_floor'),
      corridorCeiling: getPart('corridor_ceiling'),
      corridorWalls: getPart('corridor_walls'),
      corridorFixtures: getPart('corridor_fixtures'),
      room4bPlaque: getPart('room4b_plaque'),
      corridorTubesDead: getPart('corridor_tubes_dead'),
      corridorTubesLit: getPart('corridor_tubes_lit'),
      corridorTubeFlicker: getPart('corridor_tube_flicker'),
      flickerTubeMat,
      washroomTubeMat,
      // Flanking Dormitory Rooms & Props
      dormRoomsShell: getPart('dorm_rooms_shell'),
      dormPropsCollider: getPart('dorm_props_collider'),
      dormPropsVisual: getPart('dorm_props_visual'),
      dormCobwebs: getPart('dorm_cobwebs'),
      dormDoorsLocked: [
        getPart('dorm_door_4ga'),
        getPart('dorm_door_4nga'),
        getPart('dorm_door_4hsa'),
        getPart('dorm_door_4zha'),
        getPart('dorm_door_4ta'),
      ].filter((x): x is THREE.Object3D => Boolean(x)),
      dormPlaquesOpen: [
        getPart('dorm_plaque_4ka'),
        getPart('dorm_plaque_4gha'),
        getPart('dorm_plaque_4sa'),
        getPart('dorm_plaque_4za'),
        getPart('dorm_plaque_4nya'),
      ].filter((x): x is THREE.Object3D => Boolean(x)),
      // Bathrooms & Mirrors (West)
      bathroomRoom: getPart('bathroom_room'),
      bathroomBasins: getPart('bathroom_basins'),
      bathroomMirrors: getPart('bathroom_mirrors'),
      bathroomStalls: getPart('bathroom_stalls'),
      washroomStallDoor1: getPart('washroom_stall_door_1'),
      washroomStallDoor2,
      washroomStallDoor3: getPart('washroom_stall_door_3'),
      washroomStallDoor4,
      washroomOverheadRope: getPart('washroom_overhead_rope'),
      washroomPropsVisual: getPart('washroom_props_visual'),
      washroomSoakingShirt: getPart('washroom_soaking_shirt'),
      washroomShirtPocketFlap,
      washroomKey32: getPart('washroom_key_32'),
      // Split Two-Way Stairwell (North-West)
      stairwellAlcove: getPart('stairwell_alcove'),
      stairsUp: getPart('stairs_up'),
      stairsDown: getPart('stairs_down'),
      stairwellClutter: getPart('stairwell_clutter'),
      stairwellCollider,
      upstairsBlockedDoor: getPart('upstairs_blocked_door'),
      downstairsSteelCage: getPart('downstairs_steel_cage'),
      // Lockers Room (North-East)
      lockersRoom: getPart('lockers_room'),
      lockersBank: getPart('lockers_bank'),
      locker09: getPart('locker_09'),
      locker32: getPart('locker_32'),
      // Prayer Room (South-East)
      prayerRoom: getPart('prayer_room'),
      prayerAltar: getPart('prayer_altar'),
      prayerMatOfferings: getPart('prayer_mat_offerings'),
      // Balcony (Far East)
      balconyArea: getPart('balcony_area'),
      balconyRailing: getPart('balcony_railing'),
      balconyDoor,
    };
  }, [gltf.scene]);

  // Physics & animation refs
  const playerBodyRef = useRef<RapierRigidBody | null>(null);
  const doorBodyRef = useRef<RapierRigidBody | null>(null);
  const wDoorLBodyRef = useRef<RapierRigidBody | null>(null);
  const wDoorRBodyRef = useRef<RapierRigidBody | null>(null);
  const stall2BodyRef = useRef<RapierRigidBody | null>(null);
  const stall4BodyRef = useRef<RapierRigidBody | null>(null);
  const balconyDoorBodyRef = useRef<RapierRigidBody | null>(null);
  const deskStoolBodyRef = useRef<RapierRigidBody | null>(null);
  const underbedBoxBodyRef = useRef<RapierRigidBody | null>(null);
  const boxLidPivotRef = useRef<THREE.Group | null>(null);
  const relicCompassGroupRef = useRef<THREE.Group | null>(null);
  const drawerGroupRef = useRef<THREE.Group | null>(null);
  const shirtFlapGroupRef = useRef<THREE.Group | null>(null);
  const ripple1Ref = useRef<THREE.Mesh | null>(null);
  const ripple2Ref = useRef<THREE.Mesh | null>(null);
  const heldStickGroupRef = useRef<THREE.Group | null>(null);
  const heldCompassGroupRef = useRef<THREE.Group | null>(null);
  const compassNeedleRef = useRef<THREE.Group | null>(null);

  // Lights & fog refs
  const hemiLightRef = useRef<THREE.HemisphereLight | null>(null);
  const ambientLightRef = useRef<THREE.AmbientLight | null>(null);
  const personalFillRef = useRef<THREE.PointLight | null>(null);
  const candleLightRef = useRef<THREE.PointLight | null>(null);
  const flickerLightRef = useRef<THREE.PointLight | null>(null);
  const washroomLightRef = useRef<THREE.PointLight | null>(null);
  const moonTarget = useMemo(() => new THREE.Object3D(), []);
  const flashlightRef = useRef<THREE.SpotLight | null>(null);
  const flashlightTarget = useMemo(() => new THREE.Object3D(), []);
  const fogRef = useRef<THREE.Fog | null>(null);
  const raycastGroupRef = useRef<THREE.Group | null>(null);

  // Player & prop states
  const [isCrouching, setIsCrouching] = useState(false);
  const [isHiding, setIsHiding] = useState(false);
  const [isSittingOnStool, setIsSittingOnStool] = useState(false);
  const [isDoorOpen, setIsDoorOpen] = useState(false);
  const [stall2Open, setStall2Open] = useState(false);
  const [stall4Open, setStall4Open] = useState(false);
  const [isWashroomShirtSearched, setIsWashroomShirtSearched] = useState<boolean>(() =>
    Boolean(hasSmallBrassKey || inventory.includes('small_brass_key_32'))
  );
  const [isBalconyDoorOpen, setIsBalconyDoorOpen] = useState(false);
  const [isWardrobeOpen, setIsWardrobeOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isBoxOpened, setIsBoxOpened] = useState(false);
  const [isCompassAnimatingPickup, setIsCompassAnimatingPickup] = useState(false);
  const [internalHeldItem, setInternalHeldItem] = useState<HeldItemId>(() =>
    Boolean(hasWoodenBat || inventory.includes('wooden_bat')) ? 'wooden_bat' : null
  );
  const activeHeldItem =
    controlledHeldItem !== undefined ? controlledHeldItem : internalHeldItem;
  const setHeldItem = (next: HeldItemId | ((prev: HeldItemId) => HeldItemId)) => {
    const resolved = typeof next === 'function' ? next(activeHeldItem) : next;
    setInternalHeldItem(resolved);
    onActiveHeldItemChange?.(resolved);
  };
  const [hasStickInInventory, setHasStickInInventory] = useState<boolean>(() =>
    Boolean(hasWoodenBat || inventory.includes('wooden_bat'))
  );
  const isStickRaised = activeHeldItem === 'wooden_bat';
  const isCompassRaised = activeHeldItem === 'magnetic_compass';
  const isStickEquipped = hasStickInInventory && isStickRaised;
  const [isCompassCollected, setIsCompassCollected] = useState<boolean>(() =>
    Boolean(hasMagneticCompass || inventory.includes('magnetic_compass'))
  );
  const [isPointerLocked, setIsPointerLocked] = useState(false);

  // Hairpin is NOT in initial inventory until picked up from desk pen tray
  const [hairpinFoundInDesk, setHairpinFoundInDesk] = useState<boolean>(() =>
    Boolean(hasBobbyPin && inventory.includes('bobby_pin'))
  );

  // Mutable refs for frame loop
  const keysRef = useRef<Record<string, boolean>>({});
  const eyeHeightRef = useRef(STAND_EYE_HEIGHT);
  const doorAngleRef = useRef(0);
  const balconyDoorAngleRef = useRef(0);
  const stall2AngleRef = useRef(0);
  const stall4AngleRef = useRef(-0.58);
  const shirtSearchProgressRef = useRef(isWashroomShirtSearched ? 1 : 0);
  const lastStallDripRef = useRef(0);
  const wDoorLAngleRef = useRef(0);
  const wDoorRAngleRef = useRef(0);
  const drawerSlideRef = useRef(0);
  const boxSlideProgressRef = useRef(0);
  const boxLidProgressRef = useRef(0);
  const compassPickupElapsedRef = useRef(0);
  const compassPickupCommittedRef = useRef(false);
  const compassPickupStartRef = useRef(new THREE.Vector3());
  const compassRaiseProgressRef = useRef(0);
  const stickRaiseProgressRef = useRef(isStickEquipped ? 1 : 0);
  const compassNeedleAngleRef = useRef(0);
  const compassReliefClaimedRef = useRef(
    Boolean(hasMagneticCompass || inventory.includes('magnetic_compass'))
  );
  const hideBlendRef = useRef(0);
  const preHidePosRef = useRef(
    new THREE.Vector3(WARDROBE_EXIT_POS.x, WARDROBE_EXIT_POS.y, WARDROBE_EXIT_POS.z)
  );
  const preSitPosRef = useRef(new THREE.Vector3(0.84, 0.05, 0.0));
  const currentTargetRef = useRef<InteractiveTargetId | null>(null);
  const lastRayTimeRef = useRef(0);
  const lastBearingTimeRef = useRef(0);
  const lastAudioTimeRef = useRef(0);
  const rapierRef = useRef<ReturnType<typeof useRapier> | null>(null);
  const jumpRequestedRef = useRef(false);
  const jumpCooldownRef = useRef(0);
  const wasAirborneRef = useRef(false);
  const minFallVelRef = useRef(0);
  const sprintSpentRef = useRef(0);
  const hpAccumulatorRef = useRef(hp);
  const lastHpCommitRef = useRef(0);
  const swingStateRef = useRef<'idle' | 'windup' | 'strike' | 'hitstop' | 'recover'>('idle');
  const swingElapsedRef = useRef(0);
  const hitstopRemainingRef = useRef(0);
  const swingImpactCheckedRef = useRef(false);
  const swingPoseRef = useRef({ pitch: 0, yaw: 0, roll: 0, x: 0, y: 0, z: 0 });
  const cameraShakeRef = useRef(0);
  const walkBobPhaseRef = useRef(0);
  const clueReliefClaimedRef = useRef(Boolean(desk4bLooted));

  useEffect(() => {
    hpAccumulatorRef.current = hp;
  }, [hp]);

  // Attach spotlight targets to Three scene & start subtle distant rain ambience
  useEffect(() => {
    moonTarget.position.set(0.45, 0.72, 0.15);
    scene.add(flashlightTarget);
    scene.add(moonTarget);
    sound.startDistantRainAmbience();
    sound.startFluorescentHum();
    return () => {
      scene.remove(flashlightTarget);
      scene.remove(moonTarget);
      sound.stopDistantRainAmbience();
      sound.stopFluorescentHum();
    };
  }, [scene, flashlightTarget, moonTarget]);

  // Unlock pointer lock automatically when modals/pause open
  useEffect(() => {
    if (isInteractionPaused && typeof document !== 'undefined' && document.pointerLockElement) {
      document.exitPointerLock?.();
    }
  }, [isInteractionPaused]);

  useEffect(() => {
    onHidingChange(isHiding);
  }, [isHiding, onHidingChange]);

  useEffect(() => {
    onCrouchChange?.(isCrouching);
  }, [isCrouching, onCrouchChange]);

  useEffect(() => {
    onEquippedChange?.(isStickEquipped ? 'wooden_stick' : null);
  }, [isStickEquipped, onEquippedChange]);

  // Reusable math objects
  const raycaster = useMemo(() => {
    const r = new THREE.Raycaster();
    r.far = 2.85;
    return r;
  }, []);
  const ndcCenter = useMemo(() => new THREE.Vector2(0, 0), []);
  const forwardVec = useMemo(() => new THREE.Vector3(), []);
  const rightVec = useMemo(() => new THREE.Vector3(), []);
  const moveVec = useMemo(() => new THREE.Vector3(), []);
  const upAxis = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const tempQuat = useMemo(() => new THREE.Quaternion(), []);
  const tempVec = useMemo(() => new THREE.Vector3(), []);
  const tempDir = useMemo(() => new THREE.Vector3(), []);

  // Build prompt label & icon for a targeted object
  const buildPromptInfo = (targetId: InteractiveTargetId): CrosshairTargetInfo => {
    switch (targetId) {
      case 'room4b_door':
        return {
          id: targetId,
          label: isDoorOpen ? '[E] Close Door' : '[E] Open Door',
          icon: 'door_open',
        };

      case 'desk_drawer':
        return {
          id: targetId,
          label: isDrawerOpen ? '[E] Push Desk Drawer In' : '[E] Pull Desk Drawer Out',
          icon: 'eye',
        };

      case 'desk_hairpin':
        return { id: targetId, label: '[E] Take Hairpin', icon: 'eye' };

      case 'desk_clue_note':
        return {
          id: targetId,
          label: desk4bLooted ? '[E] Inspect Desk' : '[E] Inspect Note',
          icon: 'file_text',
        };

      case 'desk_clutter':
        return { id: targetId, label: '[E] Inspect Study Desk Clutter', icon: 'eye' };

      case 'room4b_desk_stool':
        return {
          id: targetId,
          label: isSittingOnStool
            ? '[E / WASD / SPACE] Stand Up'
            : '[E] Sit on Stool • [F] Slide Stool',
          icon: 'eye',
        };

      case 'wall_calendar_1998':
        return { id: targetId, label: '[E] Inspect Calendar (Aug 1998)', icon: 'file_text' };

      case 'room4b_wall_mirror':
        return { id: targetId, label: '[E] Inspect Wall Mirror', icon: 'eye' };

      case 'wooden_stick':
        return { id: targetId, label: '[E] Pick up Plank', icon: 'hammer' };

      case 'underbed_box':
      case 'box_lid':
      case 'relic_compass': {
        if (!isCrouching) {
          return { id: targetId, label: '[C] Crouch to Reach Under Bed', icon: 'compass' };
        }
        if (!isBoxOpened) {
          return { id: targetId, label: '[E] Pull Out Box', icon: 'eye' };
        }
        if (isCompassAnimatingPickup) {
          return { id: targetId, label: 'Taking Brass Compass...', icon: 'compass' };
        }
        if (!isCompassCollected) {
          if (targetId === 'box_lid') {
            return { id: targetId, label: '[E] Close & Push Box Back', icon: 'eye' };
          }
          return { id: targetId, label: '[E] Take Brass Compass', icon: 'compass' };
        }
        if (isCompassRaised) {
          return {
            id: targetId,
            label: '[E] Close & Push Box Back • [F] Place Compass Back',
            icon: 'compass',
          };
        }
        return { id: targetId, label: '[E] Close & Push Box Back', icon: 'eye' };
      }

      case 'upstairs_blocked_door':
        return { id: targetId, label: '[E] Open Door', icon: 'door_open' };

      case 'downstairs_steel_cage':
        return { id: targetId, label: '[E] Open Door', icon: 'door_open' };

      case 'bathroom_mirrors':
        return { id: targetId, label: '[E] Inspect Cracked Mirror', icon: 'eye' };

      case 'washroom_key_32':
        return { id: targetId, label: '[E] Take Locker Key 32', icon: 'lock' };

      case 'washroom_soaking_shirt':
      case 'washroom_shirt_pocket_flap':
        return {
          id: targetId,
          label: isWashroomShirtSearched
            ? hasSmallBrassKey || inventory.includes('small_brass_key_32')
              ? '[E] Inspect Soaking Shirt'
              : '[E] Take Locker Key 32'
            : '[E] Search Soaking Shirt',
          icon: 'eye',
        };

      case 'washroom_overhead_rope':
        return { id: targetId, label: '[E] Take Rope', icon: 'hammer' };

      case 'washroom_stall_door_1':
        return { id: targetId, label: '[E] Open Stall Door', icon: 'door_open' };

      case 'washroom_stall_door_2':
        return {
          id: targetId,
          label: stall2Open ? '[E] Close Stall Door' : '[E] Open Stall Door',
          icon: 'door_open',
        };

      case 'washroom_stall_door_3':
        return { id: targetId, label: '[E] Open Stall Door', icon: 'door_open' };

      case 'washroom_stall_door_4':
        return {
          id: targetId,
          label: stall4Open ? '[E] Close Stall Door' : '[E] Open Stall Door',
          icon: 'door_open',
        };

      case 'locker_09':
        return { id: targetId, label: '[E] Search Locker 09', icon: 'eye' };

      case 'locker_32':
        return { id: targetId, label: '[E] Inspect Locker 32', icon: 'eye' };

      case 'prayer_altar':
        return { id: targetId, label: '[E] Inspect Prayer Altar', icon: 'eye' };

      case 'balcony_door':
        return {
          id: targetId,
          label: isBalconyDoorOpen ? '[E] Close Door' : '[E] Open Door',
          icon: 'door_open',
        };

      case 'dorm_door_4ga':
      case 'dorm_door_4nga':
      case 'dorm_door_4hsa':
      case 'dorm_door_4zha':
      case 'dorm_door_4ta':
        return {
          id: targetId,
          label: '[E] Open Door',
          icon: 'door_open',
        };

      case 'dorm_plaque_4ka':
      case 'dorm_plaque_4gha':
      case 'dorm_plaque_4sa':
      case 'dorm_plaque_4za':
      case 'dorm_plaque_4nya': {
        const meta = DORM_ROOM_INTERACTIONS[targetId];
        return {
          id: targetId,
          label: `[E] Read Plaque (${meta.burmeseLabel} • ${meta.code})`,
          icon: 'file_text',
        };
      }

      case 'wooden_wardrobe':
      case 'wardrobe_door_L':
      case 'wardrobe_door_R':
      default:
        return {
          id: targetId,
          label: isHiding ? '[E] Exit Wardrobe' : '[E] Hide in Wardrobe',
          icon: 'eye',
        };
    }
  };

  // Left-click initiates weighted 3-phase plank swing (Wind-up -> Strike + Hit-Stop -> Recovery)
  const handleSwingPlank = () => {
    if (isInteractionPaused || isHiding || !isStickEquipped || !isPointerLocked) return;
    if (swingStateRef.current !== 'idle') return;

    swingStateRef.current = 'windup';
    swingElapsedRef.current = 0;
    swingImpactCheckedRef.current = false;
  };

  // Resolves plank strike impact during Phase 2 against room4b_door or world geometry within 2.0m
  const performPlankStrikeImpact = async () => {
    const profile = getCharacterProfile(selectedMC);
    let hitDistance = Infinity;
    let hitId: InteractiveTargetId | null = null;

    if (raycastGroupRef.current) {
      const prevFar = raycaster.far;
      raycaster.far = PLANK_REACH_METERS;
      raycaster.setFromCamera(ndcCenter, camera);
      const hits = raycaster.intersectObjects(raycastGroupRef.current.children, true);
      raycaster.far = prevFar;
      if (hits.length > 0 && hits[0].distance <= PLANK_REACH_METERS) {
        hitDistance = hits[0].distance;
        hitId = resolveInteractiveId(hits[0].object);
      }
    }

    if (hitDistance === Infinity && rapierRef.current && playerBodyRef.current) {
      const { world, rapier } = rapierRef.current;
      camera.getWorldPosition(tempVec);
      camera.getWorldDirection(tempDir);
      const hit = world.castRay(
        new rapier.Ray(
          { x: tempVec.x, y: tempVec.y, z: tempVec.z },
          { x: tempDir.x, y: tempDir.y, z: tempDir.z }
        ),
        PLANK_REACH_METERS,
        true,
        undefined,
        undefined,
        undefined,
        playerBodyRef.current
      );
      if (hit !== null && hit.timeOfImpact <= PLANK_REACH_METERS) {
        hitDistance = hit.timeOfImpact;
      }
    }

    if (hitDistance <= PLANK_REACH_METERS) {
      // Freeze plank rotation for 45ms (hit-stop) and apply sharp camera micro-shake
      swingStateRef.current = 'hitstop';
      hitstopRemainingRef.current = SWING_HITSTOP_DURATION;
      cameraShakeRef.current = 0.036;

      if (hitId === 'room4b_door' && !doorUnlocked) {
        sound.playWoodChop();
        setTimeout(() => sound.playDamage(), 80);
        setTimeout(() => sound.playDramaticSting(), 180);

        await PrologBridge.queryOnce('smash_exit_door.');
        setDoorUnlocked(true);
        setDoorSmashed(true);
        setIsDoorOpen(true);
        applyDamage(12, 'physical', 'door_smash');
        addDiscoveredClue('forced_lock_with_timber');

        onNoiseAlert?.('NOISE ALERT • DOOR SMASH ECHOED DOWN PATHWAY 326');
        onThoughtSubtitle(
          '— ခေါက်ချုန်းကြီး! ကျွန်းပျဉ်တုံးဖြင့် တံခါးသော့ဂျက်ကို ရိုက်ခွဲဖွင့်လိုက်သည်! အသံကြီး အဆောင်စင်္ကြံတစ်လျှောက် ပဲ့တင်ထပ်သွားသည်... —'
        );
        return;
      }

      sound.playWoodChop();
      const swingCost = Math.max(1, Math.round(3 * (profile.physicalDefense ?? 1.0)));
      const nextHp = Math.max(Math.round(maxHp * 0.15), hpAccumulatorRef.current - swingCost);
      sprintSpentRef.current += Math.max(0, hpAccumulatorRef.current - nextHp);
      hpAccumulatorRef.current = nextHp;
      setHp(Math.round(nextHp));
      return;
    }

    // Air swing: light stamina drain and wood whoosh/tap
    const swingCost = Math.max(1, Math.round(2 * (profile.physicalDefense ?? 1.0)));
    const nextHp = Math.max(Math.round(maxHp * 0.15), hpAccumulatorRef.current - swingCost);
    sprintSpentRef.current += Math.max(0, hpAccumulatorRef.current - nextHp);
    hpAccumulatorRef.current = nextHp;
    setHp(Math.round(nextHp));
    sound.playWoodTap();
  };

  const performPlankStrikeImpactRef = useRef(performPlankStrikeImpact);
  useEffect(() => {
    performPlankStrikeImpactRef.current = performPlankStrikeImpact;
  });

  const handleSwingRef = useRef(handleSwingPlank);
  useEffect(() => {
    handleSwingRef.current = handleSwingPlank;
  });

  const standUpFromStool = () => {
    sound.playWoodTap();
    const stoolPos = deskStoolBodyRef.current
      ? deskStoolBodyRef.current.translation()
      : STOOL_ORIGIN;
    const safeStoolY = Math.max(0, stoolPos.y);

    if (deskStoolBodyRef.current) {
      deskStoolBodyRef.current.setTranslation(
        { x: stoolPos.x, y: safeStoolY, z: stoolPos.z },
        true
      );
      deskStoolBodyRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
    }

    if (playerBodyRef.current) {
      // Place player at least 0.50m clear of the stool collider (stool half-X=0.15 + capsule radius=0.24 = 0.39m)
      const preferredWestX = Math.min(preSitPosRef.current.x, stoolPos.x - 0.50);
      const standX =
        preferredWestX >= -1.65
          ? preferredWestX
          : Math.min(1.10, stoolPos.x + 0.50);
      const standZ = Math.max(-2.1, Math.min(2.1, stoolPos.z));
      playerBodyRef.current.setTranslation(
        { x: standX, y: safeStoolY + 0.05, z: standZ },
        true
      );
      playerBodyRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
    }

    setIsSittingOnStool(false);
    onThoughtSubtitle('— သစ်သားခုံပေါ်မှ ပြန်မတ်တပ်ရပ်လိုက်သည်။ —');
  };

  // Handle [E] interaction against PrologBridge & GameProgressContext
  const handleInteract = async () => {
    if (isInteractionPaused) return;

    if (isHiding) {
      sound.playLockerDoorOpen();
      setIsHiding(false);
      setIsWardrobeOpen(false);
      if (playerBodyRef.current) {
        playerBodyRef.current.setTranslation(
          {
            x: preHidePosRef.current.x,
            y: preHidePosRef.current.y,
            z: preHidePosRef.current.z,
          },
          true
        );
        playerBodyRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
      }
      onThoughtSubtitle('— အဝတ်ဗီရိုထဲမှ ဖြည်းညင်းစွာ ပြန်ထွက်လာခဲ့သည်။ —');
      return;
    }

    const targetId = currentTargetRef.current;
    if (!targetId) {
      if (isSittingOnStool) {
        standUpFromStool();
      }
      return;
    }

    // Sitting / Standing on Wooden Desk Stool
    if (targetId === 'room4b_desk_stool') {
      if (isSittingOnStool) {
        standUpFromStool();
        return;
      }
      if (playerBodyRef.current) {
        const p = playerBodyRef.current.translation();
        preSitPosRef.current.set(
          Math.max(-1.6, Math.min(0.95, p.x)),
          0.05,
          Math.max(-2.1, Math.min(2.1, p.z))
        );
      }
      sound.playWoodTap();
      setIsCrouching(false);
      setIsSittingOnStool(true);
      onThoughtSubtitle(
        '— စာကြည့်စားပွဲရှေ့ ကျွန်းသားခုံပေါ်တွင် ထိုင်လိုက်သည်။ [WASD / SPACE / C] ဖြင့် ပြန်ထနိုင်သည်။ —'
      );
      return;
    }

    // 1. Room 4B Single Exit Door (Quiet Lockpick OR Toggle when unlocked)
    if (targetId === 'room4b_door') {
      const lockedInProlog = await PrologBridge.isRoom4BDoorLocked();
      const isActuallyLocked = lockedInProlog && !doorUnlocked;

      if (!isActuallyLocked) {
        sound.playDoorCreak();
        const opening = !isDoorOpen;
        setIsDoorOpen(opening);
        if (opening) {
          await PrologBridge.setLocation('pathway_326_threshold');
        }
        onThoughtSubtitle(
          opening
            ? '— အခန်း ၄B တံခါး ပွင့်သွားပြီ။ အပြင်ဘက် စင်္ကြံလမ်း ၃၂၆ ကို မြင်နေရသည်။ —'
            : '— အခန်း ၄B တံခါးကို ပြန်ပိတ်လိုက်သည်။ —'
        );
        return;
      }

      const hasPinInProlog = await PrologBridge.queryOnce('has_item(bobby_pin).');
      if ((hasPinInProlog || hairpinFoundInDesk) && (hasBobbyPin || inventory.includes('bobby_pin'))) {
        await PrologBridge.unlockRoom4BDoor();
        await PrologBridge.setLocation('pathway_326_threshold');
        setDoorUnlocked(true);
        sound.playKeyUnlock();
        setTimeout(() => sound.playDoorCreak(), 160);
        setIsDoorOpen(true);
        onThoughtSubtitle(
          '— စားပွဲအံဆွဲထဲမှ သံမဏိဆံညှပ်ဖြင့် သော့တံကို အသံမထွက်ဘဲ ညင်သာစွာ ဖောက်ဖွင့်လိုက်သည်။ —'
        );
      } else {
        sound.playLockStuckRattle();
        setTimeout(() => sound.playLockJiggle(), 110);
        onThoughtSubtitle(
          isStickEquipped
            ? '— သော့ခတ်ထားသည်။ ဆံညှပ်ရှာ၍ တိတ်ဆိတ်စွာဖွင့်နိုင်သလို၊ ပျဉ်တုံးဖြင့် [Left Click] ရိုက်ခွဲဖွင့်နိုင်သည်။ —'
            : '— သော့တံကို အခြားဘက်မှ ခတ်ထားသည်။ ဖွင့်ရန် စားပွဲတွင် ဆံညှပ်ရှာရမည် သို့မဟုတ် ခိုင်မာသော ပျဉ်တုံးတစ်ခု လိုမည်။ —'
        );
      }
      return;
    }

    // 2. Wardrobe Hiding
    if (targetId === 'wooden_wardrobe' || targetId === 'wardrobe_door_L' || targetId === 'wardrobe_door_R') {
      if (playerBodyRef.current) {
        const pos = playerBodyRef.current.translation();
        preHidePosRef.current.set(
          Math.max(-1.6, Math.min(-0.6, pos.x)),
          0.05,
          Math.max(-1.45, Math.min(-1.0, pos.z))
        );
      }
      sound.playLockerDoorOpen();
      setIsCrouching(false);
      setIsWardrobeOpen(true);
      setIsHiding(true);
      onThoughtSubtitle('— ကျွန်းသစ်အဝတ်ဗီရိုထဲ ဝင်ပုန်းလိုက်သည်။ တံခါးကြားမှ အခန်းတွင်းကို စောင့်ကြည့်နေမိသည်။ —');
      return;
    }

    // 3. Study Desk Empty Drawer (Push in / Pull out toggle)
    if (targetId === 'desk_drawer') {
      const opening = !isDrawerOpen;
      setIsDrawerOpen(opening);
      if (opening) {
        sound.playDoorPush();
        onThoughtSubtitle('— စာကြည့်စားပွဲ အံဆွဲကို ဆွဲဖွင့်ကြည့်လိုက်သည်။ အထဲတွင် ဗလာဖြစ်နေသည်။ —');
      } else {
        sound.playWoodTap();
        onThoughtSubtitle('— စာကြည့်စားပွဲ အံဆွဲကို ပြန်တွန်းပိတ်လိုက်သည်။ —');
      }
      return;
    }

    // 3b. Visible Hairpin inside Metal Pen Tray on Study Desk
    if (targetId === 'desk_hairpin') {
      if (!hairpinFoundInDesk) {
        sound.playKeyClick();
        setTimeout(() => sound.playItemLooted(), 140);
        await PrologBridge.queryOnce('pickup_bobby_pin.');
        setHairpinFoundInDesk(true);
        setHasBobbyPin(true);
        setDeskMugMoved(true);
        addInventoryItem('bobby_pin');
        addDiscoveredClue('hairpin_revealed');
        onThoughtSubtitle(
          '— စားပွဲပေါ်ရှိ သံမဏိခဲတံခွက်ထဲမှ ကွေးနေသော သံမဏိဆံညှပ်တစ်ခုကို ကောက်ယူလိုက်သည်။ (ပစ္စည်းအိတ်ထဲ ထည့်လိုက်သည်) —'
        );
      }
      return;
    }

    // 4. Desk Clue Note
    if (targetId === 'desk_clue_note') {
      const alreadyLooted = desk4bLooted || inventory.includes('letter_ko_zaw');
      if (!alreadyLooted) {
        sound.playPaperRustle();
        setTimeout(() => sound.playItemLooted(), 140);
        await PrologBridge.takeDeskLetter();
        setDeskMugMoved(true);
        setDesk4bLooted(true);
        addInventoryItem('letter_ko_zaw');
        addDiscoveredClue('clue_may_letter');

        if (!clueReliefClaimedRef.current) {
          clueReliefClaimedRef.current = true;
          const profile = getCharacterProfile(selectedMC);
          const relief = calculateReliefSurge(12, profile.resolveMultiplier ?? 1.0);
          restoreMind(relief);
        }
        onThoughtSubtitle(MONOLOGUE_LINES.DESK_LETTER_LOOTED);
      } else {
        sound.playPaperRustle();
        onThoughtSubtitle(MONOLOGUE_LINES.DESK_SURFACE_EMPTY);
      }
      return;
    }

    if (targetId === 'desk_clutter') {
      sound.playWoodTap();
      onThoughtSubtitle(
        '— အပြာရောင်ပန်းပွင့် ကြွေခွက်၊ တာဝန်ကျစာရင်းစာရွက်၊ မြန်မာ့သမိုင်းစာအုပ်များနှင့် ဖယောင်းတိုင်မီး... ၁၉၉၈ ခုနှစ်ကတည်းက မတို့မထိဘဲ ထားခဲ့သလိုပင်။ —'
      );
      return;
    }

    if (targetId === 'wall_calendar_1998') {
      sound.playPaperRustle();
      await PrologBridge.queryOnce('inspect_wall_calendar.');
      addDiscoveredClue('curfew_calendar_1998');
      onThoughtSubtitle(
        "— ၁၉၉၈ ခုနှစ် ဩဂုတ်လ ၁၂ ရက်နှင့် ၁၄ ရက်တို့ကို မင်နီဖြင့် ဝိုင်းထားသည်... 'ည ၁၁:၃၀ ပြီးနောက် အဆောင်ထွက်ပေါက်အားလုံးကို သံကြိုးခတ်မည်။ ခွင့်ပြုချက်မရှိဘဲ မည်သူမျှ အပြင်မထွက်ရ။' —"
      );
      return;
    }

    if (targetId === 'room4b_wall_mirror') {
      sound.playHollowChime();
      onThoughtSubtitle(
        '— မှန်ဝိုင်းဟောင်း၏ အစွန်းများတွင် အက်ကြောင်းများနှင့် ရေငွေ့များ စွဲနေသည်... ဖယောင်းတိုင်မီးရောင်အောက်တွင် မိမိအရိပ်ပင် စိမ်းသက်နေသလို ခံစားရသည်။ —'
      );
      return;
    }

    if (targetId === 'wooden_stick' && !hasStickInInventory) {
      sound.playWoodTap();
      setTimeout(() => sound.playItemPickup(), 90);
      await PrologBridge.queryOnce('pickup_wooden_stick.');
      setHasWoodenBat(true);
      addInventoryItem('wooden_bat');
      setHasStickInInventory(true);
      setHeldItem('wooden_bat');
      onThoughtSubtitle(
        '— ၁.၁ မီတာရှည်သော လေးလံသည့် ကျွန်းပျဉ်တုံးကို ကောက်ကိုင်လိုက်သည်။ [Left Click] ဖြင့် ရိုက်ခွဲနိုင်ပြီး [P] ဖြင့် သိမ်းဆည်းနိုင်သည်။ —'
      );
      return;
    }

    if (targetId === 'underbed_box' || targetId === 'box_lid' || targetId === 'relic_compass') {
      if (!isCrouching) {
        onThoughtSubtitle('— ကုတင်အောက်ရှိ သစ်သားသေတ္တာကို ထိတွေ့ရန် [C] ခလုတ်နှိပ်၍ ဝပ်ချရမည်။ —');
        return;
      }
      if (!isBoxOpened) {
        // Step 1: Slide box outward (+0.45m) over 0.5s with wood-scrape SFX & hinge lid open 105°
        setIsBoxOpened(true);
        sound.playWoodScrape();
        onThoughtSubtitle(
          isCompassCollected
            ? '— ကုတင်အောက်မှ သစ်သားသေတ္တာကို ပြန်ဆွဲထုတ်ပြီး အဖုံးကို ဖွင့်လိုက်သည်။ —'
            : '— ကုတင်အောက်မှ သစ်သားသေတ္တာကို ဆွဲထုတ်ပြီး အဖုံးကို ဖွင့်လိုက်ရာ အထဲတွင် ရှေးဟောင်းကြေးဝါ သံလိုက်အိမ်မြှောင်ကို တွေ့ရသည်။ —'
        );
        return;
      }
      if (!isCompassCollected && targetId !== 'box_lid') {
        if (!isCompassAnimatingPickup) {
          // Step 2: Lift & rotate relic_compass toward camera for 0.4s before committing pickup
          compassPickupElapsedRef.current = 0;
          compassPickupCommittedRef.current = false;
          compassPickupStartRef.current.set(
            COMPASS_BOX_ORIGIN.x + boxSlideProgressRef.current * BOX_SLIDE_DISTANCE,
            COMPASS_BOX_ORIGIN.y,
            COMPASS_BOX_ORIGIN.z
          );
          sound.playChime(true);
          setIsCompassAnimatingPickup(true);
        }
        return;
      }
      if (!isCompassAnimatingPickup) {
        // Close lid & slide box back under bed
        setIsBoxOpened(false);
        sound.playWoodScrape();
        onThoughtSubtitle('— သစ်သားသေတ္တာ အဖုံးကို ပိတ်ပြီး ကုတင်အောက်သို့ ပြန်တွန်းထည့်လိုက်သည်။ —');
      }
      return;
    }

    // 5. Rebuilt Hostel Floorplan Landmarks wired to PrologBridge.ts
    if (targetId === 'upstairs_blocked_door') {
      sound.playLockStuckRattle();
      setTimeout(() => sound.playWoodTap(), 100);
      await PrologBridge.queryOnce('inspect_upstairs_blocked_door.');
      addDiscoveredClue('upstairs_floor_barricaded');
      onThoughtSubtitle(
        '— အပေါ်ထပ်သို့ တက်သည့်တံခါးကို သစ်သားပြားများဖြင့် ရိုက်ပိတ်ထားပြီး သံချေးတက်နေသော သော့ခလောက်ကြီးဖြင့် ခတ်ထားသည်။ အပေါ်ထပ်သို့ ဝင်၍မရတော့ပါ။ —'
      );
      return;
    }

    if (targetId === 'downstairs_steel_cage') {
      sound.playGateRattle();
      setTimeout(() => sound.playLockJiggle(), 120);
      await PrologBridge.queryOnce('inspect_downstairs_steel_cage.');
      await PrologBridge.setLocation('stairwell_gate');
      addDiscoveredClue('downstairs_cage_courtyard');
      onThoughtSubtitle(
        '— အောက်ထပ်သို့ ဆင်းသည့်လှေကားခြေရင်းကို လေးလံသော သံတိုင်လှောင်အိမ်ဖြင့် သော့ခတ်ပိတ်ထားသည်။ သံတိုင်ကြားမှ အပြင်ဘက် မှောင်မည်းနေသော မိုးရေထဲက ခြံဝင်းကို မြင်နေရသည်။ —'
      );
      return;
    }

    if (targetId === 'bathroom_mirrors') {
      sound.playHollowChime();
      await PrologBridge.queryOnce('inspect_bathroom_mirrors.');
      await PrologBridge.setLocation('washroom_mirror');
      addDiscoveredClue('washroom_mirror_anomaly');
      addDiscoveredClue('mirror_locker_scrawl');
      onThoughtSubtitle(
        "— ဘယ်ဘက်မှန်သားတွင် ပင့်ကူမျှင်သဖွယ် အက်ကွဲနေသည့် မှန်ပြင်ကြီး... အောက်ခြေသစ်သားဘောင်တွင် 'Locker 14 - 1998' နှင့် 'သုံးစွဲပစ္စည်းကာပံ - ၄' ဟု ခြစ်ထွင်းထားသည်။ —"
      );
      return;
    }

    if (targetId === 'washroom_soaking_shirt' || targetId === 'washroom_shirt_pocket_flap') {
      if (!isWashroomShirtSearched) {
        setIsWashroomShirtSearched(true);
        sound.playPaperRustle();
        setTimeout(() => sound.playWaterDrop(), 110);
        onThoughtSubtitle(
          "— ရေစိမ်ထားသော အကွက်စိပ်ရှပ်အင်္ကျီကို ဖယ်ရှားရှာဖွေကြည့်လိုက်ရာ အိတ်ကပ်အတွင်းမှ ကြေးဝါတံဆိပ် '32' ပါ သော့တစ်ချောင်း ထွက်ပေါ်လာသည်။ —"
        );
        return;
      }
      if (!hasSmallBrassKey && !inventory.includes('small_brass_key_32')) {
        const taken = await PrologBridge.queryOnce('pickup_brass_key_32.');
        setHasSmallBrassKey(true);
        addInventoryItem('small_brass_key_32');
        sound.playKeyUnlock();
        setTimeout(() => sound.playItemPickup(), 110);
        if (taken) {
          onThoughtSubtitle(
            "— ရေစိမ်ထားသော အကွက်စိပ်ရှပ်အင်္ကျီ အိတ်ကပ်ထဲမှ '32' ဟု အမှတ်အသားပါသည့် ကြေးဝါလော့ကာသော့ကို ရရှိခဲ့သည်။ —"
          );
        }
        return;
      }
      sound.playPaperRustle();
      onThoughtSubtitle('— ရေစိမ်ထားသော ရှပ်အင်္ကျီဟောင်း... အိတ်ကပ်အတွင်း ဗလာသာ ကျန်တော့သည်။ —');
      return;
    }

    if (targetId === 'washroom_key_32') {
      if (!isWashroomShirtSearched) {
        setIsWashroomShirtSearched(true);
        sound.playPaperRustle();
        setTimeout(() => sound.playWaterDrop(), 110);
        onThoughtSubtitle(
          "— ရေစိမ်ထားသော အကွက်စိပ်ရှပ်အင်္ကျီကို ဖယ်ရှားရှာဖွေကြည့်လိုက်ရာ အိတ်ကပ်အတွင်းမှ ကြေးဝါတံဆိပ် '32' ပါ သော့တစ်ချောင်း ထွက်ပေါ်လာသည်။ —"
        );
        return;
      }
      const taken = await PrologBridge.queryOnce('pickup_brass_key_32.');
      setHasSmallBrassKey(true);
      addInventoryItem('small_brass_key_32');
      sound.playKeyUnlock();
      setTimeout(() => sound.playItemPickup(), 110);
      if (taken) {
        onThoughtSubtitle(
          "— ရေစိမ်ထားသော အကွက်စိပ်ရှပ်အင်္ကျီ အိတ်ကပ်ထဲမှ '32' ဟု အမှတ်အသားပါသည့် ကြေးဝါလော့ကာသော့ကို ရရှိခဲ့သည်။ —"
        );
      }
      return;
    }

    if (targetId === 'washroom_overhead_rope') {
      const taken = await PrologBridge.queryOnce('take_washroom_rope.');
      setHasNylonRope(true);
      addInventoryItem('coiled_nylon_rope');
      sound.playPaperRustle();
      setTimeout(() => sound.playItemPickup(), 95);
      if (taken) {
        onThoughtSubtitle(
          '— မျက်နှာကြက် ရေပိုက်ဟောင်းပေါ်မှ ခိုင်ခံ့သည့် ကြိုးခွေကို ဖြုတ်ယူသိမ်းဆည်းလိုက်သည်။ —'
        );
      }
      return;
    }

    if (targetId === 'washroom_stall_door_1') {
      sound.playLockStuckRattle();
      setTimeout(() => sound.playWoodTap(), 95);
      onThoughtSubtitle(
        '— ပထမဆုံး အိမ်သာခန်းတံခါးမှာ အတွင်းဘက်မှ သံမင်းတုပ်ချ၍ ကျပ်နေအောင် ပိတ်ထားသည်။ တွန်းဖွင့်၍မရပါ။ —'
      );
      return;
    }

    if (targetId === 'washroom_stall_door_2') {
      sound.playDoorCreak();
      const next = !stall2Open;
      setStall2Open(next);
      onThoughtSubtitle(
        next
          ? '— ဒုတိယ အိမ်သာခန်းတံခါး ပွင့်သွားသည်... အထဲတွင် စွန်းထင်းနေသည့် ကြွေအိမ်သာဟောင်းသာ ရှိသည်။ —'
          : '— ဒုတိယ အိမ်သာခန်းတံခါးကို ပြန်ပိတ်လိုက်သည်။ —'
      );
      return;
    }

    if (targetId === 'washroom_stall_door_3') {
      sound.playWoodScrape();
      setTimeout(() => sound.playDoorCreak(), 90);
      onThoughtSubtitle(
        '— တတိယ အိမ်သာခန်းတံခါးမှာ အပေါ်ပတ္တာ ကျိုးပဲ့သွားပြီး စောင်းငဲ့ညပ်နေသဖြင့် အနည်းငယ်ဟနေသည်။ —'
      );
      return;
    }

    if (targetId === 'washroom_stall_door_4') {
      sound.playDoorCreak();
      setTimeout(() => sound.playWaterDrop(), 160);
      const next = !stall4Open;
      setStall4Open(next);
      await PrologBridge.queryOnce('inspect_washroom_stall.');
      addDiscoveredClue('washroom_stall_echo');
      onThoughtSubtitle(
        next
          ? '— ကုတ်ခြစ်ရာများ ပြည့်နေသည့် တံခါးကို တွန်းဖွင့်လိုက်သည်... ကွဲအက်နေသော အိမ်သာမှ ရေများလျှံကျနေပြီး ကြမ်းပြင်ပေါ်၌ မှန်ဝိုင်းကွဲနှင့် ဆံစည်းကြိုးအနီတစ်ခု ကျနေသည်။ —'
          : '— ကုတ်ခြစ်ရာပါ အိမ်သာခန်းတံခါးကို တစ်ဝက်ပြန်စေ့ထားလိုက်သည်။ —'
      );
      return;
    }

    if (targetId === 'locker_09') {
      const taken = await PrologBridge.queryOnce('take_locker_09_supplies.');
      await PrologBridge.setLocation('locker_09');
      if (taken) {
        sound.playLockerCreak();
        setTimeout(() => sound.playItemPickup(), 150);
        addInventoryItem('black_beeswax_candle');
        addInventoryItem('matchbox_three_stars');
        onThoughtSubtitle(
          '— လော့ကာ ၀၉ ထဲမှ အနက်ရောင် ပျားဖယောင်းတိုင်တစ်တိုင်နှင့် ကြယ် ၃ လုံး မီးခြစ်ဆံဗူးကို ရရှိခဲ့သည်။ —'
        );
      } else {
        sound.playPaperRustle();
        onThoughtSubtitle(MONOLOGUE_LINES.LOCKER_09_EMPTIED);
      }
      return;
    }

    if (targetId === 'locker_32') {
      const unlocked = await PrologBridge.queryOnce('inspect_locker_32.');
      await PrologBridge.setLocation('locker_32');
      if (unlocked || hasSmallBrassKey || inventory.includes('small_brass_key_32')) {
        sound.playKeyUnlock();
        addDiscoveredClue('cipher_note_32');
        addDiscoveredClue('sandar_kozaw_letters');
        onThoughtSubtitle(
          "Sandar ၏ လော့ကာ ၃၂ ပွင့်သွားပြီ — စလစ်စက္ကူပေါ်တွင် '8 1 4 0 9 2 (အဆောင်မှူးသည် ဂဏန်းအစဉ်ကို ပြောင်းပြန်လှန် မှတ်သားထားသည်)' ဟု ရေးထားသည်။"
        );
      } else {
        sound.playLockJiggle();
        onThoughtSubtitle(MONOLOGUE_LINES.LOCKER_32_LOCKED);
      }
      return;
    }

    if (targetId === 'balcony_door') {
      sound.playDoorCreak();
      const opening = !isBalconyDoorOpen;
      setIsBalconyDoorOpen(opening);
      await PrologBridge.queryOnce('open_balcony_door.');
      await PrologBridge.setLocation(opening ? 'balcony_326' : 'east_fork');
      onThoughtSubtitle(
        opening
          ? '— ဝရံတာတံခါး ပွင့်သွားပြီ။ အေးစက်သော လရောင်နှင့် မုတ်သုံမိုးစက်များကို အပြင်ဘက်မှ ခံစားနေရသည်။ —'
          : '— ဝရံတာတံခါးကို ပြန်ပိတ်လိုက်သည်။ —'
      );
      return;
    }

    if (targetId === 'prayer_altar') {
      const ready = await PrologBridge.queryOnce('can_perform_altar_rite.');
      await PrologBridge.setLocation('prayer_altar');
      if (ready) {
        sound.playBellChimeReverb();
        setTimeout(() => sound.playGhostWhisper(), 260);
        onThoughtSubtitle(
          '— ကြေးခေါင်းလောင်းသံ စင်္ကြံတစ်လျှောက် ပဲ့တင်ထပ်သွားသည်... အစောင့်နတ်၏ အေးစက်သော အငွေ့အသက် နိုးထလာပြီ။ —'
        );
      } else {
        sound.playHollowChime();
        setTimeout(() => sound.playGhostWhisper(), 220);
        onThoughtSubtitle(
          '— ရှေးဟောင်း မြန်မာ့အစောင့်နတ်စင်... အနက်ရောင် ပျားဖယောင်းတိုင် ၃ တိုင်၊ မီးခြစ်ဆံနှင့် ကြေးခေါင်းလောင်းငယ်တို့ လိုအပ်သည်။ —'
        );
      }
      return;
    }

    const dormMeta = DORM_ROOM_INTERACTIONS[targetId];
    if (dormMeta) {
      if (dormMeta.locked) {
        sound.playLockStuckRattle();
        setTimeout(() => sound.playWoodTap(), 90);
      } else {
        sound.playPaperRustle();
      }
      onThoughtSubtitle(dormMeta.thought);
    }
  };

  const handleInteractRef = useRef(handleInteract);
  useEffect(() => {
    handleInteractRef.current = handleInteract;
  });

  // Handle [I] inspect targeted world object or currently held item in hand via centered InspectionModal
  const handleInspect = async () => {
    if (isInteractionPaused || isHiding) return;
    const targetId = currentTargetRef.current;

    if (targetId) {
      if (targetId === 'wall_calendar_1998') {
        await PrologBridge.queryOnce('inspect_wall_calendar.');
        addDiscoveredClue('curfew_calendar_1998');
      } else if (targetId === 'upstairs_blocked_door') {
        await PrologBridge.queryOnce('inspect_upstairs_blocked_door.');
        addDiscoveredClue('upstairs_floor_barricaded');
      } else if (targetId === 'downstairs_steel_cage') {
        await PrologBridge.queryOnce('inspect_downstairs_steel_cage.');
        addDiscoveredClue('downstairs_cage_courtyard');
      } else if (targetId === 'bathroom_mirrors') {
        await PrologBridge.queryOnce('inspect_bathroom_mirrors.');
        addDiscoveredClue('washroom_mirror_anomaly');
        addDiscoveredClue('mirror_locker_scrawl');
      } else if (targetId === 'washroom_overhead_rope' || targetId === 'washroom_stall_door_4') {
        await PrologBridge.queryOnce('inspect_washroom_stall.');
        addDiscoveredClue('washroom_stall_echo');
      }

      if (onInspectTarget) {
        sound.playPaperRustle();
        const inspectMap: Partial<Record<InteractiveTargetId, string>> = {
          desk_clue_note: 'letter_ko_zaw',
          desk_clutter: 'duty_roster_1998',
          desk_hairpin: 'bobby_pin',
          wooden_stick: 'wooden_bat',
          relic_compass: 'magnetic_compass',
          washroom_key_32: 'small_brass_key_32',
          washroom_overhead_rope: 'coiled_nylon_rope',
          washroom_shirt_pocket_flap: 'washroom_soaking_shirt',
          wardrobe_door_L: 'wooden_wardrobe',
          wardrobe_door_R: 'wooden_wardrobe',
        };
        onInspectTarget(inspectMap[targetId] || targetId);
        return;
      }
    }

    if (!targetId && activeHeldItem && onInspectTarget) {
      sound.playPaperRustle();
      onInspectTarget(activeHeldItem);
      return;
    }

    if (activeHeldItem) {
      sound.playPaperRustle();
      const heldDef = ITEMS[activeHeldItem];
      if (heldDef) {
        onThoughtSubtitle(`— ${heldDef.name} — ${heldDef.description} —`);
        return;
      }
    }

    sound.playPaperRustle();
    onThoughtSubtitle('— စစ်ဆေးရန် အနီးရှိ ပစ္စည်း သို့မဟုတ် လက်ထဲရှိ ပစ္စည်းတစ်ခုခုကို ကြည့်ရှုပါ။ —');
  };

  const handleInspectRef = useRef(handleInspect);
  useEffect(() => {
    handleInspectRef.current = handleInspect;
  });

  // Clear held movement keys whenever an overlay pauses 3D input
  useEffect(() => {
    if (isInteractionPaused) {
      keysRef.current = {};
    }
  }, [isInteractionPaused]);

  // Keyboard & mouse listeners (WASD, Shift, C crouch, E interact, I inspect, P put back, Left-Click swing)
  useEffect(() => {
    const canStandSafely = (): boolean => {
      if (!playerBodyRef.current) return true;
      const p = playerBodyRef.current.translation();
      const underBed = p.x >= -2.08 && p.x <= -0.92 && p.z >= 0.12 && p.z <= 2.28;
      return !underBed;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (isInteractionPaused) return;
      const code = e.code;

      if (isSittingOnStool) {
        if (
          code === 'Space' ||
          code === 'KeyC' ||
          code === 'KeyW' ||
          code === 'KeyA' ||
          code === 'KeyS' ||
          code === 'KeyD' ||
          code === 'ArrowUp' ||
          code === 'ArrowDown' ||
          code === 'ArrowLeft' ||
          code === 'ArrowRight'
        ) {
          e.preventDefault();
          if (!e.repeat) {
            standUpFromStool();
          }
          return;
        }
      }

      keysRef.current[code] = true;

      if (code === 'KeyC' && !e.repeat && !isHiding) {
        setIsCrouching((prev) => {
          if (prev && !canStandSafely()) {
            onThoughtSubtitle('— ကုတင်အောက်တွင် ရှိနေသေးသဖြင့် မတ်တပ်ရပ်၍ မရသေးပါ။ —');
            return true;
          }
          return !prev;
        });
      }

      if (code === 'KeyE' && !e.repeat) {
        void handleInteractRef.current();
      }

      if (code === 'KeyI' && !e.repeat && !isHiding) {
        void handleInspectRef.current();
      }

      if (code === 'KeyF' && !e.repeat && !isHiding) {
        const target = currentTargetRef.current;
        if (target === 'room4b_desk_stool' && !isSittingOnStool && deskStoolBodyRef.current) {
          const p = playerBodyRef.current?.translation();
          const s = deskStoolBodyRef.current.translation();
          let dx = p ? s.x - p.x : -1;
          let dz = p ? s.z - p.z : 0.4;
          // If player is standing further East or directly toward desk, slide stool aside (-X / -Z) away from desk drawer
          if (dx > 0.25) {
            dx = -0.65;
            dz = s.z >= 0 ? 0.75 : -0.75;
          }
          const mag = Math.hypot(dx, dz) || 1;
          deskStoolBodyRef.current.wakeUp?.();
          deskStoolBodyRef.current.setLinvel({ x: (dx / mag) * 2.6, y: 0, z: (dz / mag) * 2.6 }, true);
          sound.playWoodScrape();
          onThoughtSubtitle('— သစ်သားခုံပုလေးကို စားပွဲရှေ့မှ ဘေးသို့ တွန်းဖယ်လိုက်သည်။ —');
          return;
        }
        if (
          isBoxOpened &&
          isCompassCollected &&
          isCompassRaised &&
          !isCompassAnimatingPickup &&
          (target === 'underbed_box' || target === 'box_lid')
        ) {
          void (async () => {
            sound.playWoodTap();
            setHeldItem(null);
            setIsCompassCollected(false);
            setHasMagneticCompass(false);
            removeInventoryItem('magnetic_compass');
            await PrologBridge.queryOnce('place_relic_compass_back.');
            onThoughtSubtitle(
              '— ရှေးဟောင်းကြေးဝါ သံလိုက်အိမ်မြှောင်ကို သစ်သားသေတ္တာထဲသို့ ပြန်ထည့်ထားလိုက်သည်။ —'
            );
          })();
        }
      }

      if (code === 'KeyP' && !e.repeat && !isHiding) {
        if (activeHeldItem !== null) {
          sound.playWoodTap();
          setHeldItem(null);
          onThoughtSubtitle('— လက်ထဲရှိ ပစ္စည်းကို ပစ္စည်းအိတ်ထဲသို့ ပြန်သိမ်းလိုက်သည်။ —');
        }
      }

      if (code === 'KeyQ' && !e.repeat && !isHiding) {
        if (isCompassCollected || hasMagneticCompass || inventory.includes('magnetic_compass')) {
          sound.playKeyClick();
          setHeldItem((prev) => (prev === 'magnetic_compass' ? null : 'magnetic_compass'));
        }
      }

      if (code === 'Space') {
        e.preventDefault();
        if (!e.repeat && !isHiding) {
          jumpRequestedRef.current = true;
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button === 0) {
        void handleSwingRef.current();
      }
    };

    const onBlur = () => {
      keysRef.current = {};
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('blur', onBlur);
    };
  }, [
    isInteractionPaused,
    isHiding,
    isSittingOnStool,
    isBoxOpened,
    isCompassCollected,
    activeHeldItem,
    isCompassAnimatingPickup,
    hasMagneticCompass,
    inventory,
    onThoughtSubtitle,
  ]);

  // Refresh prompt label if underlying state changes while looking at target
  useEffect(() => {
    if (currentTargetRef.current) {
      onTargetChange(buildPromptInfo(currentTargetRef.current));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    doorUnlocked,
    isDoorOpen,
    isBalconyDoorOpen,
    isDrawerOpen,
    isHiding,
    isSittingOnStool,
    desk4bLooted,
    hairpinFoundInDesk,
    hasBobbyPin,
    hasStickInInventory,
    isStickRaised,
    isBoxOpened,
    isCompassAnimatingPickup,
    isCompassCollected,
    isCompassRaised,
    isCrouching,
    stall2Open,
    stall4Open,
    isWashroomShirtSearched,
    hasSmallBrassKey,
    hasNylonRope,
    inventory,
  ]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const elapsed = state.clock.elapsedTime;
    const mpRatio = Math.max(0, Math.min(1, mind / (maxMind || 100)));

    // 1. Animate Room 4B Exit Door around its left hinge
    const targetDoorAngle = isDoorOpen ? -Math.PI / 2 : 0;
    doorAngleRef.current = THREE.MathUtils.lerp(
      doorAngleRef.current,
      targetDoorAngle,
      1 - Math.exp(-9 * delta)
    );
    if (doorBodyRef.current) {
      tempQuat.setFromAxisAngle(upAxis, doorAngleRef.current);
      doorBodyRef.current.setNextKinematicRotation(tempQuat);
    }

    // 2. Animate East Balcony Door
    const targetBalconyAngle = isBalconyDoorOpen ? Math.PI * 0.55 : 0;
    balconyDoorAngleRef.current = THREE.MathUtils.lerp(
      balconyDoorAngleRef.current,
      targetBalconyAngle,
      1 - Math.exp(-8 * delta)
    );
    if (balconyDoorBodyRef.current) {
      tempQuat.setFromAxisAngle(upAxis, balconyDoorAngleRef.current);
      balconyDoorBodyRef.current.setNextKinematicRotation(tempQuat);
    }

    // 2b. Animate Interactive Washroom Stalls (Stall 2 & Stall 4) + Searchable Plaid Shirt Pocket + Overflow Water Ripples
    stall2AngleRef.current = THREE.MathUtils.lerp(
      stall2AngleRef.current,
      stall2Open ? -Math.PI * 0.46 : 0,
      1 - Math.exp(-9 * delta)
    );
    if (stall2BodyRef.current) {
      tempQuat.setFromAxisAngle(upAxis, stall2AngleRef.current);
      stall2BodyRef.current.setNextKinematicRotation(tempQuat);
    }

    stall4AngleRef.current = THREE.MathUtils.lerp(
      stall4AngleRef.current,
      stall4Open ? -Math.PI * 0.48 : -0.58,
      1 - Math.exp(-9 * delta)
    );
    if (stall4BodyRef.current) {
      tempQuat.setFromAxisAngle(upAxis, stall4AngleRef.current);
      stall4BodyRef.current.setNextKinematicRotation(tempQuat);
    }

    shirtSearchProgressRef.current = THREE.MathUtils.lerp(
      shirtSearchProgressRef.current,
      isWashroomShirtSearched ? 1 : 0,
      1 - Math.exp(-10 * delta)
    );
    if (shirtFlapGroupRef.current) {
      shirtFlapGroupRef.current.position.set(
        -27.14 - shirtSearchProgressRef.current * 0.14,
        0.66 + shirtSearchProgressRef.current * 0.02,
        -1.06 - shirtSearchProgressRef.current * 0.04
      );
      shirtFlapGroupRef.current.rotation.z = shirtSearchProgressRef.current * 0.65;
    }

    // Overflowing broken toilet subtle animated water ripple rings in Stall 4
    const phase1 = (elapsed * 0.45) % 1;
    const phase2 = (elapsed * 0.45 + 0.5) % 1;
    if (ripple1Ref.current) {
      const s1 = 0.75 + phase1 * 1.35;
      ripple1Ref.current.scale.set(s1, s1, 1);
      (ripple1Ref.current.material as THREE.MeshBasicMaterial).opacity = (1 - phase1) * 0.14;
    }
    if (ripple2Ref.current) {
      const s2 = 0.75 + phase2 * 1.35;
      ripple2Ref.current.scale.set(s2, s2, 1);
      (ripple2Ref.current.material as THREE.MeshBasicMaterial).opacity = (1 - phase2) * 0.14;
    }

    // 3. Animate Wardrobe Doors
    const targetL = isHiding ? -0.18 : isWardrobeOpen ? -Math.PI * 0.55 : 0;
    const targetR = isHiding ? 0.18 : isWardrobeOpen ? Math.PI * 0.55 : 0;
    wDoorLAngleRef.current = THREE.MathUtils.lerp(
      wDoorLAngleRef.current,
      targetL,
      1 - Math.exp(-9 * delta)
    );
    wDoorRAngleRef.current = THREE.MathUtils.lerp(
      wDoorRAngleRef.current,
      targetR,
      1 - Math.exp(-9 * delta)
    );

    if (wDoorLBodyRef.current) {
      tempQuat.setFromAxisAngle(upAxis, wDoorLAngleRef.current);
      wDoorLBodyRef.current.setNextKinematicRotation(tempQuat);
    }
    if (wDoorRBodyRef.current) {
      tempQuat.setFromAxisAngle(upAxis, wDoorRAngleRef.current);
      wDoorRBodyRef.current.setNextKinematicRotation(tempQuat);
    }

    // 4. Animate Desk Drawer slide-out & Under-Bed Box two-step slide + 105° lid hinge + compass pickup
    drawerSlideRef.current = THREE.MathUtils.lerp(
      drawerSlideRef.current,
      isDrawerOpen ? -0.22 : 0,
      1 - Math.exp(-10 * delta)
    );
    if (drawerGroupRef.current) {
      drawerGroupRef.current.position.x = drawerSlideRef.current;
    }

    if (isBoxOpened) {
      if (boxSlideProgressRef.current < 1) {
        boxSlideProgressRef.current = Math.min(1, boxSlideProgressRef.current + delta / BOX_SLIDE_DURATION);
      } else if (boxLidProgressRef.current < 1) {
        boxLidProgressRef.current = Math.min(1, boxLidProgressRef.current + delta / 0.35);
      }
    } else {
      if (boxLidProgressRef.current > 0) {
        boxLidProgressRef.current = Math.max(0, boxLidProgressRef.current - delta / 0.35);
      } else if (boxSlideProgressRef.current > 0) {
        boxSlideProgressRef.current = Math.max(0, boxSlideProgressRef.current - delta / BOX_SLIDE_DURATION);
      }
    }
    const slideEase = 1 - Math.pow(1 - boxSlideProgressRef.current, 3);
    const lidEase = 1 - Math.pow(1 - boxLidProgressRef.current, 3);
    const currentBoxSlideX = slideEase * BOX_SLIDE_DISTANCE;

    if (underbedBoxBodyRef.current) {
      underbedBoxBodyRef.current.setNextKinematicTranslation({ x: currentBoxSlideX, y: 0, z: 0 });
    }
    if (boxLidPivotRef.current) {
      boxLidPivotRef.current.rotation.x = lidEase * BOX_LID_OPEN_ANGLE;
    }

    if (relicCompassGroupRef.current && !isCompassCollected) {
      if (isCompassAnimatingPickup) {
        compassPickupElapsedRef.current = Math.min(
          COMPASS_PICKUP_DURATION,
          compassPickupElapsedRef.current + delta
        );
        const t = compassPickupElapsedRef.current / COMPASS_PICKUP_DURATION;
        const ease = 1 - Math.pow(1 - t, 3);
        camera.getWorldPosition(tempVec);
        camera.getWorldDirection(tempDir);
        const targetPos = tempVec
          .clone()
          .addScaledVector(tempDir, 0.42)
          .addScaledVector(upAxis, -0.05);
        relicCompassGroupRef.current.position.lerpVectors(
          compassPickupStartRef.current,
          targetPos,
          ease
        );
        relicCompassGroupRef.current.rotation.set(ease * 0.45, ease * Math.PI * 1.4, 0);

        if (t >= 1 && !compassPickupCommittedRef.current) {
          compassPickupCommittedRef.current = true;
          void (async () => {
            sound.playItemLooted();
            await PrologBridge.queryOnce('collect_relic_compass.');
            setIsCompassCollected(true);
            setHasMagneticCompass(true);
            addInventoryItem('magnetic_compass');
            addDiscoveredClue('relic_compass_found');

            if (!compassReliefClaimedRef.current) {
              compassReliefClaimedRef.current = true;
              const profile = getCharacterProfile(selectedMC);
              const relief = calculateReliefSurge(15, profile.resolveMultiplier ?? 1.0);
              restoreMind(relief);
            }

            setIsCompassAnimatingPickup(false);
            setHeldItem('magnetic_compass');
            onThoughtSubtitle(
              '— ရှေးဟောင်းကြေးဝါ သံလိုက်အိမ်မြှောင်ကို ရရှိခဲ့သည်။ [I] ဖြင့် စစ်ဆေးနိုင်ပြီး [P] ဖြင့် ပစ္စည်းအိတ်ထဲ ပြန်သိမ်းနိုင်သည်။ —'
            );
          })();
        }
      } else {
        relicCompassGroupRef.current.position.set(
          COMPASS_BOX_ORIGIN.x + currentBoxSlideX,
          COMPASS_BOX_ORIGIN.y,
          COMPASS_BOX_ORIGIN.z
        );
        relicCompassGroupRef.current.rotation.set(0, 0, 0);
      }
    }

    // 5. Player Capsule Movement, Sprint Stamina Drain & Camera Sync
    const body = playerBodyRef.current;
    if (body) {
      if (isHiding) {
        body.setLinvel({ x: 0, y: 0, z: 0 }, true);
        hideBlendRef.current = THREE.MathUtils.lerp(
          hideBlendRef.current,
          1,
          1 - Math.exp(-7 * delta)
        );
        camera.position.lerp(WARDROBE_HIDE_POS, 1 - Math.exp(-7 * delta));
        if (hideBlendRef.current < 0.85) {
          tempVec.copy(WARDROBE_LOOK_TARGET);
          camera.lookAt(tempVec);
        }
      } else if (isSittingOnStool) {
        hideBlendRef.current = 0;
        const stoolPos = deskStoolBodyRef.current
          ? deskStoolBodyRef.current.translation()
          : STOOL_ORIGIN;
        const seatBaseY = Math.max(0, stoolPos.y);
        if (deskStoolBodyRef.current) {
          deskStoolBodyRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
          if (stoolPos.y !== seatBaseY) {
            deskStoolBodyRef.current.setTranslation(
              { x: stoolPos.x, y: seatBaseY, z: stoolPos.z },
              true
            );
          }
        }
        body.setLinvel({ x: 0, y: 0, z: 0 }, true);
        const seatX = Math.min(stoolPos.x, 1.17);
        body.setTranslation({ x: seatX, y: seatBaseY + 0.05, z: stoolPos.z }, true);
        eyeHeightRef.current = THREE.MathUtils.lerp(
          eyeHeightRef.current,
          SIT_EYE_HEIGHT,
          1 - Math.exp(-10 * delta)
        );
        camera.position.set(seatX, seatBaseY + eyeHeightRef.current, stoolPos.z);
      } else {
        hideBlendRef.current = 0;
        if (deskStoolBodyRef.current) {
          const sp = deskStoolBodyRef.current.translation();
          if (sp.y < -0.01) {
            deskStoolBodyRef.current.setTranslation({ x: sp.x, y: 0.01, z: sp.z }, true);
            deskStoolBodyRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
          }
        }
        const keys = keysRef.current;
        const moveForward =
          (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) - (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0);
        const moveRight =
          (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) -
          (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0);
        const isMoving = !isInteractionPaused && (moveForward !== 0 || moveRight !== 0);

        const profile = getCharacterProfile(selectedMC);
        const minExhaustionHp = Math.max(1, maxHp * 0.15);
        const wantsSprint =
          Boolean(keys['ShiftLeft'] || keys['ShiftRight']) && !isCrouching && isMoving;
        const canSprint = wantsSprint && hpAccumulatorRef.current > minExhaustionHp;

        const speed = isCrouching ? CROUCH_SPEED : canSprint ? SPRINT_SPEED : WALK_SPEED;

        camera.getWorldDirection(forwardVec);
        forwardVec.y = 0;
        if (forwardVec.lengthSq() > 1e-6) forwardVec.normalize();
        rightVec.crossVectors(forwardVec, upAxis).normalize();

        moveVec.set(0, 0, 0);
        if (!isInteractionPaused) {
          moveVec.addScaledVector(forwardVec, moveForward);
          moveVec.addScaledVector(rightVec, moveRight);
          if (moveVec.lengthSq() > 1e-6) {
            moveVec.normalize().multiplyScalar(speed);
          }
        }

        const curVel = body.linvel();
        let pos = body.translation();

        // Safety floor catch beneath stairwell & world bounds: snap cleanly back onto nearest walkable surface
        const inStairwellFootprint =
          pos.x >= -26.25 && pos.x <= -22.25 && pos.z >= -10.15 && pos.z <= -4.95;
        if ((inStairwellFootprint && pos.y < -1.82) || pos.y < -2.6) {
          const safeY = inStairwellFootprint
            ? resolveStairwellSafetyY(pos.x, pos.z, pos.y)
            : PLAYER_SPAWN_POS[1];
          const safeX = inStairwellFootprint
            ? THREE.MathUtils.clamp(pos.x, -25.65, -22.85)
            : PLAYER_SPAWN_POS[0];
          const safeZ = inStairwellFootprint
            ? THREE.MathUtils.clamp(pos.z, -9.6, -5.3)
            : PLAYER_SPAWN_POS[2];
          body.setTranslation({ x: safeX, y: safeY, z: safeZ }, true);
          body.setLinvel({ x: 0, y: 0, z: 0 }, true);
          pos = body.translation();
        }

        if (jumpCooldownRef.current > 0) {
          jumpCooldownRef.current = Math.max(0, jumpCooldownRef.current - delta);
        }

        // Ground & stair-slope detection via downward Rapier raycasts (with generous step-up & slope lookahead)
        let isGrounded = false;
        let bestGroundY: number | null = null;
        let hasHeadroom = true;
        const rapierCtx = rapierRef.current;
        if (rapierCtx) {
          const { world, rapier } = rapierCtx;
          const downDir = { x: 0, y: -1, z: 0 };
          const offsets: Array<[number, number]> = [
            [0, 0],
            [0.14, 0],
            [-0.14, 0],
            [0, 0.14],
            [0, -0.14],
          ];
          const moveSpeedSq = moveVec.lengthSq();
          if (moveSpeedSq > 1e-4) {
            const invLen = 1 / Math.sqrt(moveSpeedSq);
            offsets.push([moveVec.x * invLen * 0.18, moveVec.z * invLen * 0.18]);
          }
          const rayStartOffset = 0.24;
          const rayMaxToi = 0.42;
          for (let i = 0; i < offsets.length; i++) {
            const originY = pos.y + rayStartOffset;
            const ray = new rapier.Ray(
              { x: pos.x + offsets[i][0], y: originY, z: pos.z + offsets[i][1] },
              downDir
            );
            const hit = world.castRay(ray, rayMaxToi, true, undefined, undefined, undefined, body);
            if (hit !== null && hit.timeOfImpact <= rayMaxToi) {
              const hitY = originY - hit.timeOfImpact;
              if (hitY <= pos.y + 0.22 && hitY >= pos.y - 0.18) {
                isGrounded = true;
                if (bestGroundY === null || hitY > bestGroundY) {
                  bestGroundY = hitY;
                }
              }
            }
          }

          // Upward headroom clearance check so player cannot jump under low furniture
          const headRay = new rapier.Ray(
            { x: pos.x, y: pos.y + 0.25, z: pos.z },
            { x: 0, y: 1, z: 0 }
          );
          const headHit = world.castRay(headRay, 1.65, true, undefined, undefined, undefined, body);
          if (headHit !== null && headHit.timeOfImpact < 1.65) {
            hasHeadroom = false;
          }
        }

        // Landing thud SFX when touching back down after meaningful airtime
        if (!isGrounded) {
          wasAirborneRef.current = true;
          minFallVelRef.current = Math.min(minFallVelRef.current, curVel.y);
        } else if (wasAirborneRef.current) {
          if (minFallVelRef.current < -1.6) {
            sound.playLandingThud();
          }
          wasAirborneRef.current = false;
          minFallVelRef.current = 0;
        }

        let nextVy = curVel.y;
        let hpChanged = false;
        if (jumpRequestedRef.current) {
          jumpRequestedRef.current = false;
          if (
            !isInteractionPaused &&
            !isCrouching &&
            isGrounded &&
            hasHeadroom &&
            jumpCooldownRef.current <= 0 &&
            curVel.y <= 1.2
          ) {
            nextVy = JUMP_VELOCITY;
            jumpCooldownRef.current = 0.22;
            wasAirborneRef.current = true;
            minFallVelRef.current = 0;

            const jumpCost = Math.max(1.5, 2.8 * (profile.physicalDefense ?? 1.0));
            const prev = hpAccumulatorRef.current;
            const next = Math.max(minExhaustionHp, prev - jumpCost);
            const actualDrain = prev - next;
            if (actualDrain > 0) {
              hpAccumulatorRef.current = next;
              sprintSpentRef.current += actualDrain;
              hpChanged = true;
            }
          }
        }

        const isStandingIdleOnSlope =
          isGrounded &&
          !jumpRequestedRef.current &&
          jumpCooldownRef.current <= 0 &&
          moveVec.lengthSq() < 1e-4 &&
          curVel.y <= 0;
        if (isStandingIdleOnSlope) {
          nextVy = 0;
          body.setGravityScale(0, true);
        } else {
          body.setGravityScale(PLAYER_GRAVITY_SCALE, true);
          const capBottomOffset = isCrouching || isSittingOnStool ? 0 : 0.01;
          const footY = pos.y + capBottomOffset;
          // Keep downward slope traversal cleanly grounded instead of bouncing over steps
          if (
            isGrounded &&
            bestGroundY !== null &&
            jumpCooldownRef.current <= 0 &&
            moveVec.lengthSq() > 1e-4 &&
            bestGroundY < footY - 0.02 &&
            curVel.y <= 0.1
          ) {
            nextVy = Math.min(nextVy, -2.4);
          } else if (
            isGrounded &&
            bestGroundY !== null &&
            jumpCooldownRef.current <= 0 &&
            moveVec.lengthSq() > 1e-4 &&
            bestGroundY > footY + 0.025 &&
            bestGroundY <= footY + 0.22 &&
            curVel.y <= 0.4
          ) {
            const targetBodyY = bestGroundY - capBottomOffset;
            const liftedY = THREE.MathUtils.lerp(pos.y, targetBodyY, Math.min(1, delta * 20));
            body.setTranslation({ x: pos.x, y: liftedY, z: pos.z }, true);
            pos = body.translation();
          }
        }

        body.setLinvel({ x: moveVec.x, y: nextVy, z: moveVec.z }, true);

        if (canSprint) {
          const drain = 7.0 * (profile.physicalDefense ?? 1.0) * delta;
          const prev = hpAccumulatorRef.current;
          const next = Math.max(minExhaustionHp, prev - drain);
          const actualDrain = prev - next;
          if (actualDrain > 0) {
            hpAccumulatorRef.current = next;
            sprintSpentRef.current += actualDrain;
            hpChanged = true;
          }
        } else if (sprintSpentRef.current > 0) {
          const recov = Math.min(
            sprintSpentRef.current,
            5.0 * (profile.staminaRecoveryRate ?? 1.0) * delta
          );
          if (recov > 0) {
            hpAccumulatorRef.current = Math.min(maxHp, hpAccumulatorRef.current + recov);
            sprintSpentRef.current = Math.max(0, sprintSpentRef.current - recov);
            hpChanged = true;
          }
        }

        if (hpChanged && elapsed - lastHpCommitRef.current > 0.12) {
          lastHpCommitRef.current = elapsed;
          const roundedHp = Math.round(hpAccumulatorRef.current);
          if (roundedHp !== hp) {
            setHp(roundedHp);
          }
        }

        const targetEye = isCrouching ? CROUCH_EYE_HEIGHT : STAND_EYE_HEIGHT;
        eyeHeightRef.current = THREE.MathUtils.lerp(
          eyeHeightRef.current,
          targetEye,
          1 - Math.exp(-12 * delta)
        );
        camera.position.set(pos.x, pos.y + eyeHeightRef.current, pos.z);

        // Micro-camera shake impulse on plank impact
        if (cameraShakeRef.current > 0.0005) {
          camera.position.x += Math.sin(elapsed * 95) * cameraShakeRef.current;
          camera.position.y += Math.cos(elapsed * 115) * cameraShakeRef.current * 0.8;
          cameraShakeRef.current *= Math.exp(-28 * delta);
        } else {
          cameraShakeRef.current = 0;
        }

        // Advance walking sway phase when moving on foot
        const horizSpeed = Math.hypot(moveVec.x, moveVec.z);
        if (horizSpeed > 0.1 && isGrounded) {
          walkBobPhaseRef.current += delta * (canSprint ? 11.5 : 7.8);
        }
      }
    }

    // 6. Balanced Night-Vision Ambient/Hemisphere Fill + Subtle Wide-Radius Personal Eyesight Fill
    if (hemiLightRef.current) {
      hemiLightRef.current.intensity = 0.52 + mpRatio * 0.28;
    }
    if (ambientLightRef.current) {
      ambientLightRef.current.intensity = 0.28 + mpRatio * 0.14;
    }
    if (personalFillRef.current) {
      camera.getWorldPosition(tempVec);
      personalFillRef.current.position.copy(tempVec);
      personalFillRef.current.intensity = 0.72 + mpRatio * 0.34;
    }
    if (fogRef.current) {
      fogRef.current.far = 26.0 + mpRatio * 16.0;
    }
    if (candleLightRef.current) {
      candleLightRef.current.intensity =
        0.85 + Math.sin(elapsed * 9.5) * 0.10 + Math.sin(elapsed * 23.0) * 0.06;
    }

    // 6a. Erratically flickering corridor fluorescent tube (X = -8.0, Y = 2.75, Z = -3.8)
    const fWave =
      Math.sin(elapsed * 37.0) * 0.45 +
      Math.sin(elapsed * 19.3) * 0.35 +
      Math.sin(elapsed * 5.7) * 0.25;
    const isDropOut = Math.sin(elapsed * 2.3) > 0.72 && Math.sin(elapsed * 43.0) > -0.1;
    const flickerFactor = isDropOut ? 0.08 : Math.max(0.18, Math.min(1.15, 0.72 + fWave));
    if (flickerLightRef.current) {
      flickerLightRef.current.intensity = 1.05 * flickerFactor;
    }
    if (parts.flickerTubeMat) {
      parts.flickerTubeMat.emissiveIntensity = 1.7 * flickerFactor;
    }

    // Washroom ceiling cold flickering fluorescent (#88ccbb)
    const wWave = Math.sin(elapsed * 29.0) * 0.28 + Math.sin(elapsed * 11.4) * 0.18;
    const wDrop = Math.sin(elapsed * 1.7 + 1.2) > 0.84 && Math.sin(elapsed * 37.0) > 0.2;
    const wFactor = wDrop ? 0.22 : Math.max(0.55, Math.min(1.12, 0.88 + wWave));
    if (washroomLightRef.current) {
      washroomLightRef.current.intensity = 1.35 * wFactor;
    }
    if (parts.washroomTubeMat) {
      parts.washroomTubeMat.emissiveIntensity = 1.85 * wFactor;
    }

    // 6b. Modulate distant rain ambience & fluorescent electrical hum proximity
    if (body && elapsed - lastAudioTimeRef.current > 0.12) {
      lastAudioTimeRef.current = elapsed;
      const p = body.translation();
      const distBalcony = Math.hypot(p.x - 28.2, p.z + 3.8);
      const distCage = Math.hypot(p.x + 23.35, p.z + 9.6);
      const minDist = Math.min(distBalcony, distCage);
      const proximity = Math.max(0, 1 - minDist / 7.5);
      sound.setDistantRainProximity(proximity);

      // Spatialized hum from flickering tube (-8.0, -3.8) + lit tubes (-16.0, 0.0, 16.0)
      const distFlicker = Math.hypot(p.x + 8.0, p.z + 3.8);
      const distLitMin = Math.min(
        Math.hypot(p.x + 16.0, p.z + 3.8),
        Math.hypot(p.x, p.z + 3.8),
        Math.hypot(p.x - 16.0, p.z + 3.8)
      );
      const humProx = Math.max(
        Math.max(0, 1 - distFlicker / 9.5),
        Math.max(0, 1 - distLitMin / 7.5) * 0.38
      );
      sound.setFluorescentHumProximity(humProx, distFlicker < 9.5 ? flickerFactor : 1.0);

      // Periodic dripping / overflowing toilet water SFX near Washroom Stall 4 (-29.95, -5.86)
      const distStall4 = Math.hypot(p.x + 29.5, p.z + 5.86);
      if (distStall4 < 5.2 && elapsed - lastStallDripRef.current > 2.15) {
        lastStallDripRef.current = elapsed;
        sound.playWaterDrop();
      }
    }

    // 7. Soft, Naturally Blended Flashlight + Equipped Plank Transform
    if (flashlightRef.current) {
      camera.getWorldPosition(tempVec);
      camera.getWorldDirection(tempDir);

      flashlightRef.current.position.copy(tempVec).addScaledVector(tempDir, 0.08);
      flashlightTarget.position.copy(tempVec).addScaledVector(tempDir, 5.0);
      flashlightTarget.updateMatrixWorld();

      const slowWave = Math.sin(elapsed * 6.8) * 0.04 + Math.sin(elapsed * 17.5) * 0.02;
      const glitchDip =
        Math.sin(elapsed * 3.1) > 0.97 && Math.sin(elapsed * 47.0) > 0.5 ? -0.3 : 0;
      flashlightRef.current.intensity = Math.max(0.85, 1.42 + mpRatio * 0.28 + slowWave + glitchDip);
      flashlightRef.current.penumbra = 0.95;
      flashlightRef.current.angle = 0.60 + mpRatio * 0.08;
    }

    // 7b. Weighted 3-Phase First-Person Plank Viewmodel Animation (Wind-up -> Strike+HitStop -> Recovery)
    if (heldStickGroupRef.current) {
      const stickTarget = hasStickInInventory && isStickRaised && !isHiding ? 1 : 0;
      stickRaiseProgressRef.current = THREE.MathUtils.lerp(
        stickRaiseProgressRef.current,
        stickTarget,
        1 - Math.exp(-11 * delta)
      );
      const stickRaise = stickRaiseProgressRef.current;
      heldStickGroupRef.current.visible = stickRaise > 0.02;

      if (stickRaise > 0.02) {
        const pose = swingPoseRef.current;
        const deg = Math.PI / 180;

        if (swingStateRef.current === 'windup') {
          swingElapsedRef.current += delta;
          const t = Math.min(1, swingElapsedRef.current / SWING_WINDUP_DURATION);
          const ease = 1 - Math.pow(1 - t, 3);
          pose.pitch = THREE.MathUtils.lerp(0, 15 * deg, ease);
          pose.roll = THREE.MathUtils.lerp(0, -10 * deg, ease);
          pose.yaw = THREE.MathUtils.lerp(0, -6 * deg, ease);
          pose.x = THREE.MathUtils.lerp(0, 0.035, ease);
          pose.y = THREE.MathUtils.lerp(0, 0.04, ease);
          pose.z = THREE.MathUtils.lerp(0, 0.055, ease);
          if (t >= 1) {
            swingStateRef.current = 'strike';
            swingElapsedRef.current = 0;
            swingImpactCheckedRef.current = false;
          }
        } else if (swingStateRef.current === 'strike') {
          swingElapsedRef.current += delta;
          const t = Math.min(1, swingElapsedRef.current / SWING_STRIKE_DURATION);
          const ease = t * t * (3 - 2 * t);
          pose.pitch = THREE.MathUtils.lerp(15 * deg, -65 * deg, ease);
          pose.yaw = THREE.MathUtils.lerp(-6 * deg, 25 * deg, ease);
          pose.roll = THREE.MathUtils.lerp(-10 * deg, 16 * deg, ease);
          pose.x = THREE.MathUtils.lerp(0.035, -0.11, ease);
          pose.y = THREE.MathUtils.lerp(0.04, -0.05, ease);
          pose.z = THREE.MathUtils.lerp(0.055, -0.17, ease);

          if (t >= 0.65 && !swingImpactCheckedRef.current) {
            swingImpactCheckedRef.current = true;
            void performPlankStrikeImpactRef.current();
          }
          if (swingStateRef.current === 'strike' && t >= 1) {
            swingStateRef.current = 'recover';
            swingElapsedRef.current = 0;
          }
        } else if (swingStateRef.current === 'hitstop') {
          hitstopRemainingRef.current -= delta;
          if (hitstopRemainingRef.current <= 0) {
            swingStateRef.current = 'recover';
            swingElapsedRef.current = 0;
          }
        } else if (swingStateRef.current === 'recover') {
          swingElapsedRef.current += delta;
          const damp = 1 - Math.exp(-14 * delta);
          pose.pitch = THREE.MathUtils.lerp(pose.pitch, 0, damp);
          pose.yaw = THREE.MathUtils.lerp(pose.yaw, 0, damp);
          pose.roll = THREE.MathUtils.lerp(pose.roll, 0, damp);
          pose.x = THREE.MathUtils.lerp(pose.x, 0, damp);
          pose.y = THREE.MathUtils.lerp(pose.y, 0, damp);
          pose.z = THREE.MathUtils.lerp(pose.z, 0, damp);
          if (swingElapsedRef.current >= SWING_RECOVER_DURATION) {
            pose.pitch = 0;
            pose.yaw = 0;
            pose.roll = 0;
            pose.x = 0;
            pose.y = 0;
            pose.z = 0;
            swingStateRef.current = 'idle';
          }
        }

        const breathY = Math.sin(elapsed * 2.1) * 0.004;
        const walkX = Math.cos(walkBobPhaseRef.current * 0.5) * 0.007;
        const walkY = Math.abs(Math.sin(walkBobPhaseRef.current)) * 0.008;

        heldStickGroupRef.current.position.copy(camera.position);
        heldStickGroupRef.current.quaternion.copy(camera.quaternion);
        heldStickGroupRef.current.translateX(0.28 + walkX + pose.x);
        heldStickGroupRef.current.translateY(
          THREE.MathUtils.lerp(-0.56, -0.25, stickRaise) + breathY - walkY + pose.y
        );
        heldStickGroupRef.current.translateZ(-0.44 + pose.z);
        heldStickGroupRef.current.rotateX(THREE.MathUtils.lerp(-0.95, -0.32, stickRaise) + pose.pitch);
        heldStickGroupRef.current.rotateY(0.08 + pose.yaw);
        heldStickGroupRef.current.rotateZ(0.2 + pose.roll);
      }
    }

    // 7c. Handheld Brass Compass Viewmodel (Q key toggle) & Magnetic Anomaly Needle
    if (heldCompassGroupRef.current) {
      const hasCompassItem =
        isCompassCollected || hasMagneticCompass || inventory.includes('magnetic_compass');
      const raiseTarget = hasCompassItem && isCompassRaised && !isHiding ? 1 : 0;
      compassRaiseProgressRef.current = THREE.MathUtils.lerp(
        compassRaiseProgressRef.current,
        raiseTarget,
        1 - Math.exp(-11 * delta)
      );

      const raise = compassRaiseProgressRef.current;
      heldCompassGroupRef.current.visible = raise > 0.02;
      if (raise > 0.02) {
        const breathY = Math.sin(elapsed * 2.3) * 0.003;
        heldCompassGroupRef.current.position.copy(camera.position);
        heldCompassGroupRef.current.quaternion.copy(camera.quaternion);
        heldCompassGroupRef.current.translateX(-0.23);
        heldCompassGroupRef.current.translateY(THREE.MathUtils.lerp(-0.48, -0.21, raise) + breathY);
        heldCompassGroupRef.current.translateZ(-0.36);
        heldCompassGroupRef.current.rotateX(THREE.MathUtils.lerp(1.15, 0.52, raise));
        heldCompassGroupRef.current.rotateY(0.18);

        if (compassNeedleRef.current) {
          camera.getWorldDirection(tempDir);
          const camYaw = Math.atan2(-tempDir.x, -tempDir.z);

          // Select nearest active spiritual anomaly / objective
          let targetObj = COMPASS_OBJECTIVES.room4bDoor;
          if (doorUnlocked) {
            const candidates = [
              COMPASS_OBJECTIVES.prayerAltar,
              COMPASS_OBJECTIVES.bathroomMirrors,
              COMPASS_OBJECTIVES.downstairsCage,
            ];
            let bestDistSq = Infinity;
            for (const c of candidates) {
              const dSq =
                (c.x - camera.position.x) * (c.x - camera.position.x) +
                (c.z - camera.position.z) * (c.z - camera.position.z);
              if (dSq < bestDistSq) {
                bestDistSq = dSq;
                targetObj = c;
              }
            }
          }

          const dx = targetObj.x - camera.position.x;
          const dz = targetObj.z - camera.position.z;
          const targetYaw = Math.atan2(-dx, -dz);
          const desiredAngle = targetYaw - camYaw - 0.18;

          const angleDiff =
            ((desiredAngle - compassNeedleAngleRef.current + Math.PI * 3) % (Math.PI * 2)) -
            Math.PI;
          compassNeedleAngleRef.current += angleDiff * (1 - Math.exp(-9 * delta));

          // Subtle micro-jitter when Mind/MP drops low
          const jitterAmp = mpRatio < 0.7 ? ((0.7 - mpRatio) / 0.7) * 0.22 : 0.015;
          const jitter =
            (Math.sin(elapsed * 29.0) * 0.6 + Math.cos(elapsed * 43.0) * 0.4) * jitterAmp;

          compassNeedleRef.current.rotation.y = compassNeedleAngleRef.current + jitter;
        }
      }
    }

    // 8. Update HUD Compass Bearing
    if (isCompassCollected && onCompassBearingChange && elapsed - lastBearingTimeRef.current > 0.07) {
      lastBearingTimeRef.current = elapsed;
      camera.getWorldDirection(tempDir);
      const rad = Math.atan2(tempDir.x, -tempDir.z);
      const deg = ((rad * 180) / Math.PI + 360) % 360;
      onCompassBearingChange(deg);
    }

    // 9. Center Crosshair Raycasting (2.3m reach) throttled to ~20Hz
    if (elapsed - lastRayTimeRef.current >= 0.05) {
      lastRayTimeRef.current = elapsed;
      if (isInteractionPaused || isHiding) {
        if (currentTargetRef.current !== null) {
          currentTargetRef.current = null;
          onTargetChange(null);
        }
      } else if (raycastGroupRef.current) {
        raycaster.setFromCamera(ndcCenter, camera);
        const hits = raycaster.intersectObjects(raycastGroupRef.current.children, true);
        const firstHit = hits[0];
        const candidateId = firstHit ? resolveInteractiveId(firstHit.object) : null;
        const maxDist = candidateId === 'washroom_overhead_rope' ? 2.85 : MAX_REACH_METERS;
        const closestId = firstHit && firstHit.distance <= maxDist ? candidateId : null;

        if (closestId !== currentTargetRef.current) {
          currentTargetRef.current = closestId;
          onTargetChange(closestId ? buildPromptInfo(closestId) : null);
        }
      }
    }
  });

  return (
    <>
      <color attach="background" args={['#0d1411']} />
      <fog ref={fogRef} attach="fog" args={['#0d1411', 3.5, 24.0]} />

      {/* Moody 1998 Yangon Dormitory Fill so rooms remain navigable outside flashlight without washing out floors */}
      <hemisphereLight ref={hemiLightRef} args={['#46755e', '#17261f', 0.72]} />
      <ambientLight ref={ambientLightRef} intensity={0.38} color="#3a6350" />
      {/* Subtle wide-radius personal eyesight fill around camera (keeps dark green walls & slate floors readable without milky glare) */}
      <pointLight
        ref={personalFillRef}
        color="#7cb59a"
        intensity={0.95}
        distance={14.5}
        decay={1.32}
      />

      {/* Soft moonlit directional spill through Balcony, Stairwell Cage & Louvered Windows */}
      <directionalLight
        position={[4.0, 7.5, 6.0]}
        color="#4a7560"
        intensity={0.52}
      />
      {/* Cool blue-grey moonlit & rain light spill through open center glass pane onto desk & floor */}
      <spotLight
        target={moonTarget}
        position={[-0.15, 2.35, 4.4]}
        color="#749cb5"
        intensity={2.05}
        distance={12}
        angle={0.55}
        penumbra={0.92}
        decay={1.25}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
      />
      {/* Exterior Dark Rainy Yangon Alley Dim Ambient Spill */}
      <pointLight position={[0, 1.8, 5.2]} color="#4e748a" intensity={1.25} distance={9} decay={1.3} />

      {/* Elongated Corridor Caged Fluorescent Tube Pools (3 lit sickly green-white + 1 erratic flicker + dim end fill) */}
      <pointLight position={[-16.0, 2.75, -3.8]} color="#98deb6" intensity={1.18} distance={12.0} decay={1.4} />
      <pointLight ref={flickerLightRef} position={[-8.0, 2.75, -3.8]} color="#90d9ae" intensity={0.95} distance={11.0} decay={1.45} />
      <pointLight position={[0.0, 2.75, -3.8]} color="#98deb6" intensity={1.15} distance={12.0} decay={1.4} />
      <pointLight position={[16.0, 2.75, -3.8]} color="#98deb6" intensity={1.18} distance={12.0} decay={1.4} />
      <pointLight position={[-24.0, 2.55, -3.8]} color="#446e59" intensity={0.68} distance={11.0} decay={1.38} />
      <pointLight position={[24.0, 2.55, -3.8]} color="#446e59" intensity={0.68} distance={11.0} decay={1.38} />
      {/* Bathrooms & Mirrors Cold Flickering Fluorescent (#88ccbb) + Sink/Mirror Fill (-18m West) */}
      <pointLight ref={washroomLightRef} position={[-28.0, 2.75, -3.65]} color="#88ccbb" intensity={1.35} distance={10.5} decay={1.35} />
      <pointLight position={[-27.55, 1.95, -6.1]} color="#78b8a6" intensity={0.78} distance={7.5} decay={1.4} />
      {/* Rebuilt Split Two-Way Stairwell + Mid-Landing Bulkhead Light + Wet Exterior Moonlit Cage Spill */}
      <pointLight position={[-24.25, 2.75, -7.4]} color="#4d7863" intensity={0.95} distance={10.5} decay={1.35} />
      <pointLight position={[-24.25, 3.35, -9.55]} color="#9ec98a" intensity={1.15} distance={8.5} decay={1.42} />
      <pointLight position={[-23.5, 4.75, -6.1]} color="#4d7863" intensity={0.95} distance={9.0} decay={1.38} />
      <pointLight position={[-23.35, 0.4, -11.4]} color="#619683" intensity={1.52} distance={11} decay={1.3} />
      {/* Shifted Lockers Room (+18m East) */}
      <pointLight position={[23.5, 2.45, -6.85]} color="#4e7863" intensity={1.05} distance={9} decay={1.35} />
      {/* Shifted Prayer Room (+18m East: Warm Cursed Brass Altar Glow + Cool Fill) */}
      <pointLight position={[24.0, 1.55, 0.25]} color="#c4a054" intensity={1.12} distance={7.5} decay={1.45} />
      <pointLight position={[24.0, 2.45, -1.2]} color="#4a705e" intensity={0.92} distance={8} decay={1.35} />
      {/* Room 4B Desk Saucer Candle Warm Glow */}
      <pointLight ref={candleLightRef} position={[1.84, 0.94, 0.04]} color="#ffa742" intensity={0.85} distance={4.2} decay={1.6} />
      {/* Shifted Exterior Balcony Moonlight Spill (+18m East) */}
      <pointLight position={[28.8, 3.3, -3.8]} color="#619986" intensity={1.65} distance={14} decay={1.25} />

      {/* Lightweight Rain Streaks outside Downstairs Steel Cage & Balcony */}
      <RainField />

      {/* Natural, Soft-Feathered Warm-Tungsten Flashlight (blends cleanly without white hotspot) */}
      <spotLight
        ref={flashlightRef}
        target={flashlightTarget}
        color="#f5d8b0"
        intensity={1.5}
        distance={19}
        angle={0.62}
        penumbra={0.95}
        decay={1.38}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
      />

      {!isInteractionPaused && (
        <PointerLockControls
          makeDefault
          onLock={() => {
            setIsPointerLocked(true);
            onPointerLockChange(true);
          }}
          onUnlock={() => {
            setIsPointerLocked(false);
            onPointerLockChange(false);
          }}
        />
      )}

      {/* Equipped First-Person Teak Plank Viewmodel (Stowable with H / 1) */}
      {hasStickInInventory && !isHiding && (
        <group ref={heldStickGroupRef} visible={false}>
          <mesh castShadow>
            <boxGeometry args={[0.068, 0.78, 0.036]} />
            <meshStandardMaterial color="#3b271a" roughness={0.82} />
          </mesh>
          {/* Cloth-wrapped grip band & brass stud accents */}
          <mesh position={[0, -0.24, 0]}>
            <boxGeometry args={[0.072, 0.18, 0.04]} />
            <meshStandardMaterial color="#1f1b18" roughness={0.95} />
          </mesh>
          <mesh position={[0, 0.31, 0.019]}>
            <boxGeometry args={[0.014, 0.014, 0.01]} />
            <meshStandardMaterial color="#a37f37" metalness={0.85} roughness={0.35} />
          </mesh>
        </group>
      )}

      {/* Unified Handheld Brass Compass Viewmodel (Identical GLB Mesh, Q / 2 Toggle) */}
      <group ref={heldCompassGroupRef} visible={false}>
        {parts.heldCompassBody && <primitive object={parts.heldCompassBody} />}
        <group ref={compassNeedleRef} position={[0, 0.0125, 0]}>
          {parts.heldCompassNeedle && (
            <primitive object={parts.heldCompassNeedle} position={[0, 0, 0]} />
          )}
        </group>
      </group>

      <Physics gravity={[0, -9.81, 0]}>
        <RapierWorldSync rapierRef={rapierRef} />

        {/* First-Person Player Capsule (friction=0 for smooth trimesh stair traversal) */}
        <RigidBody
          ref={playerBodyRef}
          type="dynamic"
          colliders={false}
          enabledRotations={[false, false, false]}
          linearDamping={0.4}
          gravityScale={PLAYER_GRAVITY_SCALE}
          friction={0}
          mass={1}
          position={PLAYER_SPAWN_POS}
        >
          {isCrouching || isSittingOnStool ? (
            <CapsuleCollider key="crouch" args={[0.04, 0.21]} position={[0, 0.25, 0]} friction={0} />
          ) : (
            <CapsuleCollider key="stand" args={[0.55, 0.24]} position={[0, 0.8, 0]} friction={0} />
          )}
        </RigidBody>

        {/* Hidden watertight stairwell ramp/landing/railing colliders + safety catch beneath stairwell */}
        <RigidBody type="fixed" colliders="trimesh" includeInvisible>
          {parts.stairwellCollider && <primitive object={parts.stairwellCollider} />}
        </RigidBody>
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider args={[2.3, 0.2, 2.7]} position={[-24.25, -2.05, -7.5]} />
        </RigidBody>

        {/* Room 4B & Rebuilt Hostel Floorplan */}
        <group ref={raycastGroupRef}>
          {/* Static Architecture, Cage & Balcony Railing Colliders (trimesh) */}
          <RigidBody type="fixed" colliders="trimesh">
            {parts.floor && <primitive object={parts.floor} />}
            {parts.walls && <primitive object={parts.walls} />}
            {parts.ceiling && <primitive object={parts.ceiling} />}
            {parts.louvers && <primitive object={parts.louvers} />}
            {parts.corridorFloor && <primitive object={parts.corridorFloor} />}
            {parts.corridorCeiling && <primitive object={parts.corridorCeiling} />}
            {parts.corridorWalls && <primitive object={parts.corridorWalls} />}
            {parts.corridorFixtures && <primitive object={parts.corridorFixtures} />}
            {parts.bathroomRoom && <primitive object={parts.bathroomRoom} />}
            {parts.bathroomBasins && <primitive object={parts.bathroomBasins} />}
            {parts.bathroomMirrors && <primitive object={parts.bathroomMirrors} />}
            {parts.bathroomStalls && <primitive object={parts.bathroomStalls} />}
            {parts.washroomStallDoor1 && <primitive object={parts.washroomStallDoor1} />}
            {parts.washroomStallDoor3 && <primitive object={parts.washroomStallDoor3} />}
            {parts.stairwellAlcove && <primitive object={parts.stairwellAlcove} />}
            {parts.upstairsBlockedDoor && <primitive object={parts.upstairsBlockedDoor} />}
            {parts.downstairsSteelCage && <primitive object={parts.downstairsSteelCage} />}
            {parts.lockersRoom && <primitive object={parts.lockersRoom} />}
            {parts.lockersBank && <primitive object={parts.lockersBank} />}
            {parts.prayerRoom && <primitive object={parts.prayerRoom} />}
            {parts.balconyArea && <primitive object={parts.balconyArea} />}
            {parts.balconyRailing && <primitive object={parts.balconyRailing} />}
            {parts.dormRoomsShell && <primitive object={parts.dormRoomsShell} />}
            {parts.dormPropsCollider && <primitive object={parts.dormPropsCollider} />}
            {parts.dormDoorsLocked.map((doorObj) => (
              <primitive key={doorObj.name} object={doorObj} />
            ))}
          </RigidBody>

          {/* Washroom Interactive Solid Hinged Doors (Stall 2 & Stall 4 with solid CuboidColliders) */}
          {parts.washroomStallDoor2 && (
            <RigidBody
              ref={stall2BodyRef}
              type="kinematicPosition"
              colliders={false}
              position={[-29.13, 0, -4.04]}
            >
              <CuboidCollider args={[0.025, 0.93, 0.49]} position={[0, 1.05, 0.49]} />
              <primitive object={parts.washroomStallDoor2} />
            </RigidBody>
          )}
          {parts.washroomStallDoor4 && (
            <RigidBody
              ref={stall4BodyRef}
              type="kinematicPosition"
              colliders={false}
              position={[-29.13, 0, -6.36]}
            >
              <CuboidCollider args={[0.025, 0.93, 0.49]} position={[0, 1.05, 0.49]} />
              <primitive object={parts.washroomStallDoor4} />
            </RigidBody>
          )}

          {/* Non-colliding visual corridor ceiling fixtures, cobwebs, smooth-collider stair treads & stairwell clutter */}
          {parts.stairsUp && <primitive object={parts.stairsUp} />}
          {parts.stairsDown && <primitive object={parts.stairsDown} />}
          {parts.stairwellClutter && <primitive object={parts.stairwellClutter} />}
          {parts.corridorTubesDead && <primitive object={parts.corridorTubesDead} />}
          {parts.corridorTubesLit && <primitive object={parts.corridorTubesLit} />}
          {parts.corridorTubeFlicker && <primitive object={parts.corridorTubeFlicker} />}
          {parts.dormPropsVisual && <primitive object={parts.dormPropsVisual} />}
          {parts.dormCobwebs && <primitive object={parts.dormCobwebs} />}
          {parts.dormPlaquesOpen.map((plaqueObj) => (
            <primitive key={plaqueObj.name} object={plaqueObj} />
          ))}
          {parts.room4bPlaque && <primitive object={parts.room4bPlaque} />}
          {parts.washroomOverheadRope &&
            !hasNylonRope &&
            !inventory.includes('coiled_nylon_rope') && (
              <primitive object={parts.washroomOverheadRope} />
            )}
          {parts.washroomPropsVisual && <primitive object={parts.washroomPropsVisual} />}
          {parts.washroomSoakingShirt && <primitive object={parts.washroomSoakingShirt} />}
          <group ref={shirtFlapGroupRef} position={[-27.14, 0.66, -1.06]}>
            {parts.washroomShirtPocketFlap && (
              <primitive object={parts.washroomShirtPocketFlap} />
            )}
          </group>
          {parts.washroomKey32 &&
            isWashroomShirtSearched &&
            !hasSmallBrassKey &&
            !inventory.includes('small_brass_key_32') && (
              <primitive object={parts.washroomKey32} />
            )}

          {/* Subtle Expanding Water Ripple Rings beneath Overflowing Stall 4 Toilet */}
          <mesh ref={ripple1Ref} position={[-29.95, 0.008, -5.86]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.16, 0.19, 28]} />
            <meshBasicMaterial color="#8ecdc0" transparent opacity={0.3} depthWrite={false} />
          </mesh>
          <mesh ref={ripple2Ref} position={[-29.95, 0.008, -5.86]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.16, 0.19, 28]} />
            <meshBasicMaterial color="#8ecdc0" transparent opacity={0.3} depthWrite={false} />
          </mesh>

          {/* Hollow Wardrobe & Bed */}
          <RigidBody type="fixed" colliders="trimesh">
            {parts.wardrobe && <primitive object={parts.wardrobe} />}
          </RigidBody>
          <RigidBody type="fixed" colliders="trimesh">
            {parts.bed && <primitive object={parts.bed} />}
          </RigidBody>

          {/* Study Desk, Movable/Sittable Stool, Sliding Drawer, Note, Clutter, Hairpin, Candle, Calendar & Mirror */}
          <RigidBody type="fixed" colliders="trimesh">
            {parts.desk && <primitive object={parts.desk} />}
            {parts.wardrobeBoxes && <primitive object={parts.wardrobeBoxes} />}
            {parts.doorSwitch && <primitive object={parts.doorSwitch} />}
          </RigidBody>
          {parts.alleyBackdrop && <primitive object={parts.alleyBackdrop} />}
          {parts.deskStool && (
            <RigidBody
              ref={deskStoolBodyRef}
              type="dynamic"
              colliders={false}
              enabledRotations={[false, false, false]}
              linearDamping={6.5}
              friction={0.75}
              mass={2.5}
              gravityScale={isSittingOnStool ? 0 : 1}
              position={STOOL_ORIGIN_POS}
            >
              <CuboidCollider
                args={[0.15, 0.225, 0.18]}
                position={[0, 0.23, 0]}
                sensor={isSittingOnStool}
              />
              <primitive object={parts.deskStool} />
            </RigidBody>
          )}
          <group ref={drawerGroupRef}>
            {parts.drawer && <primitive object={parts.drawer} />}
          </group>
          {parts.clueNote && !desk4bLooted && <primitive object={parts.clueNote} />}
          {parts.deskClutter && <primitive object={parts.deskClutter} />}
          {parts.deskHairpin && !hairpinFoundInDesk && (
            <group name="desk_hairpin">
              <primitive object={parts.deskHairpin} />
              {/* Dedicated raycast pickup collider over the metal tray's hairpin slot */}
              <mesh name="desk_hairpin" position={[1.769, 0.774, -0.227]}>
                <boxGeometry args={[0.13, 0.036, 0.085]} />
                <meshBasicMaterial transparent opacity={0} depthWrite={false} />
              </mesh>
            </group>
          )}
          {parts.deskCandle && <primitive object={parts.deskCandle} />}
          {parts.wallCalendar && <primitive object={parts.wallCalendar} />}
          {parts.wallMirror && <primitive object={parts.wallMirror} />}
          {parts.mosquitoNet && <primitive object={parts.mosquitoNet} />}

          {/* Leaning Wooden Stick */}
          {parts.woodenStick && !hasStickInInventory && <primitive object={parts.woodenStick} />}

          {/* Two-Step Underbed Box (slides +0.45m along +X, hinged box_lid opens 105°) & Unified Relic Compass */}
          <RigidBody
            ref={underbedBoxBodyRef}
            type="kinematicPosition"
            colliders={false}
          >
            <CuboidCollider args={[0.225, 0.1, 0.15]} position={[-1.425, 0.1, 1.2]} />
            {parts.underbedBox && <primitive object={parts.underbedBox} />}
            <group ref={boxLidPivotRef} position={[-1.425, 0.2, 1.05]}>
              <mesh name="box_lid" position={[0, 0.011, 0.15]} castShadow receiveShadow>
                <boxGeometry args={[0.456, 0.022, 0.306]} />
                <meshStandardMaterial color="#3b271a" roughness={0.82} />
              </mesh>
              <mesh name="box_lid" position={[0, 0.012, 0.302]}>
                <boxGeometry args={[0.07, 0.026, 0.012]} />
                <meshStandardMaterial color="#a37f37" metalness={0.85} roughness={0.38} />
              </mesh>
            </group>
          </RigidBody>
          {parts.relicCompass && !isCompassCollected && (
            <group
              ref={relicCompassGroupRef}
              position={[COMPASS_BOX_ORIGIN.x, COMPASS_BOX_ORIGIN.y, COMPASS_BOX_ORIGIN.z]}
            >
              <primitive object={parts.relicCompass} />
              {parts.relicCompassNeedle && (
                <primitive object={parts.relicCompassNeedle} position={[0, 0.0125, 0]} />
              )}
            </group>
          )}

          {/* Interactive Lockers & Prayer Altar */}
          <RigidBody type="fixed" colliders="trimesh">
            {parts.locker09 && <primitive object={parts.locker09} />}
            {parts.locker32 && <primitive object={parts.locker32} />}
            {parts.prayerAltar && <primitive object={parts.prayerAltar} />}
            {parts.prayerMatOfferings && <primitive object={parts.prayerMatOfferings} />}
          </RigidBody>

          {/* Hinged Room 4B Single Exit Door (North Wall, Left Hinge at [-0.45, 0, -2.5]) */}
          {parts.door && (
            <RigidBody
              ref={doorBodyRef}
              type="kinematicPosition"
              colliders={false}
              position={[-0.45, 0, -2.5]}
            >
              <CuboidCollider
                args={[0.45, 1.05, 0.03]}
                position={[0.45, 1.05, 0]}
                sensor={isDoorOpen}
              />
              <primitive object={parts.door} />
            </RigidBody>
          )}

          {/* Hinged East Balcony Door (Shifted +18m East, Hinge at [26.05, 0, -3.35]) */}
          {parts.balconyDoor && (
            <RigidBody
              ref={balconyDoorBodyRef}
              type="kinematicPosition"
              colliders={false}
              position={[26.05, 0, -3.35]}
            >
              <CuboidCollider
                args={[0.03, 1.05, 0.45]}
                position={[0, 1.05, -0.45]}
                sensor={isBalconyDoorOpen}
              />
              <primitive object={parts.balconyDoor} />
            </RigidBody>
          )}

          {/* Hinged Wardrobe Doors (Outer Hinges) */}
          {parts.wDoorL && (
            <RigidBody
              ref={wDoorLBodyRef}
              type="kinematicPosition"
              colliders={false}
              position={[-1.96, 0.04, -1.915]}
            >
              <CuboidCollider
                args={[0.254, 0.96, 0.018]}
                position={[0.254, 0.96, 0]}
                sensor={isHiding || isWardrobeOpen}
              />
              <primitive object={parts.wDoorL} />
            </RigidBody>
          )}

          {parts.wDoorR && (
            <RigidBody
              ref={wDoorRBodyRef}
              type="kinematicPosition"
              colliders={false}
              position={[-0.94, 0.04, -1.915]}
            >
              <CuboidCollider
                args={[0.254, 0.96, 0.018]}
                position={[-0.254, 0.96, 0]}
                sensor={isHiding || isWardrobeOpen}
              />
              <primitive object={parts.wDoorR} />
            </RigidBody>
          )}
        </group>
      </Physics>
    </>
  );
};

useGLTF.preload('/models/hostel_floor.glb');

export const Hostel3DScene = Room4BScene;
export default Room4BScene;
