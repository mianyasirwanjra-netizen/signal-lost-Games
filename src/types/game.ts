export type Direction = 0 | 1 | 2 | 3; // 0: North, 1: East, 2: South, 3: West

export type TileType =
  | 'EMPTY'
  | 'STRAIGHT'
  | 'BEND'
  | 'TEE'
  | 'CROSS'
  | 'OBSTACLE'
  | 'SOURCE'
  | 'BEACON';

export type RotationSteps = 0 | 1 | 2 | 3;

export interface TileDefinition {
  type: TileType;
  /** Solved rotation in 90-degree clockwise steps (0..3) */
  solvedRotation: RotationSteps;
  /** Custom base ports (at rotation 0) for SOURCE and BEACON tiles */
  basePorts?: Direction[];
  /** Explicit deterministic scramble offset (in 90-deg steps) from solvedRotation */
  scrambleOffset?: RotationSteps;
  /** Mark whether tile is part of the required solution path (helps hint prioritize meaningful tiles) */
  critical?: boolean;
}

export interface TileState {
  id: string;
  row: number;
  col: number;
  type: TileType;
  basePorts: Direction[];
  solvedRotation: RotationSteps;
  /** Logical rotation 0..3 driving BFS connections */
  rotation: RotationSteps;
  /** Cumulative degrees (0, 90, 180, 270, 360...) so CSS always rotates clockwise without snapping backward */
  visualRotation: number;
  rotatable: boolean;
  powered: boolean;
  /** Distance from power source along energized path (used for subtle staggered glow) */
  powerDistance: number;
  /** Whether tile is part of the level's required solution path */
  critical: boolean;
  /** True for decoy/spare conduit tiles */
  isOptional: boolean;
}

export interface LevelDefinition {
  id: number;
  sectorName: string;
  subtitle: string;
  distressLog: string;
  /** Battery drained per tile rotation */
  drainPerMove: number;
  /** Gentle passive standby battery drain per second */
  drainPerSecond: number;
  /** Deterministic grid seed for extra visual consistency */
  grid: TileDefinition[][];
}

export type GamePhase =
  | 'TITLE'
  | 'PLAYING'
  | 'LEVEL_VICTORY_PULSE'
  | 'LEVEL_CLEAR'
  | 'VICTORY'
  | 'GAME_OVER';

export interface SectorResult {
  levelId: number;
  sectorName: string;
  moves: number;
  batteryRemaining: number;
  hintsUsed: number;
}
