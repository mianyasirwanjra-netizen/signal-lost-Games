import {
  Direction,
  LevelDefinition,
  RotationSteps,
  TileDefinition,
  TileState,
  TileType,
} from '../types/game';

export const GRID_SIZE = 5;

const DIR_DELTAS: Record<Direction, [number, number]> = {
  0: [-1, 0], // North
  1: [0, 1], // East
  2: [1, 0], // South
  3: [0, -1], // West
};

const BASE_PORTS_BY_TYPE: Record<TileType, Direction[]> = {
  EMPTY: [],
  OBSTACLE: [],
  STRAIGHT: [0, 2], // N - S
  BEND: [0, 1], // N - E
  TEE: [0, 1, 2], // N - E - S
  CROSS: [0, 1, 2, 3], // N - E - S - W
  SOURCE: [1],
  BEACON: [3],
};

function opposite(dir: Direction): Direction {
  return ((dir + 2) % 4) as Direction;
}

export function getRotatedPorts(basePorts: Direction[], rotation: RotationSteps): Direction[] {
  return basePorts.map((dir) => ((dir + rotation) % 4) as Direction);
}

export function isOrientationEquivalent(
  type: TileType,
  rotA: RotationSteps,
  rotB: RotationSteps,
  basePorts?: Direction[]
): boolean {
  if (type === 'STRAIGHT') {
    return rotA % 2 === rotB % 2;
  }
  if (type === 'CROSS' || type === 'EMPTY' || type === 'OBSTACLE') {
    return true;
  }
  const portsA = getRotatedPorts(basePorts ?? BASE_PORTS_BY_TYPE[type], rotA).sort().join(',');
  const portsB = getRotatedPorts(basePorts ?? BASE_PORTS_BY_TYPE[type], rotB).sort().join(',');
  return portsA === portsB;
}

// Concise tile builders for clean, readable handcrafted level blueprints
const _ = (): TileDefinition => ({ type: 'EMPTY', solvedRotation: 0 });
const X = (): TileDefinition => ({ type: 'OBSTACLE', solvedRotation: 0 });
const S = (solvedRotation: RotationSteps, scrambleOffset: RotationSteps = 0, critical = true): TileDefinition => ({
  type: 'STRAIGHT',
  solvedRotation,
  scrambleOffset,
  critical,
});
const L = (solvedRotation: RotationSteps, scrambleOffset: RotationSteps = 0, critical = true): TileDefinition => ({
  type: 'BEND',
  solvedRotation,
  scrambleOffset,
  critical,
});
const T = (solvedRotation: RotationSteps, scrambleOffset: RotationSteps = 0, critical = true): TileDefinition => ({
  type: 'TEE',
  solvedRotation,
  scrambleOffset,
  critical,
});
const C = (critical = true): TileDefinition => ({
  type: 'CROSS',
  solvedRotation: 0,
  scrambleOffset: 0,
  critical,
});
const SRC = (ports: Direction[]): TileDefinition => ({
  type: 'SOURCE',
  solvedRotation: 0,
  basePorts: ports,
  critical: true,
});
const BCN = (ports: Direction[]): TileDefinition => ({
  type: 'BEACON',
  solvedRotation: 0,
  basePorts: ports,
  critical: true,
});

/**
 * 5 Handcrafted, Guaranteed-Solvable Levels
 * Every level is defined in its exact SOLVED orientation first.
 * Scramble offsets rotate tiles away from solved deterministically so every
 * level starts unsolved and requires meaningful circuit alignment.
 */
