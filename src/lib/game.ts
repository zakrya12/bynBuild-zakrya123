import type { Enemy } from './types';
import { TOTAL_STAGES, stageBossImg, stageEnemyImg } from './catalog';

export { TOTAL_STAGES };

export function formatCoins(n: number): string {
  return Math.floor(n).toLocaleString('ar-EG');
}

export function uid(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function band(stage: number): 'easy' | 'mid' | 'hard' {
  if (stage <= 100) return 'easy';
  if (stage <= 250) return 'mid';
  return 'hard';
}

export function stageEnemyCount(stage: number): number {
  const b = band(stage);
  if (b === 'easy') return Math.min(5 + Math.floor(stage * 0.03), 10);
  if (b === 'mid') return Math.min(9 + Math.floor((stage - 100) * 0.04), 16);
  return Math.min(16 + Math.floor((stage - 250) * 0.04), 28);
}

export function stageClearReward(stage: number): number {
  return 40_000 + stage * 14_000;
}

export function createFodder(stage: number, width: number): Enemy {
  const b = band(stage);
  const hp =
    b === 'easy'
      ? Math.round(38 + stage * 8)
      : b === 'mid'
        ? Math.round(140 + (stage - 100) * 18)
        : Math.round(900 + (stage - 250) * 55 + Math.pow(stage - 249, 1.25) * 8);
  const size = b === 'hard' ? 92 + Math.min((stage - 250) * 0.08, 28) : 78 + Math.min(stage * 0.08, 22);
  return {
    id: uid(),
    x: 40 + Math.random() * Math.max(40, width - 80),
    y: -40 - Math.random() * 80,
    w: size,
    h: size,
    hp,
    maxHp: hp,
    speed:
      b === 'easy'
        ? 0.85 + stage * 0.008 + Math.random() * 0.15
        : b === 'mid'
          ? 1.05 + (stage - 100) * 0.01 + Math.random() * 0.2
          : 1.45 + (stage - 250) * 0.018 + Math.random() * 0.35,
    vx: (Math.random() - 0.5) * (b === 'hard' ? 0.7 : 0.35),
    damage:
      b === 'easy'
        ? 8 + Math.floor(stage * 0.12)
        : b === 'mid'
          ? 16 + Math.floor((stage - 100) * 0.22)
          : 48 + Math.floor((stage - 250) * 0.7),
    fireCd: b === 'hard' ? 90 + Math.random() * 180 : 260 + Math.random() * 420,
    fireEvery: b === 'easy' ? 980 : b === 'mid' ? 720 : Math.max(140, 420 - (stage - 250) * 0.8),
    img: stageEnemyImg(stage),
    isBoss: false,
    reward: 1_100 + stage * 220,
  };
}

export function createBoss(stage: number, width: number): Enemy {
  const b = band(stage);
  const hp =
    b === 'easy'
      ? Math.round(280 + stage * 18)
      : b === 'mid'
        ? Math.round(1400 + (stage - 100) * 55)
        : Math.round(9000 + (stage - 250) * 220 + Math.pow(stage - 249, 1.3) * 20);
  const size = 176 + Math.min(stage * 0.12, 58);
  return {
    id: uid(),
    x: width / 2 - size / 2,
    y: 24,
    w: size,
    h: size * 0.74,
    hp,
    maxHp: hp,
    speed: b === 'hard' ? 0.42 + (stage - 250) * 0.004 : 0.22 + stage * 0.003,
    vx: b === 'hard' ? 0.95 : 0.5,
    damage:
      b === 'easy'
        ? 14 + Math.floor(stage * 0.15)
        : b === 'mid'
          ? 28 + Math.floor((stage - 100) * 0.28)
          : 70 + Math.floor((stage - 250) * 0.9),
    fireCd: b === 'hard' ? 60 : 140,
    fireEvery: b === 'easy' ? 780 : b === 'mid' ? 480 : Math.max(110, 280 - (stage - 250) * 0.4),
    img: stageBossImg(stage),
    isBoss: true,
    reward: 14_000 + stage * 1_100,
  };
}

export function clamp(n: number, a: number, b: number): number {
  return Math.max(a, Math.min(b, n));
}

export function formatMs(ms: number): string {
  const s = Math.ceil(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}س ${m}د`;
  return `${m}د ${sec}ث`;
}
