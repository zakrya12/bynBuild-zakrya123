import type { CSSProperties } from 'react';

type Kind = 'player' | 'enemy' | 'helper' | 'boss';

type Props = {
  src?: string;
  kind?: Kind;
  hue?: number;
  variant?: number;
  className?: string;
  style?: CSSProperties;
};

const PALETTES: Record<Kind, string[][]> = {
  player: [
    ['#7dd3fc', '#0369a1', '#e0f2fe'],
    ['#fbbf24', '#b45309', '#fef3c7'],
    ['#a78bfa', '#5b21b6', '#ede9fe'],
    ['#34d399', '#065f46', '#d1fae5'],
    ['#fb7185', '#9f1239', '#ffe4e6'],
    ['#22d3ee', '#155e75', '#cffafe'],
    ['#f472b6', '#9d174d', '#fce7f3'],
    ['#facc15', '#854d0e', '#fef9c3'],
  ],
  helper: [
    ['#fde047', '#ca8a04', '#fffbeb'],
    ['#67e8f9', '#0e7490', '#ecfeff'],
    ['#c4b5fd', '#6d28d9', '#f5f3ff'],
    ['#86efac', '#15803d', '#f0fdf4'],
    ['#fda4af', '#be123c', '#fff1f2'],
    ['#93c5fd', '#1d4ed8', '#eff6ff'],
    ['#fdba74', '#c2410c', '#fff7ed'],
    ['#f0abfc', '#a21caf', '#fdf4ff'],
  ],
  enemy: [
    ['#ef4444', '#1c0505', '#fecaca'],
    ['#7f1d1d', '#0a0000', '#fb7185'],
    ['#111827', '#020617', '#f43f5e'],
    ['#4c0519', '#0f0210', '#fda4af'],
    ['#3f0a0a', '#140202', '#fb923c'],
    ['#1e1b4b', '#020617', '#c084fc'],
    ['#14532d', '#022c22', '#86efac'],
    ['#431407', '#120400', '#fdba74'],
  ],
  boss: [
    ['#dc2626', '#1a0202', '#fecaca'],
    ['#7c2d12', '#140404', '#fdba74'],
    ['#581c87', '#120018', '#e9d5ff'],
    ['#111827', '#020617', '#f87171'],
    ['#0f172a', '#020617', '#22d3ee'],
    ['#450a0a', '#090101', '#fb7185'],
    ['#365314', '#052e16', '#bef264'],
    ['#1e1b4b', '#020617', '#818cf8'],
  ],
};

function pathFor(kind: Kind, v: number): string {
  if (kind === 'helper') {
    const p = [
      'M50 8 L72 48 L58 48 L66 92 L34 92 L42 48 L28 48 Z',
      'M50 6 L78 40 L62 44 L70 96 L30 96 L38 44 L22 40 Z',
      'M50 10 L68 38 L80 70 L50 100 L20 70 L32 38 Z',
      'M50 4 L74 36 L60 40 L74 88 L50 110 L26 88 L40 40 L26 36 Z',
      'M50 12 C70 20 82 48 70 78 L50 104 L30 78 C18 48 30 20 50 12 Z',
      'M42 10 H58 L78 52 L58 52 L64 96 H36 L42 52 L22 52 Z',
      'M50 8 L86 54 L62 54 L70 100 H30 L38 54 L14 54 Z',
      'M50 6 L66 28 L84 48 L60 52 L68 98 H32 L40 52 L16 48 L34 28 Z',
    ];
    return p[v % p.length];
  }
  if (kind === 'enemy' || kind === 'boss') {
    const p = [
      'M50 118 L8 92 L26 78 L4 52 L22 56 L6 18 L36 40 L28 4 L50 28 L72 4 L64 40 L94 18 L78 56 L96 52 L74 78 L92 92 Z',
      'M50 120 L12 96 L20 74 L2 60 L24 58 L10 22 L40 36 L32 2 L50 22 L68 2 L60 36 L90 22 L76 58 L98 60 L80 74 L88 96 Z',
      'M50 116 L6 88 L28 80 L8 44 L30 50 L14 8 L42 30 L34 0 L50 20 L66 0 L58 30 L86 8 L70 50 L92 44 L72 80 L94 88 Z',
      'M48 118 L10 100 L4 70 L18 62 L2 34 L28 42 L16 6 L40 26 L50 0 L60 26 L84 6 L72 42 L98 34 L82 62 L96 70 L90 100 Z M38 72 L50 90 L62 72 L50 58 Z',
      'M50 118 L16 102 L6 76 L22 66 L8 38 L34 48 L22 10 L46 28 L50 2 L54 28 L78 10 L66 48 L92 38 L78 66 L94 76 L84 102 Z',
      'M50 120 L4 90 L26 84 L10 50 L32 56 L18 14 L44 34 L36 0 L50 18 L64 0 L56 34 L82 14 L68 56 L90 50 L74 84 L96 90 Z',
      'M50 116 L14 108 L2 78 L20 70 L6 40 L30 48 L20 8 L46 24 L50 0 L54 24 L80 8 L70 48 L94 40 L80 70 L98 78 L86 108 Z',
      'M50 118 L20 110 L8 86 L24 74 L4 48 L28 54 L12 16 L42 32 L28 2 L50 18 L72 2 L58 32 L88 16 L72 54 L96 48 L76 74 L92 86 L80 110 Z',
    ];
    return p[v % p.length];
  }
  const p = [
    'M50 4 L58 18 L78 30 L92 48 L70 46 L76 78 L86 92 L64 86 L58 104 L50 118 L42 104 L36 86 L14 92 L24 78 L30 46 L8 48 L22 30 L42 18 Z',
    'M50 2 L72 22 L96 40 L74 48 L84 82 L68 78 L74 108 L50 120 L26 108 L32 78 L16 82 L26 48 L4 40 L28 22 Z',
    'M50 6 L64 20 L88 34 L70 42 L82 74 L90 96 L66 90 L58 110 L50 118 L42 110 L34 90 L10 96 L18 74 L30 42 L12 34 L36 20 Z',
    'M50 3 L80 28 L94 50 L72 52 L80 88 L62 84 L68 112 L50 120 L32 112 L38 84 L20 88 L28 52 L6 50 L20 28 Z',
    'M50 5 C70 8 92 34 82 56 L96 70 L74 68 L80 100 L62 94 L50 118 L38 94 L20 100 L26 68 L4 70 L18 56 C8 34 30 8 50 5 Z',
    'M50 4 L60 16 L84 28 L96 46 L74 46 L82 76 L92 98 L68 90 L58 110 L50 118 L42 110 L32 90 L8 98 L18 76 L26 46 L4 46 L16 28 L40 16 Z',
    'M50 2 L68 18 L90 36 L72 44 L86 80 L66 76 L72 108 L50 120 L28 108 L34 76 L14 80 L28 44 L10 36 L32 18 Z',
    'M50 6 L76 24 L98 44 L76 50 L88 84 L70 80 L76 110 L50 118 L24 110 L30 80 L12 84 L24 50 L2 44 L24 24 Z',
  ];
  return p[v % p.length];
}

