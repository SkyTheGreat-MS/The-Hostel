export type MapZoneId = 'hostel_interior' | 'outer_grounds';

export interface MapRoomDef {
  id: string;
  zone: MapZoneId;
  code: string;
  titleBurmese: string;
  titleLatin: string;
  /** SVG bounding box in 900x540 viewBox */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Optional custom SVG path for non-rectangular rooms/corridors */
  shapePath?: string;
  /** Center marker & label position */
  centerX: number;
  centerY: number;
  /** Optional 3D world-space bounding box [minX, maxX, minZ, maxZ] */
  worldBounds?: [number, number, number, number];
  isCorridor?: boolean;
  isBalcony?: boolean;
}

export const HOSTEL_MAP_ROOMS: MapRoomDef[] = [
  // Continuous Hallway Spine + South-West Wing Branch
  {
    id: 'corridor_main',
    zone: 'hostel_interior',
    code: 'CORRIDOR',
    titleBurmese: 'အဆောင် စင်္ကြံလမ်း',
    titleLatin: 'MAIN WING CORRIDOR',
    x: 126,
    y: 234,
    w: 690,
    h: 64,
    shapePath:
      'M 126 234 L 816 234 L 816 298 L 296 298 L 296 394 L 248 394 L 248 298 L 126 298 Z',
    centerX: 528,
    centerY: 266,
    worldBounds: [-24.5, 25.5, -5.4, -2.2],
    isCorridor: true,
  },
  // West Wing (Directly adjoining west end of corridor)
  {
    id: 'west_washroom',
    zone: 'hostel_interior',
    code: 'WASHROOM',
    titleBurmese: 'အနောက်ဘက် ရေချိုးခန်း',
    titleLatin: 'WEST-WING WASHROOM',
    x: 46,
    y: 158,
    w: 80,
    h: 152,
    shapePath: 'M 46 158 L 114 158 L 114 234 L 126 234 L 126 310 L 46 310 Z',
    centerX: 84,
    centerY: 242,
    worldBounds: [-31.0, -24.5, -8.5, -2.0],
  },
  {
    id: 'stairwell',
    zone: 'hostel_interior',
    code: 'STAIRWELL',
    titleBurmese: 'အောက်ထပ် လှေကား',
    titleLatin: 'STAIRWELL & GATE',
    x: 114,
    y: 102,
    w: 67,
    h: 132,
    centerX: 147.5,
    centerY: 168,
    worldBounds: [-24.5, -20.5, -11.5, -5.4],
  },
  // North Dorms (Shared partition walls, subtle depth variation)
  {
    id: 'dorm_4f',
    zone: 'hostel_interior',
    code: '4F',
    titleBurmese: 'အခန်း ၄-F',
    titleLatin: 'DORM 4F',
    x: 181,
    y: 148,
    w: 77,
    h: 86,
    centerX: 219.5,
    centerY: 191,
    worldBounds: [-20.5, -15.5, -8.5, -5.4],
  },
  {
    id: 'dorm_4d',
    zone: 'hostel_interior',
    code: '4D',
    titleBurmese: 'အခန်း ၄-D',
    titleLatin: 'DORM 4D',
    x: 258,
    y: 156,
    w: 92,
    h: 78,
    centerX: 304,
    centerY: 195,
    worldBounds: [-14.5, -9.0, -8.5, -5.4],
  },
  {
    id: 'dorm_4a',
    zone: 'hostel_interior',
    code: '4A',
    titleBurmese: 'အခန်း ၄-A',
    titleLatin: 'DORM 4A',
    x: 350,
    y: 148,
    w: 94,
    h: 86,
    centerX: 397,
    centerY: 191,
    worldBounds: [-7.5, -1.5, -8.5, -5.4],
  },
  // South-West Wing (Connected directly off the SW hallway branch)
  {
    id: 'balcony',
    zone: 'hostel_interior',
    code: 'BALCONY',
    titleBurmese: 'အပေါ်ထပ် ဝရန်တာ',
    titleLatin: 'OVERLOOK BALCONY',
    x: 92,
    y: 298,
    w: 156,
    h: 86,
    shapePath: 'M 126 298 L 248 298 L 248 384 L 92 384 L 92 310 L 126 310 Z',
    centerX: 170,
    centerY: 344,
    isBalcony: true,
  },
  {
    id: 'room_101',
    zone: 'hostel_interior',
    code: '101',
    titleBurmese: 'အခန်း ၁၀၁',
    titleLatin: 'ROOM 101 · SEANCE',
    x: 296,
    y: 298,
    w: 120,
    h: 126,
    centerX: 356,
    centerY: 361,
  },
  // South Wing Rooms (Shared partition walls along south side of main corridor)
  {
    id: 'room4b',
    zone: 'hostel_interior',
    code: '4B',
    titleBurmese: 'အခန်း ၄-B',
    titleLatin: 'ROOM 4B',
    x: 416,
    y: 298,
    w: 104,
    h: 150,
    centerX: 468,
    centerY: 373,
    worldBounds: [-3.2, 3.2, -2.2, 4.5],
  },
  {
    id: 'dorm_4h',
    zone: 'hostel_interior',
    code: '4H',
    titleBurmese: 'အခန်း ၄-H',
    titleLatin: 'DORM 4H',
    x: 520,
    y: 298,
    w: 102,
    h: 122,
    centerX: 571,
    centerY: 359,
    worldBounds: [5.0, 11.0, -2.2, 3.5],
  },
  {
    id: 'dorm_4j',
    zone: 'hostel_interior',
    code: '4J',
    titleBurmese: 'အခန်း ၄-J',
    titleLatin: 'DORM 4J',
    x: 622,
    y: 298,
    w: 120,
    h: 128,
    centerX: 682,
    centerY: 362,
    worldBounds: [12.0, 18.0, -2.2, 3.5],
  },
  // East Wing (Caretaker, Lockers, Prayer Room)
  {
    id: 'caretaker_office',
    zone: 'hostel_interior',
    code: 'OFFICE',
    titleBurmese: 'အဆောင်မှူး ရုံးခန်း',
    titleLatin: 'CARETAKER OFFICE',
    x: 676,
    y: 130,
    w: 80,
    h: 104,
    centerX: 716,
    centerY: 182,
    worldBounds: [15.5, 21.2, -9.5, -5.4],
  },
  {
    id: 'east_lockers',
    zone: 'hostel_interior',
    code: 'LOCKERS',
    titleBurmese: 'အရှေ့ဘက် လော့ကာခန်း',
    titleLatin: 'EAST-WING LOCKERS',
    x: 756,
    y: 140,
    w: 86,
    h: 94,
    centerX: 799,
    centerY: 187,
    worldBounds: [21.2, 26.5, -9.5, -5.4],
  },
  {
    id: 'prayer_room',
    zone: 'hostel_interior',
    code: 'ALTAR',
    titleBurmese: 'ဘုရားခန်း',
    titleLatin: 'PRAYER ROOM & ALTAR',
    x: 742,
    y: 298,
    w: 112,
    h: 150,
    centerX: 798,
    centerY: 373,
    worldBounds: [21.5, 28.5, -2.2, 4.5],
  },
];

