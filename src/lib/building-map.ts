// Layout of the 3D building map on the landlord dashboard. Pure functions, no React.
// Check: node --experimental-strip-types heyroom-fe/scripts/check-building-map.mts
//
// Axes: x runs along the front of the house, y from the back wall to the front, z up.
// ponytail: HeyRoom does not store where a room sits on its floor, so rooms are placed in name order,
// one row up to MAX_SINGLE_ROW rooms and two facing rows above that. Real floor plans need stored positions.

export interface MapRoom {
  id: string;
  property_id: string;
  building_id?: string | null;
  name: string;
  code: string;
  floor: number | null;
  status: string;
}

export interface MapBlock<R extends MapRoom> {
  key: string;
  propertyId: string;
  buildingId: string | null;
  rooms: R[];
}

export interface MapFloor<R extends MapRoom> {
  /** null = rooms saved without a floor. */
  floor: number | null;
  rooms: R[];
}

export interface PlacedRoom<R extends MapRoom> {
  room: R;
  col: number;
  /** 0 = back row, 1 = front row. */
  row: number;
}

export interface MapLevel<R extends MapRoom> extends MapFloor<R> {
  /** 0 = lowest drawn level. */
  level: number;
  placed: PlacedRoom<R>[];
}

export interface Box {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  z0: number;
  z1: number;
}

export type Point = [number, number];

export const ROOM_WIDTH = 1.15;
export const ROOM_DEPTH = 1.5;
export const CORRIDOR = 0.55;
export const FLOOR_HEIGHT = 0.95;
export const SLAB = 0.1;
export const MAX_SINGLE_ROW = 5;
const UNIT = 60;

export function compareRoomNames(left: MapRoom, right: MapRoom) {
  return `${left.name} ${left.code}`.localeCompare(`${right.name} ${right.code}`, "vi", {
    numeric: true,
    sensitivity: "base",
  });
}

/** One drawing per building; a property without buildings is one drawing. */
export function groupBlocks<R extends MapRoom>(rooms: R[]): MapBlock<R>[] {
  const blocks = new Map<string, MapBlock<R>>();
  for (const room of rooms) {
    const buildingId = room.building_id ?? null;
    const key = `${room.property_id}:${buildingId ?? ""}`;
    const block = blocks.get(key) ?? {
      key,
      propertyId: room.property_id,
      buildingId,
      rooms: [],
    };
    block.rooms.push(room);
    blocks.set(key, block);
  }
  return [...blocks.values()];
}

export interface RoomDebt {
  amount: number;
  /** At least one bill is due today or late and the tenant has not reported a transfer for it. */
  due: boolean;
}

/** Unpaid bills added up per room. */
export function debtByRoom(
  bills: { room_id: string; remaining_amount: number; state: string }[],
): Map<string, RoomDebt> {
  const debts = new Map<string, RoomDebt>();
  for (const bill of bills) {
    const debt = debts.get(bill.room_id) ?? { amount: 0, due: false };
    debts.set(bill.room_id, {
      amount: debt.amount + bill.remaining_amount,
      due: debt.due || bill.state === "OVERDUE" || bill.state === "DUE_TODAY",
    });
  }
  return debts;
}

/**
 * Colour key of a room, null = greyed out by the filter. Debt covers the room status, except for a vacant
 * room (a former tenant's bill): the landlord still has to see that it is free.
 */
export function paintKey(
  status: string,
  debt: RoomDebt | undefined,
  filter: string | null,
): string | null {
  const owed = debt ? (debt.due ? "UNPAID" : "UNPAID_LATER") : null;
  if (filter === "UNPAID") return owed;
  if (filter) return status === filter ? status : null;
  return owed && status !== "VACANT" ? owed : status;
}

