import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { LevelDefinition } from '../types/game';

interface LevelClearModalProps {
  level: LevelDefinition;
  isFinalLevel: boolean;
  moves: number;
  batteryRemaining: number;
  onNext: () => void;
}

export function LevelClearModal({
  level,
  isFinalLevel,
  moves,
  batteryRemaining,
  onNext,
}: LevelClearModalProps) {
  const [typedCount, setTypedCount] = useState(0);

  useEffect(() => {
    setTypedCount(0);
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setTypedCount(level.distressLog.length);
      return;
    }
    const interval = window.setInterval(() => {
      setTypedCount((prev) => {
        if (prev >= level.distressLog.length) {
          window.clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 24);
    return () => window.clearInterval(interval);
  }, [level.distressLog]);

  const displayedLog = level.distressLog.slice(0, typedCount);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="level-clear-heading"
      className="fixed inset-0 z-30 flex items-center justify-center bg-[#03060c]/80 px-4 backdrop-blur-[3px]"
    >
      <div className="animate-modal-enter w-full max-w-md rounded-md border border-emerald-400/60 bg-[#081318]/95 p-6 shadow-[0_0_48px_rgba(16,185,129,0.2)]">
        <div className="flex items-center gap-2.5 text-emerald-400">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span className="text-xs font-semibold tracking-[0.2em]">
            SECTOR 0{level.id} ONLINE
          </span>
        </div>

        <h2
          id="level-clear-heading"
          className="font-display mt-2 text-2xl sm:text-3xl font-bold tracking-[0.08em] text-slate-50"
        >
          {level.sectorName}
        </h2>

        {/* Decoded distress transmission readout */}
        <div className="mt-5 rounded border border-emerald-500/30 bg-[#050d11] px-4 py-3.5">
          <div className="mb-1.5 text-[11px] tracking-[0.16em] text-emerald-400/80">
            DECODED TRANSMISSION
          </div>
          <p className="min-h-[1.75rem] text-sm leading-relaxed text-emerald-100">
            &ldquo;{displayedLog}
            {typedCount < level.distressLog.length && (
              <span className="ml-0.5 inline-block h-3.5 w-2 animate-pulse bg-emerald-400 align-middle" />
            )}
            &rdquo;
          </p>
        </div>

        {/* Clean unboxed stats row */}
        <div className="mt-5 flex items-center justify-between border-y border-slate-800/90 py-3 text-xs">
          <div>
            <span className="text-slate-400">Moves Taken</span>
            <div className="mt-0.5 text-lg font-semibold text-slate-100 tabular-nums">
              {moves}
            </div>
          </div>
          <div className="text-right">
            <span className="text-slate-400">Battery Remaining</span>
            <div className="mt-0.5 text-lg font-semibold text-emerald-300 tabular-nums">
              {Math.ceil(batteryRemaining)}%
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onNext}
          className="mt-6 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-md border border-emerald-400 bg-emerald-500/20 px-5 py-3 text-sm font-semibold tracking-[0.14em] text-emerald-100 transition-all hover:bg-emerald-500/30 hover:text-white active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 cursor-pointer whitespace-nowrap"
        >
          <span>{isFinalLevel ? 'MISSION COMPLETE' : 'NEXT SECTOR'}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