export const OUTER_GROUNDS_ROOMS: MapRoomDef[] = [
  {
    id: 'courtyard',
    zone: 'outer_grounds',
    code: 'COURTYARD',
    titleBurmese: 'အဆောင်ပြင်ပ ခြံဝင်း',
    titleLatin: 'OUTER GROUNDS COURTYARD',
    x: 236,
    y: 156,
    w: 402,
    h: 202,
    shapePath:
      'M 268 156 L 604 156 L 604 268 L 638 268 L 638 358 L 236 358 L 236 258 L 268 258 Z',
    centerX: 438,
    centerY: 262,
    isCorridor: true,
  },
  {
    id: 'banyan_well',
    zone: 'outer_grounds',
    code: 'WELLHEAD',
    titleBurmese: 'ညောင်ပင် ရေတွင်းဟောင်း',
    titleLatin: 'BANYAN WELLHEAD & WELL',
    x: 114,
    y: 118,
    w: 154,
    h: 140,
    shapePath: 'M 134 118 L 268 118 L 268 258 L 114 258 L 114 140 Z',
    centerX: 192,
    centerY: 190,
  },
  {
    id: 'subterranean_garage',
    zone: 'outer_grounds',
    code: 'GARAGE',
    titleBurmese: 'မြေအောက် စက်ဘီးဂိုဒေါင်',
    titleLatin: 'SUBTERRANEAN GARAGE',
    x: 604,
    y: 122,
    w: 178,
    h: 146,
    centerX: 693,
    centerY: 195,
  },
  {
    id: 'pathway_326',
    zone: 'outer_grounds',
    code: 'PATH 326',
    titleBurmese: 'လမ်းကြောင်း ၃၂၆',
    titleLatin: 'PATHWAY 326 · EXIT',
    x: 376,
    y: 358,
    w: 128,
    h: 116,
    centerX: 440,
    centerY: 416,
  },
];

