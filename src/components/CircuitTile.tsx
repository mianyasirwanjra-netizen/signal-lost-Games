import React from 'react';
import { Direction, TileState } from '../types/game';

interface CircuitTileProps {
  tile: TileState;
  victoryPulse: boolean;
  isHinted: boolean;
  hintNeedsRotation: boolean;
  locked: boolean;
  onRotate: (row: number, col: number) => void;
}

const PORT_ENDPOINTS: Record<Direction, { x: number; y: number }> = {
  0: { x: 50, y: 0 }, // North
  1: { x: 100, y: 50 }, // East
  2: { x: 50, y: 100 }, // South
  3: { x: 0, y: 50 }, // West
};

const PORT_COLLARS: Record<Direction, { x: number; y: number; w: number; h: number }> = {
  0: { x: 37, y: 0, w: 26, h: 10 },
  1: { x: 90, y: 37, w: 10, h: 26 },
  2: { x: 37, y: 90, w: 26, h: 10 },
  3: { x: 0, y: 37, w: 10, h: 26 },
};

function PipePaths({
  ports,
  stroke,
  width,
  className,
}: {
  ports: Direction[];
  stroke: string;
  width: number;
  className?: string;
}) {
  return (
    <>
      {ports.map((dir) => {
        const end = PORT_ENDPOINTS[dir];
        return (
          <line
            key={dir}
            x1={50}
            y1={50}
            x2={end.x}
            y2={end.y}
            stroke={stroke}
            strokeWidth={width}
            strokeLinecap="round"
            className={className}
          />
        );
      })}
    </>
  );
}

