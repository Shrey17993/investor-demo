import { FloorLayout, BuildingRoom } from '@/types';
import { FLOOR_HEIGHT_CONST, FLOORS_COUNT, BUILDING_WIDTH, BUILDING_DEPTH } from '@/store/useTelemetryStore';

const FH = FLOOR_HEIGHT_CONST;
const NF = FLOORS_COUNT;
const BW = BUILDING_WIDTH;
const BD = BUILDING_DEPTH;

const leftWing = (x: number) => -BW / 2 + 1.5 + x;
const rightWing = (x: number) => BW / 2 - 1.5 - x;

function room(
  id: string, name: string, type: BuildingRoom['type'],
  x: number, z: number, w: number, d: number,
  floor: number, opts?: Partial<BuildingRoom>
): BuildingRoom {
  return {
    id: `${id}-f${floor}`,
    name, type,
    position: [x, floor * FH + FH / 2, z],
    size: [w, FH - 0.3, d],
    floor,
    hasLight: true,
    ...opts,
  };
}

export const FLOOR_LAYOUTS: FloorLayout[] = [
  // ─── Basement (Floor 0) ───
  {
    floor: 0, name: 'Basement Parking', height: FH,
    rooms: [
      room('park-ent', 'Parking Entrance', 'parking', 0, -BD / 2 + 2, 8, 4, 0, { color: '#1a2a3a', hasLight: false }),
      room('park-1', 'Parking A', 'parking', -6, 0, 8, 16, 0, { color: '#1a2a3a', hasLight: false }),
      room('park-2', 'Parking B', 'parking', 6, 0, 8, 16, 0, { color: '#1a2a3a', hasLight: false }),
      room('park-3', 'Parking C', 'parking', 0, 6, 14, 6, 0, { color: '#1a2a3a', hasLight: false }),
      room('elec-main', 'Main Electrical', 'electrical', 10, -8, 3.5, 3.5, 0, { color: '#442200', lightColor: '#ff6600' }),
      room('stair-b1', 'Staircase B1', 'staircase', -11, 9, 2.5, 2.5, 0, { color: '#1e3550' }),
    ],
  },

  // ─── Ground Floor (Floor 1) - Lobby + Reception ───
  {
    floor: 1, name: 'Ground Floor - Lobby', height: FH,
    rooms: [
      room('lobby', 'Main Lobby', 'lobby', 0, 0, 12, 10, 1, { color: '#0a2040', lightColor: '#88aaff' }),
      room('reception', 'Reception', 'reception', -8, -6, 5, 4, 1, { color: '#0a2550', lightColor: '#6699ff' }),
      room('waiting', 'Waiting Area', 'meeting', 8, -6, 5, 4, 1, { color: '#0a2040' }),
      room('sec-desk', 'Security Desk', 'reception', 0, -9, 4, 2, 1, { color: '#112244', lightColor: '#4488ff' }),
      room('cafe', 'Cafeteria', 'cafeteria', -6, 6, 8, 6, 1, { color: '#1a3040', lightColor: '#ffcc44', hasLight: true }),
      room('stair-g', 'Staircase G', 'staircase', -11, 9, 2.5, 2.5, 1, { color: '#1e3550' }),
      room('elev-g', 'Elevator Lobby G', 'elevator', 0, 9, 4, 3, 1, { color: '#1a3060', lightColor: '#4488ff' }),
      // AHU room
      room('ahu-g', 'AHU Room', 'ahu', 11, -8, 3, 4, 1, { color: '#003366', lightColor: '#00aaff' }),
    ],
  },

  // ─── Floor 2 - Server + IT ───
  {
    floor: 2, name: 'IT & Server Floor', height: FH,
    rooms: [
      room('server-main', 'Main Server Room', 'server', 0, 0, 10, 8, 2, { color: '#330000', lightColor: '#ff2200' }),
      room('server-backup', 'Backup Server', 'server', -8, -4, 4, 4, 2, { color: '#330000', lightColor: '#ff4400' }),
      room('network', 'Network Operations', 'office', 8, -4, 5, 4, 2, { color: '#0a2040' }),
      room('it-office', 'IT Office', 'office', 0, 8, 8, 4, 2, { color: '#0a2040' }),
      room('stair-2', 'Staircase', 'staircase', -11, 9, 2.5, 2.5, 2, { color: '#1e3550' }),
      room('elec-2', 'Electrical Room', 'electrical', 10, 7, 3.5, 3.5, 2, { color: '#442200', lightColor: '#ff6600' }),
    ],
  },

  // ─── Floor 3 - Open Office ───
  // ─── Floor 4 - Open Office ───
  // ─── Floor 5 - Open Office (named floors for variety) ───
  // ─── Floor 6 - Executive Floor ───
  // ─── Floor 7 - Open Office ───
  // ─── Floor 8 - Open Office ───
  // ─── Floor 9 - Meeting Floor ───
  // ─── Floor 10 - Open Office ───
  // ─── Floor 11 - Executive (where HVAC waste demo is) ───
  // ─── Floor 12 - Rooftop ───
];