export const ALL_MAP_ROOMS: MapRoomDef[] = [...HOSTEL_MAP_ROOMS, ...OUTER_GROUNDS_ROOMS];

/**
 * Converts Three.js world (x, z) in Room4BScene to SVG (svgX, svgY) in 900x540 viewBox.
 */
export function worldToHostelMapSvg(x: number, z: number): { svgX: number; svgY: number } {
  const clampedX = Math.max(-30, Math.min(28, x));
  const clampedZ = Math.max(-12, Math.min(5, z));
  const svgX = 50 + ((clampedX - -30) / 58) * 800;
  const svgY = 90 + ((clampedZ - -12) / 17) * 370;
  return { svgX, svgY };
}

/**
 * Resolves which map room ID contains the given 3D world position.
 */
export function resolveRoomFromWorldPos(x: number, z: number, chapter: number): string | null {
  if (chapter >= 3) {
    return 'courtyard';
  }
  for (const room of HOSTEL_MAP_ROOMS) {
    if (!room.worldBounds) continue;
    const [minX, maxX, minZ, maxZ] = room.worldBounds;
    if (x >= minX && x <= maxX && z >= minZ && z <= maxZ) {
      return room.id;
    }
  }
  return null;
}

/**
 * Maps 2D Visual Novel scene IDs / Phase 3 locations to map rooms.
 */
export const VN_SCENE_TO_MAP_ROOM: Record<string, { zone: MapZoneId; roomId: string }> = {
  room_4b_main: { zone: 'hostel_interior', roomId: 'room4b' },
  hallway_threshold: { zone: 'hostel_interior', roomId: 'corridor_main' },
  west_wing_washroom: { zone: 'hostel_interior', roomId: 'west_washroom' },
  stairwell_gate: { zone: 'hostel_interior', roomId: 'stairwell' },
  east_wing_lockers: { zone: 'hostel_interior', roomId: 'east_lockers' },
  caretaker_office: { zone: 'hostel_interior', roomId: 'caretaker_office' },
  prayer_room_altar: { zone: 'hostel_interior', roomId: 'prayer_room' },
  overlook_balcony: { zone: 'hostel_interior', roomId: 'balcony' },
  room_101_seance: { zone: 'hostel_interior', roomId: 'room_101' },
  outer_grounds_courtyard: { zone: 'outer_grounds', roomId: 'courtyard' },
  banyan_wellhead: { zone: 'outer_grounds', roomId: 'banyan_well' },
  subterranean_garage: { zone: 'outer_grounds', roomId: 'subterranean_garage' },
  pathway_326: { zone: 'outer_grounds', roomId: 'pathway_326' },
};
