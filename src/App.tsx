import { useCallback, useEffect, useRef, useState } from 'react';
import { Zap, Radio, ShieldAlert, Lock } from 'lucide-react';
import {
  findHintTile,
  getPoweredBeaconIds,
  instantiateLevel,
  LEVELS,
  propagatePower,
} from './game/levels';
import { GamePhase, RotationSteps, SectorResult, TileState } from './types/game';
import { soundManager } from './utils/soundManager';
import { StarfieldBackground } from './components/StarfieldBackground';
import { TitleScreen } from './components/TitleScreen';
import { HudBar } from './components/HudBar';
import { CircuitTile } from './components/CircuitTile';
import { LevelClearModal } from './components/LevelClearModal';
import { EndScreen } from './components/EndScreen';

const HINT_DURATION_MS = 2800;
const VICTORY_PULSE_MS = 900;

export default function App() {
  const [phase, setPhase] = useState<GamePhase>('TITLE');
  const [levelIndex, setLevelIndex] = useState(0);
  const [board, setBoard] = useState<TileState[][]>(() => instantiateLevel(LEVELS[0]));
  const [moves, setMoves] = useState(0);
  const [battery, setBattery] = useState(100);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintTarget, setHintTarget] = useState<{
    tileId: string;
    needsRotation: boolean;
  } | null>(null);
  const [muted, setMuted] = useState(() => soundManager.isMuted());
  const [sectorResults, setSectorResults] = useState<SectorResult[]>([]);

  const hintTimerRef = useRef<number | null>(null);
  const victoryTimerRef = useRef<number | null>(null);
  const lowPowerWarnedRef = useRef(false);

  const currentLevel = LEVELS[levelIndex];

  // Clear pending timers safely
  const clearTimers = useCallback(() => {
    if (hintTimerRef.current !== null) {
      window.clearTimeout(hintTimerRef.current);
      hintTimerRef.current = null;
    }
    if (victoryTimerRef.current !== null) {
      window.clearTimeout(victoryTimerRef.current);
      victoryTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  // Derived beacon telemetry from current board
  let poweredBeacons = 0;
  let totalBeacons = 0;
  for (const row of board) {
    for (const tile of row) {
      if (tile.type === 'BEACON') {
        totalBeacons++;
        if (tile.powered) poweredBeacons++;
      }
    }
  }

  // Load a specific sector fresh
  const loadLevel = useCallback(
    (index: number) => {
      clearTimers();
      lowPowerWarnedRef.current = false;
      setLevelIndex(index);
      setBoard(instantiateLevel(LEVELS[index]));
      setMoves(0);
      setBattery(100);
      setHintsUsed(0);
      setHintTarget(null);
      setPhase('PLAYING');
    },
    [clearTimers]
  );

  // Trigger Game Over reliably when battery reaches 0
  const triggerGameOver = useCallback(() => {
    clearTimers();
    setBattery(0);
    setHintTarget(null);
    setPhase('GAME_OVER');
    soundManager.playGameOver();
  }, [clearTimers]);

  // Gentle passive standby battery drain while actively playing
  useEffect(() => {
    if (phase !== 'PLAYING') return;

    const tickMs = 150;
    const drainPerTick = (currentLevel.drainPerSecond * tickMs) / 1000;

    const interval = window.setInterval(() => {
      setBattery((prev) => {
        const next = Math.max(0, prev - drainPerTick);
        if (next <= 20 && !lowPowerWarnedRef.current && next > 0) {
          lowPowerWarnedRef.current = true;
          soundManager.playLowPower();
        }
        if (next <= 0) {
          window.clearInterval(interval);
          window.setTimeout(() => triggerGameOver(), 0);
          return 0;
        }
        return next;
      });
    }, tickMs);

    return () => window.clearInterval(interval);
  }, [phase, currentLevel.drainPerSecond, triggerGameOver]);

  // Rotate a tile 90° clockwise & propagate power immediately
  const handleRotateTile = useCallback(
    (row: number, col: number) => {
      if (phase !== 'PLAYING') return;
      const target = board[row][col];
      if (!target.rotatable) return;

      const prevBeacons = getPoweredBeaconIds(board);

      const rotatedBoard: TileState[][] = board.map((rArr, rIdx) =>
        rArr.map((tile, cIdx) => {
          if (rIdx !== row || cIdx !== col) return tile;
          const nextRotation = ((tile.rotation + 1) % 4) as RotationSteps;
          return {
            ...tile,
            rotation: nextRotation,
            visualRotation: tile.visualRotation + 90,
          };
        })
      );

      const result = propagatePower(rotatedBoard, prevBeacons);
      setBoard(result.board);
      const nextMoves = moves + 1;
      setMoves(nextMoves);

      // Clear hint if player clicked the hinted tile
      if (hintTarget && hintTarget.tileId === target.id) {
        setHintTarget(null);
        if (hintTimerRef.current !== null) {
          window.clearTimeout(hintTimerRef.current);
          hintTimerRef.current = null;
        }
      }

      // Compute battery drain for this move
      const nextBattery = Math.max(0, battery - currentLevel.drainPerMove);
      if (nextBattery <= 20 && !lowPowerWarnedRef.current && nextBattery > 0) {
        lowPowerWarnedRef.current = true;
        soundManager.playLowPower();
      }
      setBattery(nextBattery);

      soundManager.playRotateClick();

      // Victory takes precedence over move depletion if last spark locks all beacons!
      if (result.allBeaconsPowered) {
        clearTimers();
        setPhase('LEVEL_VICTORY_PULSE');
        setHintTarget(null);
        soundManager.playLevelClear();

        const finalBattery = Math.max(1, nextBattery);
        setBattery(finalBattery);

        victoryTimerRef.current = window.setTimeout(() => {
          setSectorResults((prev) => [
            ...prev.filter((item) => item.levelId !== currentLevel.id),
            {
              levelId: currentLevel.id,
              sectorName: currentLevel.sectorName,
              moves: nextMoves,
              batteryRemaining: finalBattery,
              hintsUsed,
            },
          ]);
          setPhase('LEVEL_CLEAR');
        }, VICTORY_PULSE_MS);
        return;
      }

      if (result.newlyPoweredBeaconIds.length > 0) {
        soundManager.playBeaconEnergized();
      }

      if (nextBattery <= 0) {
        triggerGameOver();
      }
    },
    [
      phase,
      board,
      moves,
      battery,
      currentLevel,
      hintTarget,
      hintsUsed,
      clearTimers,
      triggerGameOver,
    ]
  );

  // Start full campaign from Sector 1
  const handleStartGame = useCallback(() => {
    soundManager.playButton();
    setSectorResults([]);
    loadLevel(0);
  }, [loadLevel]);

  // Reset current sector
  const handleResetLevel = useCallback(() => {
    if (phase !== 'PLAYING') return;
    soundManager.playReset();
    loadLevel(levelIndex);
  }, [phase, levelIndex, loadLevel]);

  // Briefly highlight 1 key tile + target alignment ghost
  const handleHint = useCallback(() => {
    if (phase !== 'PLAYING') return;
    const hint = findHintTile(board);
    if (!hint) return;

    soundManager.playHint();
    setHintsUsed((prev) => prev + 1);
    setHintTarget(hint);

    if (hintTimerRef.current !== null) {
      window.clearTimeout(hintTimerRef.current);
    }
    hintTimerRef.current = window.setTimeout(() => {
      setHintTarget(null);
      hintTimerRef.current = null;
    }, HINT_DURATION_MS);
  }, [phase, board]);

  // Mute toggle
  const handleToggleMute = useCallback(() => {
    const nextMuted = soundManager.toggleMute();
    setMuted(nextMuted);
  }, []);

  // Advance after Level Clear modal
  const handleNextSector = useCallback(() => {
    soundManager.playButton();
    if (levelIndex + 1 >= LEVELS.length) {
      setPhase('VICTORY');
    } else {
      loadLevel(levelIndex + 1);
    }
  }, [levelIndex, loadLevel]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key.toLowerCase();

      if (key === 'm') {
        e.preventDefault();
        handleToggleMute();
        return;
      }

      if (phase === 'PLAYING') {
        if (key === 'r') {
          e.preventDefault();
          handleResetLevel();
        } else if (key === 'h') {
          e.preventDefault();
          handleHint();
        }
      } else if (phase === 'LEVEL_CLEAR' && (key === 'enter' || key === ' ')) {
        e.preventDefault();
        handleNextSector();
      } else if (phase === 'TITLE' && key === 'enter') {
        e.preventDefault();
        handleStartGame();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    phase,
    handleToggleMute,
    handleResetLevel,
    handleHint,
    handleNextSector,
    handleStartGame,
  ]);

  // Aggregate summary metrics for Victory / Game Over screens
  const totalMovesAllSectors =
    sectorResults.reduce((acc, r) => acc + r.moves, 0) +
    (phase === 'GAME_OVER' ? moves : 0);

  const avgBatteryRemaining =
    sectorResults.length > 0
      ? sectorResults.reduce((acc, r) => acc + r.batteryRemaining, 0) /
        sectorResults.length
      : battery;

  const victoryPulse = phase === 'LEVEL_VICTORY_PULSE' || phase === 'LEVEL_CLEAR';

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[#06090f] text-slate-100">
      {/* Subtle animated starfield & terminal grid */}
      <StarfieldBackground />

      {/* TITLE SCREEN */}
      {phase === 'TITLE' && (
        <TitleScreen
          muted={muted}
          onToggleMute={handleToggleMute}
          onStart={handleStartGame}
        />
      )}

      {/* ACTIVE GAME SCREEN */}
      {(phase === 'PLAYING' ||
        phase === 'LEVEL_VICTORY_PULSE' ||
        phase === 'LEVEL_CLEAR') && (
        <main className="relative z-10 flex h-dvh w-full flex-col items-center justify-center gap-3.5 px-3 py-3 sm:gap-4 sm:px-6 sm:py-5">
          {/* Compact Top HUD */}
          <HudBar
            levelNumber={currentLevel.id}
            totalLevels={LEVELS.length}
            sectorName={currentLevel.sectorName}
            battery={battery}
            moves={moves}
            poweredBeacons={poweredBeacons}
            totalBeacons={totalBeacons}
            muted={muted}
            hintActive={hintTarget !== null}
            disabled={phase !== 'PLAYING'}
            onReset={handleResetLevel}
            onHint={handleHint}
            onToggleMute={handleToggleMute}
          />

          {/* 5x5 Circuit Grid Frame */}
          <div
            className={`relative w-full max-w-[540px] rounded-lg border p-2.5 sm:p-3.5 transition-all duration-300 ${
              victoryPulse
                ? 'border-emerald-400/90 bg-[#071918]/90 shadow-[0_0_46px_rgba(16,185,129,0.32)]'
                : 'border-slate-800/95 bg-[#080e1a]/92 shadow-[0_18px_50px_rgba(0,0,0,0.55)]'
            }`}
            style={{
              width: 'min(calc(100vw - 1.5rem), calc(100dvh - 190px), 540px)',
            }}
          >
            {/* Subtle victory radial flash overlay */}
            {victoryPulse && (
              <div
                aria-hidden="true"
                className="animate-victory-sweep pointer-events-none absolute inset-0 z-20 rounded-lg border-2 border-emerald-400/80 bg-emerald-400/10"
              />
            )}

            <div
              className="grid grid-cols-5 gap-1.5 sm:gap-2"
              role="grid"
              aria-label={`Sector ${currentLevel.id} circuit grid`}
            >
              {board.map((row) =>
                row.map((tile) => (
                  <CircuitTile
                    key={tile.id}
                    tile={tile}
                    victoryPulse={victoryPulse}
                    isHinted={hintTarget?.tileId === tile.id}
                    hintNeedsRotation={hintTarget?.needsRotation ?? false}
                    locked={phase !== 'PLAYING'}
                    onRotate={handleRotateTile}
                  />
                ))
              )}
            </div>
          </div>

          {/* Quiet single-line sector brief & visual key */}
          <footer className="flex w-full max-w-[540px] flex-col items-center gap-2 text-center">
            <p className="text-xs text-slate-400 leading-snug">
              {currentLevel.subtitle}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] text-slate-400/90">
              <span className="inline-flex items-center gap-1.5">
                <Zap className="h-3 w-3 text-cyan-400" />
                Source
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Radio className="h-3 w-3 text-emerald-400" />
                Beacon
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldAlert className="h-3 w-3 text-amber-400" />
                Damaged
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-3 w-3 text-slate-400" />
                Fixed Relay
              </span>
            </div>
          </footer>
        </main>
      )}

      {/* LEVEL CLEAR MODAL */}
      {phase === 'LEVEL_CLEAR' && (
        <LevelClearModal
          level={currentLevel}
          isFinalLevel={levelIndex === LEVELS.length - 1}
          moves={moves}
          batteryRemaining={battery}
          onNext={handleNextSector}
        />
      )}

      {/* VICTORY SCREEN */}
      {phase === 'VICTORY' && (
        <EndScreen
          mode="VICTORY"
          totalMoves={totalMovesAllSectors}
          batteryRemaining={avgBatteryRemaining}
          sectorsCleared={LEVELS.length}
          totalSectors={LEVELS.length}
          results={sectorResults}
          onReboot={handleStartGame}
        />
      )}

      {/* GAME OVER SCREEN */}
      {phase === 'GAME_OVER' && (
        <EndScreen
          mode="GAME_OVER"
          totalMoves={totalMovesAllSectors}
          batteryRemaining={0}
          sectorsCleared={sectorResults.length}
          totalSectors={LEVELS.length}
          failedSectorName={`Sector 0${currentLevel.id} (${currentLevel.sectorName})`}
          results={sectorResults}
          onReboot={handleStartGame}
        />
      )}

      {/* Subtle global CRT scanlines & vignette overlays */}
      <div
        aria-hidden="true"
        className="crt-scanlines pointer-events-none fixed inset-0 z-40 opacity-35"
      />
      <div
        aria-hidden="true"
        className="crt-vignette pointer-events-none fixed inset-0 z-40"
      />
    </div>
  );
}
