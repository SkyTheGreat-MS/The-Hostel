export type MapZoneId = 'hostel_interior' | 'outer_grounds';

export interface MapRoomDef {
  id: string;
  zone: MapZoneId;
  code: string;
  titleBurmese: string;
  titleLatin: string;
  /** SVG polygon/rect bounds in 900x540 viewBox */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Center marker position for 2D VN mode */
  centerX: number;
  centerY: number;
  /** Optional 3D world-space bounding box [minX, maxX, minZ, maxZ] */
  worldBounds?: [number, number, number, number];
  isCorridor?: boolean;
}

export const HOSTEL_MAP_ROOMS: MapRoomDef[] = [
  // Central Spine Corridor
  {
    id: 'corridor_main',
    zone: 'hostel_interior',
    code: 'CORRIDOR',
    titleBurmese: 'အဆောင် စင်္ကြံလမ်း',
    titleLatin: 'MAIN WING CORRIDOR',
    x: 110,
    y: 225,
    w: 690,
    h: 58,
    centerX: 455,
    centerY: 254,
    worldBounds: [-24.5, 25.5, -5.4, -2.2],
    isCorridor: true,
  },
  // West Wing
  {
    id: 'west_washroom',
    zone: 'hostel_interior',
    code: 'WASHROOM',
    titleBurmese: 'အနောက်ဘက် ရေချိုးခန်း',
    titleLatin: 'WEST-WING WASHROOM',
    x: 42,
    y: 165,
    w: 72,
    h: 118,
    centerX: 78,
    centerY: 224,
    worldBounds: [-31.0, -24.5, -8.5, -2.0],
  },
  {
    id: 'stairwell',
    zone: 'hostel_interior',
    code: 'STAIRWELL',
    titleBurmese: 'အောက်ထပ် လှေကား',
    titleLatin: 'STAIRWELL & GATE',
    x: 118,
    y: 120,
    w: 70,
    h: 105,
    centerX: 153,
    centerY: 172,
    worldBounds: [-24.5, -20.5, -11.5, -5.4],
  },
  // North Dorms (West -> East)
  {
    id: 'dorm_4f',
    zone: 'hostel_interior',
    code: '4F',
    titleBurmese: 'အခန်း ၄-F',
    titleLatin: 'DORM 4F',
    x: 196,
    y: 135,
    w: 78,
    h: 90,
    centerX: 235,
    centerY: 180,
    worldBounds: [-20.5, -15.5, -8.5, -5.4],
  },
  {
    id: 'dorm_4d',
    zone: 'hostel_interior',
    code: '4D',
    titleBurmese: 'အခန်း ၄-D',
    titleLatin: 'DORM 4D',
    x: 292,
    y: 135,
    w: 78,
    h: 90,
    centerX: 331,
    centerY: 180,
    worldBounds: [-14.5, -9.0, -8.5, -5.4],
  },
  {
    id: 'dorm_4a',
    zone: 'hostel_interior',
    code: '4A',
    titleBurmese: 'အခန်း ၄-A',
    titleLatin: 'DORM 4A',
    x: 388,
    y: 135,
    w: 78,
    h: 90,
    centerX: 427,
    centerY: 180,
    worldBounds: [-7.5, -1.5, -8.5, -5.4],
  },
  // Room 4B (Starting Room - South Side)
  {
    id: 'room4b',
    zone: 'hostel_interior',
    code: '4B',
    titleBurmese: 'အခန်း ၄-B',
    titleLatin: 'ROOM 4B',
    x: 424,
    y: 283,
    w: 94,
    h: 112,
    centerX: 471,
    centerY: 339,
    worldBounds: [-3.2, 3.2, -2.2, 4.5],
  },
  // South Dorms (East of 4B)
  {
    id: 'dorm_4h',
    zone: 'hostel_interior',
    code: '4H',
    titleBurmese: 'အခန်း ၄-H',
    titleLatin: 'DORM 4H',
    x: 534,
    y: 283,
    w: 78,
    h: 92,
    centerX: 573,
    centerY: 329,
    worldBounds: [5.0, 11.0, -2.2, 3.5],
  },
  {
    id: 'dorm_4j',
    zone: 'hostel_interior',
    code: '4J',
    titleBurmese: 'အခန်း ၄-J',
    titleLatin: 'DORM 4J',
    x: 626,
    y: 283,
    w: 78,
    h: 92,
    centerX: 665,
    centerY: 329,
    worldBounds: [12.0, 18.0, -2.2, 3.5],
  },
  // East Wing (Caretaker, Lockers, Prayer Room, Balcony, Room 101)
  {
    id: 'caretaker_office',
    zone: 'hostel_interior',
    code: 'OFFICE',
    titleBurmese: 'အဆောင်မှူး ရုံးခန်း',
    titleLatin: 'CARETAKER OFFICE',
    x: 654,
    y: 120,
    w: 88,
    h: 105,
    centerX: 698,
    centerY: 172,
    worldBounds: [15.5, 21.2, -9.5, -5.4],
  },
  {
    id: 'east_lockers',
    zone: 'hostel_interior',
    code: 'LOCKERS',
    titleBurmese: 'အရှေ့ဘက် လော့ကာခန်း',
    titleLatin: 'EAST-WING LOCKERS',
    x: 748,
    y: 120,
    w: 88,
    h: 105,
    centerX: 792,
    centerY: 172,
    worldBounds: [21.2, 26.5, -9.5, -5.4],
  },
  {
    id: 'prayer_room',
    zone: 'hostel_interior',
    code: 'ALTAR',
    titleBurmese: 'ဘုရားခန်း',
    titleLatin: 'PRAYER ROOM & ALTAR',
    x: 734,
    y: 283,
    w: 102,
    h: 112,
    centerX: 785,
    centerY: 339,
    worldBounds: [21.5, 28.5, -2.2, 4.5],
  },
  {
    id: 'balcony',
    zone: 'hostel_interior',
    code: 'BALCONY',
    titleBurmese: 'အပေါ်ထပ် ဝရန်တာ',
    titleLatin: 'OVERLOOK BALCONY',
    x: 118,
    y: 380,
    w: 165,
    h: 72,
    centerX: 200,
    centerY: 416,
  },
  {
    id: 'room_101',
    zone: 'hostel_interior',
    code: '101',
    titleBurmese: 'အခန်း ၁၀၁',
    titleLatin: 'ROOM 101 · SEANCE',
    x: 298,
    y: 396,
    w: 104,
    h: 76,
    centerX: 350,
    centerY: 434,
  },
];