export const LEVELS: LevelDefinition[] = [
  {
    id: 1,
    sectorName: 'SOLAR ARRAY',
    subtitle: 'Route primary power to the aft receiver beacon.',
    distressLog: 'Telemetry online. Solar array aligned.',
    drainPerMove: 2.0,
    drainPerSecond: 0.35,
    grid: [
      // (0,0) SRC[E] -> (0,1) S[E,W] -> (0,2) L[S,W]
      [SRC([1]), S(1, 1), L(2, 1), _(), _()],
      // (1,2) S[N,S]
      [X(), _(), S(0, 1), _(), _()],
      // (2,2) L[N,E] -> (2,3) S[E,W] -> (2,4) L[S,W]
      [_(), _(), L(0, 2), S(1, 1), L(2, 3)],
      // (3,4) S[N,S]
      [_(), _(), X(), _(), S(0, 1)],
      // (4,4) BCN[N]
      [_(), _(), _(), _(), BCN([0])],
    ],
  },
  {
    id: 2,
    sectorName: 'THERMAL SHIELD',
    subtitle: 'Split the bus line to energize both thermal beacons.',
    distressLog: 'Thermal shield stabilized.',
    drainPerMove: 2.0,
    drainPerSecond: 0.42,
    grid: [
      [ _(), _(), X(), L(1, 2, false), _() ],
      // Upper branch: (1,2) L[E,S] -> (1,3) S[E,W] -> (1,4) BCN[W]
      [ _(), S(0, 1, false), L(1, 2), S(1, 1), BCN([3]) ],
      // Source line: (2,0) SRC[E] -> (2,1) S[E,W] -> (2,2) T[N,S,W]
      [ SRC([1]), S(1, 1), T(2, 2), X(), _() ],
      // Lower branch: (3,2) L[N,E] -> (3,3) L[S,W]
      [ _(), L(0, 2, false), L(0, 3), L(2, 1), _() ],
      // -> (4,3) L[N,E] -> (4,4) BCN[W]
      [ _(), X(), S(1, 1, false), L(0, 2), BCN([3]) ],
    ],
  },
  {
    id: 3,
    sectorName: 'RELAY BUFFER',
    subtitle: 'Bridge the damaged bulkhead using the central relay cross.',
    distressLog: 'Relay buffer purged. Noise dropping.',
    drainPerMove: 1.85,
    drainPerSecond: 0.48,
    grid: [
      // Upper branch from cross -> (1,2) S[N,S] -> (0,2) L[E,S] -> (0,3) S[E,W] -> (0,4) BCN[W]
      [ X(), L(1, 3, false), L(1, 2), S(1, 1), BCN([3]) ],
      [ X(), S(0, 1, false), S(0, 1), L(2, 1, false), X() ],
      // (2,1) L[E,S] -> (2,2) CROSS -> (2,3) S[E,W] -> (2,4) L[S,W]
      [ _(), L(1, 3), C(true), S(1, 1), L(2, 1) ],
      // (3,0) L[E,S] -> (3,1) T[N,E,W] -> (3,2) T[N,E,W] -> (3,3) T[E,S,W] -> (3,4) L[N,W]
      [ L(1, 2), T(3, 1), T(3, 2), T(1, 3), L(3, 2) ],
      // (4,0) SRC[N] and (4,3) BCN[N]
      [ SRC([0]), L(0, 2, false), X(), BCN([0]), L(3, 1, false) ],
    ],
  },
  {
    id: 4,
    sectorName: 'CARRIER LOCK',
    subtitle: 'Distribute tri-vector power from the central reactor core.',
    distressLog: 'Deep-space carrier locked.',
    drainPerMove: 1.75,
    drainPerSecond: 0.52,
    grid: [
      // Beacon 1 (0,0)[S] | Beacon 2 (0,4)[W] via (0,3) L[E,S]
      [ BCN([2]), X(), X(), L(1, 3), BCN([3]) ],
      // Left: (1,0) L[N,E] <- (1,1) L[S,W] | North: (1,2) L[E,S] -> (1,3) L[W,N]
      [ L(0, 2), L(2, 1), L(1, 2), L(3, 1), L(2, 2, false) ],
      // West: (2,1) L[N,E] <- (2,2) SRC[N,E,W] -> (2,3) S[E,W] -> (2,4) L[S,W]
      [ L(1, 3, false), L(0, 3), SRC([0, 1, 3]), S(1, 1), L(2, 1) ],
      // East down: (3,4) S[N,S]
      [ X(), S(0, 1, false), X(), L(0, 2, false), S(0, 1) ],
      // Beacon 3 (4,2)[E] <- (4,3) S[E,W] <- (4,4) L[W,N]
      [ X(), S(1, 1, false), BCN([1]), S(1, 1), L(3, 2) ],
    ],
  },
  {
    id: 5,
    sectorName: 'CORE UPLINK',
    subtitle: 'Synchronize all four perimeter uplink beacons before blackout.',
    distressLog: 'Uplink established. Transmission clear.',
    drainPerMove: 1.6,
    drainPerSecond: 0.56,
    grid: [
      // BCN 1 (0,0)[E] <- (0,1) L[S,W] | BCN 2 (0,4)[S]
      [ BCN([1]), L(2, 1), X(), L(1, 3, false), BCN([2]) ],
      // N from SRC -> (1,2) T[E,S,W] -> W (1,1) L[N,E] -> (0,1) | E (1,3) S[E,W] -> (1,4) L[N,W] -> (0,4)
      [ X(), L(0, 2), T(1, 3), S(1, 1), L(3, 1) ],
      // W from SRC -> (2,1) L[E,S] | SRC (2,2)[N,E,S,W] | E -> (2,3) L[S,W]
      [ L(1, 2, false), L(1, 3), SRC([0, 1, 2, 3]), L(2, 1), X() ],
      // (3,0) L[E,S] <- (3,1) L[N,W] | S -> (3,2) L[N,E] -> (3,3) T[N,S,W]
      [ L(1, 2), L(3, 1), L(0, 2), T(2, 1), X() ],
      // BCN 4 (4,0)[N] | (4,3) L[N,E] -> BCN 3 (4,4)[W]
      [ BCN([0]), S(1, 1, false), X(), L(0, 3), BCN([3]) ],
    ],
  },
];