/** Floors from the lowest up; rooms without a floor come last. */
export function groupFloors<R extends MapRoom>(rooms: R[]): MapFloor<R>[] {
  const floors = new Map<number | null, R[]>();
  for (const room of rooms) {
    const floor = room.floor ?? null;
    floors.set(floor, [...(floors.get(floor) ?? []), room]);
  }
  return [...floors.entries()]
    .sort(([a], [b]) => (a === null ? 1 : b === null ? -1 : a - b))
    .map(([floor, list]) => ({ floor, rooms: list.sort(compareRoomNames) }));
}

/**
 * Levels to draw and the size of the house. Rooms without a floor are drawn only when no room has one;
 * otherwise they stay in the floor list, because the map cannot know where they are.
 */
export function layoutBlock<R extends MapRoom>(rooms: R[]) {
  const floors = groupFloors(rooms);
  const known = floors.filter((entry) => entry.floor !== null);
  const drawn = known.length ? known : floors;
  const most = Math.max(1, ...drawn.map((entry) => entry.rooms.length));
  const rows = most > MAX_SINGLE_ROW ? 2 : 1;
  const cols = Math.ceil(most / rows);
  const levels: MapLevel<R>[] = drawn.map((entry, level) => ({
    ...entry,
    level,
    placed: entry.rooms
      .map((room, index) => ({
        room,
        col: index % cols,
        row: rows === 1 || index < cols ? 1 : 0,
      }))
      // Far rooms first, so near rooms cover them.
      .sort((a, b) => a.row - b.row || a.col - b.col),
  }));
  return {
    floors,
    levels,
    rows,
    cols,
    width: cols * ROOM_WIDTH,
    depth: rows === 2 ? ROOM_DEPTH * 2 + CORRIDOR : ROOM_DEPTH,
  };
}

export function roomBox(
  placed: { col: number; row: number },
  rows: number,
  level: number,
): Box {
  const y0 = rows === 2 && placed.row === 1 ? ROOM_DEPTH + CORRIDOR : 0;
  const z0 = level * FLOOR_HEIGHT + SLAB;
  return {
    x0: placed.col * ROOM_WIDTH,
    x1: (placed.col + 1) * ROOM_WIDTH,
    y0,
    y1: y0 + ROOM_DEPTH,
    z0,
    z1: z0 + FLOOR_HEIGHT - SLAB,
  };
}

/** Isometric projection to SVG units. */
export function project(x: number, y: number, z: number): Point {
  return [
    Math.round((x - y) * 0.866 * UNIT * 10) / 10,
    Math.round(((x + y) * 0.5 - z) * UNIT * 10) / 10,
  ];
}

/** The three visible faces of a box. */
export function boxFaces({ x0, x1, y0, y1, z0, z1 }: Box) {
  return {
    top: [project(x0, y0, z1), project(x1, y0, z1), project(x1, y1, z1), project(x0, y1, z1)],
    front: [
      project(x0, y1, z1),
      project(x1, y1, z1),
      project(x1, y1, z0),
      project(x0, y1, z0),
    ],
    side: [project(x1, y1, z1), project(x1, y0, z1), project(x1, y0, z0), project(x1, y1, z0)],
  };
}

/** A rectangle on the front or side face; u and v go from 0 to 1, v up from the floor. */
export function facePanel(
  box: Box,
  face: "front" | "side",
  [u0, u1]: Point,
  [v0, v1]: Point,
): Point[] {
  const at = (u: number, v: number) => {
    const z = box.z0 + v * (box.z1 - box.z0);
    return face === "front"
      ? project(box.x0 + u * (box.x1 - box.x0), box.y1, z)
      : project(box.x1, box.y1 - u * (box.y1 - box.y0), z);
  };
  return [at(u0, v1), at(u1, v1), at(u1, v0), at(u0, v0)];
}

export const toPoints = (points: Point[]) => points.map((point) => point.join(",")).join(" ");

/** "Phòng A201" → "A201"; names without a number stay whole. */
export function shortRoomName(name: string) {
  const last = name.trim().split(/\s+/).at(-1) ?? "";
  const label = /\d/.test(last) ? last : name.trim();
  return label.length > 8 ? `${label.slice(0, 7)}…` : label;
}
