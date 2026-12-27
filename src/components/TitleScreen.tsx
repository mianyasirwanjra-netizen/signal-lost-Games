import { Volume2, VolumeX, Radio, RotateCw } from 'lucide-react';

interface TitleScreenProps {
  muted: boolean;
  onToggleMute: () => void;
  onStart: () => void;
}

export function TitleScreen({ muted, onToggleMute, onStart }: TitleScreenProps) {
  return (
    <div className="relative z-10 flex h-dvh w-full flex-col items-center justify-center px-6 py-8">
      {/* Top-right mute control */}
      <div className="absolute right-5 top-5">
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Unmute audio' : 'Mute audio'}
          className="flex h-10 w-10 items-center justify-center rounded-md border border-slate-700/80 bg-[#0c1320]/85 text-slate-300 transition-colors hover:border-cyan-400/70 hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer"
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
      </div>

      {/* Main Title Card Content — crisp open terminal layout without nested boxes */}
      <div className="flex w-full max-w-xl flex-col items-center text-center">
        {/* Bespoke Satellite Relay Emblem */}
        <div className="mb-7 flex items-center justify-center">
          <div className="relative flex h-24 w-24 items-center justify-center">
            <svg viewBox="0 0 120 120" className="h-full w-full" aria-hidden="true">
              <circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                stroke="rgba(34,211,238,0.18)"
                strokeWidth="1.5"
                strokeDasharray="6 6"
              />
              <circle
                cx="60"
                cy="60"
                r="38"
                fill="rgba(8,22,38,0.8)"
                stroke="#22d3ee"
                strokeWidth="2"
              />
              {/* Circuit trace legs */}
              <path
                d="M12 60 H26 M94 60 H108 M60 12 V26 M60 94 V108"
                stroke="#22d3ee"
                strokeWidth="2.5"
                strokeLinecap="round"
                opacity="0.7"
              />
              {/* Pulsing inner ring */}
              <circle
                cx="60"
                cy="60"
                r="24"
                fill="none"
                stroke="#22d3ee"
                strokeWidth="1.5"
                opacity="0.55"
                className="animate-beacon-pulse"
              />
            </svg>
            <Radio
              className="absolute h-9 w-9 text-cyan-300"
              style={{ filter: 'drop-shadow(0 0 10px rgba(34,211,238,0.75))' }}
            />
          </div>
        </div>

        <p className="mb-3 text-xs tracking-[0.26em] text-cyan-400/90 font-medium">
          DEEP-SPACE RELAY UNIT 04
        </p>

        <h1
          className="font-display text-5xl sm:text-7xl font-bold tracking-[0.14em] text-slate-50 leading-none mb-5"
          style={{
            textShadow:
              '0 0 28px rgba(34, 211, 238, 0.45), 0 0 60px rgba(34, 211, 238, 0.16)',
            textWrap: 'balance',
          }}
        >
          SIGNAL LOST
        </h1>

        <p className="mb-10 max-w-md text-sm sm:text-base leading-relaxed text-slate-300/90">
          Your satellite is drifting dark in deep space with failing reserve power.
          Rotate each circuit tile to energize all beacons before the battery hits 0%.
        </p>

        <button
          type="button"
          onClick={onStart}
          className="group inline-flex min-h-[50px] items-center justify-center gap-3 rounded-md border border-cyan-300 bg-cyan-400/15 px-8 py-3.5 text-sm font-semibold tracking-[0.16em] text-cyan-200 shadow-[0_0_24px_rgba(34,211,238,0.22)] transition-all duration-150 hover:bg-cyan-400/25 hover:text-white hover:shadow-[0_0_32px_rgba(34,211,238,0.38)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 cursor-pointer whitespace-nowrap"
        >
          <span>INITIALIZE REPAIR</span>
          <RotateCw className="h-4 w-4 transition-transform duration-200 group-hover:rotate-90" />
        </button>

        {/* Quiet control hint */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-slate-400">
          <span>5 Sectors</span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span>Click tiles to rotate 90°</span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span>Keys: R Reset · H Hint · M Audio</span>
        </div>
      </div>
    </div>
  );
}