/**
 * Builds the live board state for a given level using its deterministic scramble.
 * Guarantees that at least one critical tile starts misaligned (never solved on load).
 */
export function instantiateLevel(level: LevelDefinition): TileState[][] {
  const board: TileState[][] = level.grid.map((row, r) =>
    row.map((def, c) => {
      const basePorts = def.basePorts ? [...def.basePorts] : [...BASE_PORTS_BY_TYPE[def.type]];
      const rotatable =
        def.type === 'STRAIGHT' || def.type === 'BEND' || def.type === 'TEE';
      const rawOffset = rotatable ? (def.scrambleOffset ?? 0) : 0;
      const rotation = (((def.solvedRotation + rawOffset) % 4) + 4) % 4 as RotationSteps;
      const visualRotation = rotation * 90;

      return {
        id: `${level.id}-${r}-${c}`,
        row: r,
        col: c,
        type: def.type,
        basePorts,
        solvedRotation: def.solvedRotation,
        rotation,
        visualRotation,
        rotatable,
        powered: false,
        powerDistance: -1,
        critical: def.critical !== false && def.type !== 'EMPTY' && def.type !== 'OBSTACLE',
        isOptional: def.critical === false,
      };
    })
  );

  // Run initial power check
  const { board: poweredBoard, allBeaconsPowered } = propagatePower(board);

  // Safety guard: if scramble ever accidentally started solved, rotate first critical rotatable tile
  if (allBeaconsPowered) {
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        const tile = poweredBoard[r][c];
        if (tile.rotatable && tile.critical) {
          tile.rotation = ((tile.rotation + 1) % 4) as RotationSteps;
          tile.visualRotation = tile.rotation * 90;
          return propagatePower(poweredBoard).board;
        }
      }
    }
  }

  return poweredBoard;
}

export interface PowerPropagationResult {
  board: TileState[][];
  poweredBeaconCount: number;
  totalBeaconCount: number;
  newlyPoweredBeaconIds: string[];
  allBeaconsPowered: boolean;
  poweredTileCount: number;
}

/**
 * Performs BFS power propagation from every SOURCE tile through matching bidirectional ports.
 * Returns updated board copy and beacon telemetry.
 */