export const CircuitTile: React.FC<CircuitTileProps> = React.memo(function CircuitTile({
  tile,
  victoryPulse,
  isHinted,
  hintNeedsRotation,
  locked,
  onRotate,
}) {
  const { type, basePorts, visualRotation, solvedRotation, rotatable, powered, row, col } = tile;

  const activeColor = victoryPulse ? '#10b981' : '#22d3ee';
  const activeCore = victoryPulse ? '#a7f3d0' : '#a5f3fc';
  const unpoweredPipe = '#334155';
  const unpoweredCore = '#475569';

  const handleClick = () => {
    if (!locked && rotatable) {
      onRotate(row, col);
    }
  };

  const accessibleLabel = (() => {
    const pos = `Row ${row + 1}, Column ${col + 1}`;
    switch (type) {
      case 'EMPTY':
        return `${pos}: Empty bay`;
      case 'OBSTACLE':
        return `${pos}: Damaged bulkhead, blocked`;
      case 'SOURCE':
        return `${pos}: Power generator source, fixed`;
      case 'BEACON':
        return `${pos}: Receiver beacon, ${powered ? 'energized' : 'unpowered'}`;
      case 'CROSS':
        return `${pos}: Fixed cross relay, ${powered ? 'powered' : 'unpowered'}`;
      case 'STRAIGHT':
        return `${pos}: Straight conduit, ${powered ? 'powered' : 'unpowered'}, click to rotate`;
      case 'BEND':
        return `${pos}: Corner bend conduit, ${powered ? 'powered' : 'unpowered'}, click to rotate`;
      case 'TEE':
        return `${pos}: T-junction conduit, ${powered ? 'powered' : 'unpowered'}, click to rotate`;
    }
  })();

  // Cell frame classes
  let cellClasses =
    'relative aspect-square w-full overflow-hidden rounded-[6px] border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-1 focus-visible:ring-offset-[#06090f]';

  if (type === 'EMPTY') {
    cellClasses += ' bg-[#090e18]/70 border-slate-800/40 cursor-default';
  } else if (type === 'OBSTACLE') {
    cellClasses += ' bg-[#110f0d] border-amber-500/35 cursor-not-allowed';
  } else if (type === 'SOURCE') {
    cellClasses += victoryPulse
      ? ' bg-[#091d1a] border-emerald-400/80 shadow-[0_0_20px_rgba(16,185,129,0.28)] cursor-default'
      : ' bg-[#091926] border-cyan-400/70 shadow-[0_0_18px_rgba(34,211,238,0.22)] cursor-default';
  } else if (type === 'BEACON') {
    cellClasses += powered
      ? ' bg-[#071f1a] border-emerald-400 shadow-[0_0_22px_rgba(16,185,129,0.34)] cursor-default'
      : ' bg-[#0c1320] border-amber-500/45 cursor-default';
  } else if (type === 'CROSS') {
    cellClasses += powered
      ? victoryPulse
        ? ' bg-[#091f1b] border-emerald-400/70 cursor-default'
        : ' bg-[#0b1929] border-cyan-400/60 cursor-default'
      : ' bg-[#0d1422] border-slate-700/75 cursor-default';
  } else {
    // Rotatable conduit tile
    cellClasses += powered
      ? victoryPulse
        ? ' bg-[#081d19] border-emerald-400/70 cursor-pointer hover:border-emerald-300'
        : ' bg-[#0a1826] border-cyan-400/55 cursor-pointer hover:border-cyan-300'
      : ' bg-[#0d1422] border-slate-700/70 cursor-pointer hover:bg-[#121c2e] hover:border-slate-500';
    if (!locked) {
      cellClasses += ' active:scale-[0.96]';
    }
  }

  if (isHinted) {
    cellClasses += hintNeedsRotation
      ? ' ring-2 ring-amber-400 border-amber-400 shadow-[0_0_18px_rgba(245,158,11,0.45)]'
      : ' ring-2 ring-emerald-400 border-emerald-400 shadow-[0_0_18px_rgba(16,185,129,0.45)]';
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={!rotatable || locked}
      aria-label={accessibleLabel}
      className={cellClasses}
      style={{
        transitionProperty: 'background-color, border-color, box-shadow, transform',
      }}
    >
      {/* Subtle inner micro-grid texture for hardware bay look */}
      {type !== 'OBSTACLE' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-35"
          style={{
            backgroundImage:
              'radial-gradient(rgba(148,163,184,0.22) 1px, transparent 1px)',
            backgroundSize: '25% 25%',
          }}
        />
      )}

      {/* Corner mounting screws for non-empty tiles */}
      {type !== 'EMPTY' && (
        <svg
          viewBox="0 0 100 100"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <circle cx="9" cy="9" r="2" fill={type === 'OBSTACLE' ? '#92400e' : '#334155'} />
          <circle cx="91" cy="9" r="2" fill={type === 'OBSTACLE' ? '#92400e' : '#334155'} />
          <circle cx="9" cy="91" r="2" fill={type === 'OBSTACLE' ? '#92400e' : '#334155'} />
          <circle cx="91" cy="91" r="2" fill={type === 'OBSTACLE' ? '#92400e' : '#334155'} />
        </svg>
      )}

      {/* EMPTY bay */}
      {type === 'EMPTY' && (
        <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
          <path d="M46 50h8M50 46v8" stroke="#1e293b" strokeWidth="1.5" />
        </svg>
      )}

      {/* OBSTACLE / Damaged locked panel */}
      {type === 'OBSTACLE' && (
        <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
          <defs>
            <pattern
              id={`hazard-${tile.id}`}
              width="14"
              height="14"
              patternTransform="rotate(45 0 0)"
              patternUnits="userSpaceOnUse"
            >
              <rect width="7" height="14" fill="rgba(245,158,11,0.18)" />
              <rect x="7" width="7" height="14" fill="rgba(15,23,42,0.75)" />
            </pattern>
          </defs>
          <rect x="10" y="10" width="80" height="80" rx="5" fill={`url(#hazard-${tile.id})`} />
          <rect
            x="10"
            y="10"
            width="80"
            height="80"
            rx="5"
            fill="none"
            stroke="rgba(245,158,11,0.45)"
            strokeWidth="2"
          />
          {/* Cracked warning cross */}
          <path
            d="M34 34 L66 66 M66 34 L34 66"
            stroke="#f59e0b"
            strokeWidth="4.5"
            strokeLinecap="round"
            opacity="0.72"
          />
          <rect
            x="40"
            y="40"
            width="20"
            height="20"
            rx="3"
            fill="#0f172a"
            stroke="#f59e0b"
            strokeWidth="2"
          />
          <path d="M50 44 v6 M50 54 v2" stroke="#f59e0b" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      )}

      {/* Hint ghost overlay showing target solved orientation */}
      {isHinted && rotatable && hintNeedsRotation && (
        <svg
          viewBox="0 0 100 100"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full animate-hint-blink"
          style={{ transform: `rotate(${solvedRotation * 90}deg)` }}
        >
          <PipePaths ports={basePorts} stroke="rgba(245,158,11,0.55)" width={16} />
          <circle cx="50" cy="50" r="8" fill="rgba(245,158,11,0.6)" />
        </svg>
      )}

      {/* Rotating Conduit SVG Layer (STRAIGHT, BEND, TEE, CROSS) */}
      {(type === 'STRAIGHT' || type === 'BEND' || type === 'TEE' || type === 'CROSS') && (
        <svg
          viewBox="0 0 100 100"
          aria-hidden="true"
          className="relative z-10 h-full w-full"
          style={{
            transform: `rotate(${visualRotation}deg)`,
            transition: 'transform 150ms cubic-bezier(0.22, 1, 0.36, 1)',
            filter: powered
              ? victoryPulse
                ? 'drop-shadow(0 0 6px rgba(16,185,129,0.72))'
                : 'drop-shadow(0 0 5px rgba(34,211,238,0.6))'
              : 'none',
          }}
        >
          {/* Outer flange collars on port ends */}
          {basePorts.map((dir) => {
            const collar = PORT_COLLARS[dir];
            return (
              <rect
                key={`collar-${dir}`}
                x={collar.x}
                y={collar.y}
                width={collar.w}
                height={collar.h}
                rx="2"
                fill={powered ? (victoryPulse ? '#065f46' : '#0e4f63') : '#1e293b'}
                stroke={powered ? activeColor : '#475569'}
                strokeWidth="1.5"
              />
            );
          })}

          {/* Dark outer conduit casing */}
          <PipePaths ports={basePorts} stroke="#0f172a" width={26} />
          {/* Metallic sleeve */}
          <PipePaths
            ports={basePorts}
            stroke={powered ? (victoryPulse ? '#059669' : '#0891b2') : unpoweredPipe}
            width={18}
          />
          {/* Inner core line */}
          <PipePaths
            ports={basePorts}
            stroke={powered ? activeColor : unpoweredCore}
            width={powered ? 9 : 6}
          />
          {/* Animated pulse flow */}
          {powered && (
            <PipePaths
              ports={basePorts}
              stroke={activeCore}
              width={4.5}
              className="animate-energy-flow"
            />
          )}

          {/* Center hub */}
          <circle
            cx="50"
            cy="50"
            r={type === 'CROSS' ? 16 : 12.5}
            fill="#0b1220"
            stroke={powered ? activeColor : '#475569'}
            strokeWidth={powered ? 2.5 : 2}
          />
          {type === 'CROSS' ? (
            <>
              <rect
                x="41"
                y="41"
                width="18"
                height="18"
                rx="2"
                fill="none"
                stroke={powered ? activeColor : '#64748b'}
                strokeWidth="1.8"
                transform="rotate(45 50 50)"
              />
              <circle
                cx="50"
                cy="50"
                r="5.5"
                fill={powered ? activeCore : '#334155'}
              />
            </>
          ) : (
            <circle
              cx="50"
              cy="50"
              r="4.5"
              fill={powered ? activeCore : '#334155'}
            />
          )}
        </svg>
      )}

      {/* Fixed Power SOURCE Generator */}
      {type === 'SOURCE' && (
        <svg
          viewBox="0 0 100 100"
          aria-hidden="true"
          className="relative z-10 h-full w-full"
          style={{
            filter: victoryPulse
              ? 'drop-shadow(0 0 7px rgba(16,185,129,0.75))'
              : 'drop-shadow(0 0 7px rgba(34,211,238,0.68))',
          }}
        >
          {/* Output conduits */}
          {basePorts.map((dir) => {
            const collar = PORT_COLLARS[dir];
            return (
              <rect
                key={`src-collar-${dir}`}
                x={collar.x}
                y={collar.y}
                width={collar.w}
                height={collar.h}
                rx="2"
                fill={victoryPulse ? '#065f46' : '#0c4a6e'}
                stroke={activeColor}
                strokeWidth="1.8"
              />
            );
          })}
          <PipePaths ports={basePorts} stroke="#0f172a" width={26} />
          <PipePaths ports={basePorts} stroke={activeColor} width={12} />
          <PipePaths
            ports={basePorts}
            stroke={activeCore}
            width={5}
            className="animate-energy-flow"
          />

          {/* Reactor housing */}
          <circle
            cx="50"
            cy="50"
            r="27"
            fill="#061321"
            stroke={activeColor}
            strokeWidth="3"
          />
          <circle
            cx="50"
            cy="50"
            r="20"
            fill="none"
            stroke={activeColor}
            strokeWidth="1.5"
            strokeDasharray="6 4"
            className="animate-beacon-pulse"
          />
          <circle cx="50" cy="50" r="13" fill={activeColor} opacity="0.22" />
          {/* Crisp lightning core icon */}
          <polygon
            points="53,34 40,52 49,52 46,66 60,48 51,48"
            fill={activeCore}
            stroke={activeColor}
            strokeWidth="1"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {/* Fixed Receiver BEACON */}
      {type === 'BEACON' && (
        <svg
          viewBox="0 0 100 100"
          aria-hidden="true"
          className="relative z-10 h-full w-full"
          style={{
            filter: powered
              ? 'drop-shadow(0 0 8px rgba(16,185,129,0.8))'
              : 'none',
          }}
        >
          {/* Intake port socket clearly showing where to connect */}
          {basePorts.map((dir) => {
            const collar = PORT_COLLARS[dir];
            return (
              <rect
                key={`bcn-collar-${dir}`}
                x={collar.x}
                y={collar.y}
                width={collar.w}
                height={collar.h}
                rx="2"
                fill={powered ? '#064e3b' : '#1e293b'}
                stroke={powered ? '#10b981' : '#f59e0b'}
                strokeWidth="1.8"
              />
            );
          })}
          <PipePaths ports={basePorts} stroke="#0f172a" width={26} />
          <PipePaths
            ports={basePorts}
            stroke={powered ? '#10b981' : '#475569'}
            width={12}
          />
          {powered && (
            <PipePaths
              ports={basePorts}
              stroke="#a7f3d0"
              width={5}
              className="animate-energy-flow"
            />
          )}

          {/* Beacon dish body */}
          <circle
            cx="50"
            cy="50"
            r="26"
            fill={powered ? '#05221a' : '#0f172a'}
            stroke={powered ? '#10b981' : '#f59e0b'}
            strokeWidth="2.8"
          />
          {powered && (
            <circle
              cx="50"
              cy="50"
              r="30"
              fill="none"
              stroke="#10b981"
              strokeWidth="1.8"
              className="animate-beacon-pulse"
            />
          )}
          <circle
            cx="50"
            cy="50"
            r="15"
            fill={powered ? 'rgba(16,185,129,0.28)' : 'rgba(245,158,11,0.1)'}
            stroke={powered ? '#34d399' : '#64748b'}
            strokeWidth="1.5"
          />
          {/* Core symbol: signal ring when unpowered, checkmark diamond when locked */}
          {powered ? (
            <path
              d="M42 50.5 L47.5 56 L58.5 44.5"
              fill="none"
              stroke="#a7f3d0"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : (
            <>
              <circle cx="50" cy="50" r="5" fill="#f59e0b" opacity="0.85" />
              <circle
                cx="50"
                cy="50"
                r="9.5"
                fill="none"
                stroke="#f59e0b"
                strokeWidth="1.5"
                strokeDasharray="3 3"
                opacity="0.7"
              />
            </>
          )}
        </svg>
      )}
    </button>
  );
});