export const OUTER_GROUNDS_ROOMS: MapRoomDef[] = [
  {
    id: 'courtyard',
    zone: 'outer_grounds',
    code: 'COURTYARD',
    titleBurmese: 'အဆောင်ပြင်ပ ခြံဝင်း',
    titleLatin: 'OUTER GROUNDS COURTYARD',
    x: 250,
    y: 195,
    w: 390,
    h: 150,
    centerX: 445,
    centerY: 270,
    isCorridor: true,
  },
  {
    id: 'banyan_well',
    zone: 'outer_grounds',
    code: 'WELLHEAD',
    titleBurmese: 'ညောင်ပင် ရေတွင်းဟောင်း',
    titleLatin: 'BANYAN WELLHEAD & WELL',
    x: 110,
    y: 120,
    w: 155,
    h: 135,
    centerX: 187,
    centerY: 187,
  },
  {
    id: 'subterranean_garage',
    zone: 'outer_grounds',
    code: 'GARAGE',
    titleBurmese: 'မြေအောက် စက်ဘီးဂိုဒေါင်',
    titleLatin: 'SUBTERRANEAN GARAGE',
    x: 615,
    y: 120,
    w: 175,
    h: 145,
    centerX: 702,
    centerY: 192,
  },
  {
    id: 'pathway_326',
    zone: 'outer_grounds',
    code: 'PATH 326',
    titleBurmese: 'လမ်းကြောင်း ၃၂၆',
    titleLatin: 'PATHWAY 326 · EXIT',
    x: 365,
    y: 385,
    w: 170,
    h: 95,
    centerX: 450,
    centerY: 432,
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
