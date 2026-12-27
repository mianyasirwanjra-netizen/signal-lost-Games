import { AlertTriangle, CheckCircle2, RotateCcw } from 'lucide-react';
import { SectorResult } from '../types/game';

interface EndScreenProps {
  mode: 'VICTORY' | 'GAME_OVER';
  totalMoves: number;
  batteryRemaining: number;
  sectorsCleared: number;
  totalSectors: number;
  failedSectorName?: string;
  results: SectorResult[];
  onReboot: () => void;
}

export function EndScreen({
  mode,
  totalMoves,
  batteryRemaining,
  sectorsCleared,
  totalSectors,
  failedSectorName,
  results,
  onReboot,
}: EndScreenProps) {
  const isVictory = mode === 'VICTORY';

  return (
    <div className="relative z-10 flex h-dvh w-full items-center justify-center px-5 py-6">
      <div
        className={`animate-modal-enter w-full max-w-lg rounded-md border bg-[#08101c]/95 p-6 sm:p-7 ${
          isVictory
            ? 'border-emerald-400/60 shadow-[0_0_52px_rgba(16,185,129,0.18)]'
            : 'border-amber-500/60 shadow-[0_0_52px_rgba(245,158,11,0.18)]'
        }`}
      >
        <div
          className={`flex items-center gap-2 text-xs font-semibold tracking-[0.2em] ${
            isVictory ? 'text-emerald-400' : 'text-amber-400'
          }`}
        >
          {isVictory ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <AlertTriangle className="h-4 w-4" />
          )}
          <span>{isVictory ? 'ALL SECTORS SYNCHRONIZED' : 'RESERVE POWER DEPLETED'}</span>
        </div>

        <h1
          className={`font-display mt-2.5 text-3xl sm:text-5xl font-bold tracking-[0.1em] ${
            isVictory ? 'text-emerald-100' : 'text-amber-100'
          }`}
          style={{
            textShadow: isVictory
              ? '0 0 24px rgba(16,185,129,0.38)'
              : '0 0 24px rgba(245,158,11,0.35)',
          }}
        >
          {isVictory ? 'MISSION COMPLETE' : 'SIGNAL LOST'}
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-slate-300">
          {isVictory
            ? 'Uplink established. Transmission clear. Deep-space relay unit 04 is back online and broadcasting to home telemetry.'
            : `Battery reached 0% during ${failedSectorName ?? 'sector reboot'}. Reboot the array to try restoring the carrier link again.`}
        </p>

        {/* Key Stats Strip */}
        <div className="mt-6 grid grid-cols-3 gap-4 border-y border-slate-800/90 py-4 text-left">
          <div>
            <div className="text-[11px] tracking-wider text-slate-400">TOTAL MOVES</div>
            <div className="mt-1 text-2xl font-bold text-slate-100 tabular-nums">
              {totalMoves}
            </div>
          </div>
          <div>
            <div className="text-[11px] tracking-wider text-slate-400">
              {isVictory ? 'AVG BATTERY' : 'BATTERY'}
            </div>
            <div
              className={`mt-1 text-2xl font-bold tabular-nums ${
                isVictory ? 'text-emerald-300' : 'text-amber-400'
              }`}
            >
              {Math.ceil(batteryRemaining)}%
            </div>
          </div>
          <div>
            <div className="text-[11px] tracking-wider text-slate-400">SECTORS</div>
            <div className="mt-1 text-2xl font-bold text-cyan-300 tabular-nums">
              {sectorsCleared}/{totalSectors}
            </div>
          </div>
        </div>

        {/* Sector Breakdown (shown when at least 1 sector completed) */}
        {results.length > 0 && (
          <div className="mt-5">
            <div className="mb-2 text-[11px] tracking-[0.16em] text-slate-400">
              SECTOR LOG
            </div>
            <div className="divide-y divide-slate-800/70 text-xs">
              {results.map((r) => (
                <div key={r.levelId} className="flex items-center justify-between py-2">
                  <span className="text-slate-200">
                    0{r.levelId} · {r.sectorName}
                  </span>
                  <span className="tabular-nums text-slate-400">
                    {r.moves} moves ·{' '}
                    <span className="text-emerald-300">{Math.ceil(r.batteryRemaining)}%</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onReboot}
          className={`mt-6 flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-md border px-6 py-3 text-sm font-semibold tracking-[0.16em] transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 cursor-pointer whitespace-nowrap ${
            isVictory
              ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100 hover:bg-emerald-500/30 hover:text-white focus-visible:ring-emerald-300'
              : 'border-amber-400 bg-amber-500/20 text-amber-100 hover:bg-amber-500/30 hover:text-white focus-visible:ring-amber-300'
          }`}
        >
          <RotateCcw className="h-4 w-4" />
          <span>REBOOT</span>
        </button>
      </div>
    </div>
  );
}