export function propagatePower(
  board: TileState[][],
  previousPoweredBeacons?: Set<string>
): PowerPropagationResult {
  const rows = board.length;
  const cols = board[0].length;

  // Clone tiles cleanly
  const next: TileState[][] = board.map((row) =>
    row.map((tile) => ({
      ...tile,
      powered: false,
      powerDistance: -1,
    }))
  );

  const queue: Array<{ r: number; c: number; dist: number }> = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (next[r][c].type === 'SOURCE') {
        next[r][c].powered = true;
        next[r][c].powerDistance = 0;
        queue.push({ r, c, dist: 0 });
      }
    }
  }

  while (queue.length > 0) {
    const { r, c, dist } = queue.shift()!;
    const current = next[r][c];
    const currentPorts = getRotatedPorts(current.basePorts, current.rotation);

    for (const dir of currentPorts) {
      const [dr, dc] = DIR_DELTAS[dir];
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;

      const neighbor = next[nr][nc];
      if (neighbor.powered || neighbor.type === 'EMPTY' || neighbor.type === 'OBSTACLE') {
        continue;
      }

      const neighborPorts = getRotatedPorts(neighbor.basePorts, neighbor.rotation);
      if (neighborPorts.includes(opposite(dir))) {
        neighbor.powered = true;
        neighbor.powerDistance = dist + 1;
        queue.push({ r: nr, c: nc, dist: dist + 1 });
      }
    }
  }

  let totalBeaconCount = 0;
  let poweredBeaconCount = 0;
  let poweredTileCount = 0;
  const newlyPoweredBeaconIds: string[] = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const tile = next[r][c];
      if (tile.powered) poweredTileCount++;
      if (tile.type === 'BEACON') {
        totalBeaconCount++;
        if (tile.powered) {
          poweredBeaconCount++;
          if (previousPoweredBeacons && !previousPoweredBeacons.has(tile.id)) {
            newlyPoweredBeaconIds.push(tile.id);
          }
        }
      }
    }
  }

  return {
    board: next,
    poweredBeaconCount,
    totalBeaconCount,
    newlyPoweredBeaconIds,
    allBeaconsPowered: totalBeaconCount > 0 && poweredBeaconCount === totalBeaconCount,
    poweredTileCount,
  };
}

/**
 * Finds the best tile to highlight for a Hint:
 * 1. Prefer a critical rotatable tile currently NOT matching its solved orientation
 *    (prioritizing tiles adjacent to already-powered nodes so the player sees the immediate next link).
 * 2. If all critical tiles are already aligned, return a correctly oriented critical tile as confirmation.
 */
export function findHintTile(board: TileState[][]): { tileId: string; needsRotation: boolean } | null {
  const misalignedAdjacent: TileState[] = [];
  const misalignedOther: TileState[] = [];
  const alignedCritical: TileState[] = [];

  const isAdjacentToPowered = (r: number, c: number) => {
    for (const dir of [0, 1, 2, 3] as Direction[]) {
      const [dr, dc] = DIR_DELTAS[dir];
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < board.length && nc >= 0 && nc < board[0].length) {
        if (board[nr][nc].powered) return true;
      }
    }
    return false;
  };

  for (let r = 0; r < board.length; r++) {
    for (let c = 0; c < board[r].length; c++) {
      const tile = board[r][c];
      if (!tile.rotatable || !tile.critical) continue;

      const isAligned = isOrientationEquivalent(
        tile.type,
        tile.rotation,
        tile.solvedRotation,
        tile.basePorts
      );

      if (!isAligned) {
        if (isAdjacentToPowered(r, c)) {
          misalignedAdjacent.push(tile);
        } else {
          misalignedOther.push(tile);
        }
      } else {
        alignedCritical.push(tile);
      }
    }
  }

  if (misalignedAdjacent.length > 0) {
    return { tileId: misalignedAdjacent[0].id, needsRotation: true };
  }
  if (misalignedOther.length > 0) {
    return { tileId: misalignedOther[0].id, needsRotation: true };
  }
  if (alignedCritical.length > 0) {
    return { tileId: alignedCritical[0].id, needsRotation: false };
  }
  return null;
}

/**
 * Returns the IDs of all currently powered beacon tiles.
 */
export function getPoweredBeaconIds(board: TileState[][]): Set<string> {
  const ids = new Set<string>();
  for (const row of board) {
    for (const tile of row) {
      if (tile.type === 'BEACON' && tile.powered) {
        ids.add(tile.id);
      }
    }
  }
  return ids;
}
