import {
  Battery,
  BatteryLow,
  BatteryWarning,
  Lightbulb,
  RotateCcw,
  Volume2,
  VolumeX,
  Radio,
} from 'lucide-react';

interface HudBarProps {
  levelNumber: number;
  totalLevels: number;
  sectorName: string;
  battery: number;
  moves: number;
  poweredBeacons: number;
  totalBeacons: number;
  muted: boolean;
  hintActive: boolean;
  disabled: boolean;
  onReset: () => void;
  onHint: () => void;
  onToggleMute: () => void;
}

export function HudBar({
  levelNumber,
  totalLevels,
  sectorName,
  battery,
  moves,
  poweredBeacons,
  totalBeacons,
  muted,
  hintActive,
  disabled,
  onReset,
  onHint,
  onToggleMute,
}: HudBarProps) {
  const clampedBattery = Math.max(0, Math.min(100, battery));
  const roundedBattery = Math.ceil(clampedBattery);
  const isCritical = clampedBattery <= 20;
  const isWarning = clampedBattery <= 45 && !isCritical;

  const barColor = isCritical
    ? 'bg-amber-500 shadow-[0_0_12px_rgba(245,158,11,0.65)]'
    : isWarning
      ? 'bg-amber-400'
      : 'bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.45)]';

  const textColor = isCritical
    ? 'text-amber-400'
    : isWarning
      ? 'text-amber-300'
      : 'text-cyan-300';

  const BatteryIcon = isCritical
    ? BatteryWarning
    : isWarning
      ? BatteryLow
      : Battery;

  const allBeaconsLit = totalBeacons > 0 && poweredBeacons === totalBeacons;

  return (
    <header className="w-full max-w-[540px] rounded-md border border-slate-800/90 bg-[#0a111d]/90 px-3.5 py-2.5 backdrop-blur-sm">
      {/* Row 1: Sector identity & utility controls */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-baseline gap-2.5">
          <span className="font-display text-base sm:text-lg font-bold tracking-[0.1em] text-slate-100 whitespace-nowrap tabular-nums">
            {levelNumber}/{totalLevels}
          </span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span className="truncate text-xs sm:text-sm font-medium tracking-[0.1em] text-cyan-300">
            {sectorName}
          </span>
        </div>

        {/* Action controls */}
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onHint}
            disabled={disabled}
            title="Show Hint (H)"
            aria-label="Highlight a hint tile"
            className={`inline-flex h-9 items-center gap-1.5 rounded border px-2.5 text-xs font-medium tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 cursor-pointer whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed ${
              hintActive
                ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                : 'border-slate-700/80 bg-[#0f172a] text-slate-200 hover:border-amber-400/70 hover:text-amber-300'
            }`}
          >
            <Lightbulb className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Hint</span>
          </button>

          <button
            type="button"
            onClick={onReset}
            disabled={disabled}
            title="Reset Level (R)"
            aria-label="Reset current sector"
            className="inline-flex h-9 items-center gap-1.5 rounded border border-slate-700/80 bg-[#0f172a] px-2.5 text-xs font-medium tracking-wide text-slate-200 transition-colors hover:border-cyan-400/70 hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            title={muted ? 'Unmute (M)' : 'Mute (M)'}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className="inline-flex h-9 w-9 items-center justify-center rounded border border-slate-700/80 bg-[#0f172a] text-slate-200 transition-colors hover:border-cyan-400/70 hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer"
          >
            {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Row 2: Battery gauge + compact numeric readouts */}
      <div className="mt-2.5 flex items-center gap-3.5 border-t border-slate-800/80 pt-2.5">
        {/* Battery bar */}
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <BatteryIcon className={`h-4 w-4 shrink-0 ${textColor} ${isCritical ? 'animate-battery-critical' : ''}`} />
          <div className="relative h-2.5 flex-1 overflow-hidden rounded-[3px] bg-slate-900 ring-1 ring-slate-700/80">
            <div
              className={`h-full transition-[width] duration-150 ${barColor}`}
              style={{ width: `${clampedBattery}%` }}
            />
          </div>
          <span
            className={`w-[54px] shrink-0 text-right text-xs font-semibold tabular-nums ${textColor} ${
              isCritical ? 'animate-battery-critical' : ''
            }`}
          >
            {roundedBattery}%
          </span>
          {isCritical && (
            <span className="hidden sm:inline text-[11px] font-semibold tracking-wider text-amber-400 whitespace-nowrap">
              LOW
            </span>
          )}
        </div>

        {/* Separator */}
        <span aria-hidden="true" className="h-4 w-px bg-slate-800" />

        {/* Beacons */}
        <div
          className={`flex shrink-0 items-center gap-1.5 text-xs tabular-nums whitespace-nowrap ${
            allBeaconsLit ? 'text-emerald-400 font-semibold' : 'text-slate-300'
          }`}
        >
          <Radio className="h-3.5 w-3.5" />
          <span>
            {poweredBeacons}/{totalBeacons}
          </span>
        </div>

        {/* Separator */}
        <span aria-hidden="true" className="h-4 w-px bg-slate-800" />

        {/* Moves */}
        <div className="shrink-0 text-xs text-slate-300 tabular-nums whitespace-nowrap">
          <span className="text-slate-500 mr-1">Moves</span>
          <span className="font-semibold text-slate-100">{moves}</span>
        </div>
      </div>
    </header>
  );
}