export default function JetCraft({
  kind = 'player',
  hue = 0,
  variant,
  className = '',
  style,
}: Props) {
  const v = ((variant ?? Math.round(hue / 42)) + 64) % 8;
  const [c1, c2, c3] = PALETTES[kind][v];
  const gid = `${kind}-${v}-${Math.round(hue)}`;
  const d = pathFor(kind, v);
  const isEnemy = kind === 'enemy' || kind === 'boss';

  return (
    <div className={`jet-visual jet-${kind} ${className}`} style={style}>
      <svg viewBox="0 0 100 120" className="jet-svg" aria-hidden>
        <defs>
          <linearGradient id={`${gid}-g`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={c3} />
            <stop offset="45%" stopColor={c1} />
            <stop offset="100%" stopColor={c2} />
          </linearGradient>
          <linearGradient id={`${gid}-w`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="100%" stopColor={c1} stopOpacity="0.25" />
          </linearGradient>
        </defs>
        <path d={d} fill={`url(#${gid}-g)`} stroke={c3} strokeWidth="1.6" />
        <path d={isEnemy ? 'M42 62 H58 L55 102 H45 Z' : 'M45 24 H55 L53 82 H47 Z'} fill={`url(#${gid}-w)`} />
        <path d={isEnemy ? 'M12 70 L34 62 L22 92 Z' : 'M18 58 L32 48 L28 72 Z'} fill={c2} opacity="0.95" />
        <path d={isEnemy ? 'M88 70 L66 62 L78 92 Z' : 'M82 58 L68 48 L72 72 Z'} fill={c2} opacity="0.95" />
        {isEnemy ? (
          <>
            <path d="M34 48 L50 70 L66 48 L58 44 L50 56 L42 44 Z" fill="#020617" />
            <circle cx="42" cy="50" r="3.6" fill="#f87171" />
            <circle cx="58" cy="50" r="3.6" fill="#f87171" />
            <circle cx="42" cy="50" r="1.4" fill="#fff" />
            <circle cx="58" cy="50" r="1.4" fill="#fff" />
            <path d="M38 78 H62 L56 90 H44 Z" fill="#111827" />
            <circle cx="36" cy="96" r="4.6" fill="#fb7185" />
            <circle cx="64" cy="96" r="4.6" fill="#fb7185" />
          </>
        ) : (
          <>
            <path d="M28 40 L50 22 L72 40 L62 46 L50 34 L38 46 Z" fill="#facc15" opacity="0.95" />
            <ellipse cx="50" cy="52" rx="9" ry="12" fill="#020617" opacity="0.62" />
            <ellipse cx="50" cy="50" rx="5.4" ry="7.4" fill={c3} opacity="0.98" />
            <rect x="33" y="62" width="34" height="10" rx="3" fill="#111827" opacity="0.85" />
            <text x="50" y="70" textAnchor="middle" fontSize="5.2" fontWeight="800" fill="#facc15">
              النسر حكومة
            </text>
            <circle cx="34" cy="96" r="5" fill="#fff7ed" opacity="0.95" />
            <circle cx="66" cy="96" r="5" fill="#fff7ed" opacity="0.95" />
            <circle cx="34" cy="96" r="2" fill={c1} />
            <circle cx="66" cy="96" r="2" fill={c1} />
          </>
        )}
      </svg>
      <span className="jet-engine" />
    </div>
  );
}

export function hueFromId(id: string, salt = 0): number {
  let n = salt;
  for (let i = 0; i < id.length; i++) n += id.charCodeAt(i) * (i + 3);
  return n % 340;
}

export function variantFromId(id: string, salt = 0): number {
  let n = salt * 17;
  for (let i = 0; i < id.length; i++) n += id.charCodeAt(i);
  return Math.abs(n) % 8;
}