function standardOfficeFloor(floor: number, name: string, isExecutive: boolean = false): FloorLayout {
  const rooms: BuildingRoom[] = [
    // Left wing - conference rooms
    room(`conf-a-${floor}`, 'Conference A', 'conference', leftWing(0), -6, 6, 5, floor,
      { color: isExecutive ? '#1a4080' : '#0a2040', lightColor: '#4488ff', occupancy: 8, capacity: 12 }),
    room(`conf-b-${floor}`, 'Conference B', 'conference', leftWing(7), -6, 5, 5, floor,
      { color: '#0a2040', lightColor: '#4488ff', occupancy: 4, capacity: 8 }),
    room(`conf-c-${floor}`, 'Meeting C', 'meeting', leftWing(0), 1, 3.5, 4, floor,
      { color: '#0a1a30', lightColor: '#4488ff', occupancy: 2, capacity: 6 }),

    // Right wing - private offices / cabins
    room(`cabin-1-${floor}`, isExecutive ? 'CEO Office' : 'Cabin 1', isExecutive ? 'ceo_office' : 'office', rightWing(0), -6, 4, 5, floor,
      { color: isExecutive ? '#1a4a60' : '#0a2550', lightColor: '#6699ff' }),
    room(`cabin-2-${floor}`, isExecutive ? 'VP Office' : 'Cabin 2', 'office', rightWing(5), -6, 4, 5, floor,
      { color: '#0a2550', lightColor: '#6699ff' }),

    // Open workstations (center area)
    room(`ws-1-${floor}`, 'Workstations A', 'workstation', -6, 1, 6, 6, floor, { color: '#0a1828' }),
    room(`ws-2-${floor}`, 'Workstations B', 'workstation', 1, 1, 6, 6, floor, { color: '#0a1828' }),

    // Breakout
    room(`break-${floor}`, 'Break Room', 'breakroom', rightWing(0), 6, 4, 4, floor, { color: '#1a3040', lightColor: '#ffcc44' }),

    // Washrooms
    room(`wash-m-${floor}`, 'Washroom Men', 'washroom', leftWing(0), 8, 4, 3, floor, { color: '#0a1a28' }),
    room(`wash-f-${floor}`, 'Washroom Women', 'washroom', leftWing(5), 8, 4, 3, floor, { color: '#0a1a28' }),

    // Staircase
    room(`stair-${floor}`, 'Staircase', 'staircase', -11, 9, 2.5, 2.5, floor, { color: '#1e3550' }),
    room(`elev-${floor}`, 'Elevator Lobby', 'elevator', 0, 9, 4, 3, floor, { color: '#1a3060', lightColor: '#4488ff' }),

    // AHU
    room(`ahu-${floor}`, 'AHU', 'ahu', 11, -8, 3, 4, floor, { color: '#003366', lightColor: '#00aaff' }),
  ];

  return { floor, name, height: FH, rooms };
}

// Generate floors 3-12
for (let f = 3; f <= 12; f++) {
  let name: string;
  let isExec = false;
  if (f === 6) { name = 'Executive Floor'; isExec = true; }
  else if (f === 9) { name = 'Meeting Floor'; }
  else if (f === 11) { name = 'Executive - Zone B'; isExec = true; }
  else if (f === 12) { name = 'Rooftop Terrace'; }
  else { name = `Floor ${f} - Open Office`; }

  if (f === 12) {
    // Rooftop
    FLOOR_LAYOUTS.push({
      floor: f, name, height: FH,
      rooms: [
        room('roof', 'Rooftop Terrace', 'storage', 0, 0, 16, 14, f, { color: '#0a1520', hasLight: false }),
        room('ahu-roof', 'AHU Rooftop', 'ahu', -8, 4, 6, 6, f, { color: '#003366', lightColor: '#00aaff' }),
        room('chiller', 'Chiller Plant', 'ahu', 6, 4, 6, 6, f, { color: '#003366', lightColor: '#00aaff' }),
        room('stair-r', 'Staircase', 'staircase', -11, 9, 2.5, 2.5, f, { color: '#1e3550' }),
      ],
    });
  } else {
    FLOOR_LAYOUTS.push(standardOfficeFloor(f, name, isExec));
  }
}

export function getRoomByPosition(floor: number, x: number, z: number): BuildingRoom | undefined {
  const layout = FLOOR_LAYOUTS.find(l => l.floor === floor);
  if (!layout) return undefined;
  return layout.rooms.find(r => {
    const halfW = r.size[0] / 2;
    const halfD = r.size[2] / 2;
    return Math.abs(r.position[0] - x) < halfW && Math.abs(r.position[2] - z) < halfD;
  });
}

export function getFloorsWithType(type: BuildingRoom['type']): { floor: number; rooms: BuildingRoom[] }[] {
  return FLOOR_LAYOUTS
    .map(l => ({ floor: l.floor, rooms: l.rooms.filter(r => r.type === type) }))
    .filter(x => x.rooms.length > 0);
}
