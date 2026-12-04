import { motion } from 'framer-motion';
import { Coins, Crosshair, Heart, Home } from 'lucide-react';
import type { Enemy, SaveData } from '../lib/types';
import { ENEMY_META, formatCoins, playerDamage, upgradeCost } from '../lib/game';

type Props = {
  save: SaveData;
  enemies: Enemy[];
  baseHp: number;
  baseMaxHp: number;
  spawned: number;
  totalToSpawn: number;
  nuclearBusy: boolean;
  onHit: (id: string) => void;
  onNuclear: () => void;
  onUpgrade: () => void;
  onHome: () => void;
};

export default function GameScreen({
  save,
  enemies,
  baseHp,
  baseMaxHp,
  spawned,
  totalToSpawn,
  nuclearBusy,
  onHit,
  onNuclear,
  onUpgrade,
  onHome,
}: Props) {
  const cost = upgradeCost(save.damageLevel);
  const hpPct = Math.max(0, (baseHp / baseMaxHp) * 100);
  const remaining = Math.max(0, totalToSpawn - spawned) + enemies.length;

  return (
    <div className="relative min-h-dvh overflow-hidden bg-[#0a0b10] text-white" dir="rtl">
      <img
        src="/images/battlefield.jpg"
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-55"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-transparent to-black/80" />

      <div className="relative z-10 flex min-h-dvh flex-col">
        <header className="flex flex-wrap items-center justify-between gap-2 px-3 py-3 sm:px-5">
          <button
            type="button"
            onClick={onHome}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/50 px-3 py-1.5 text-sm backdrop-blur"
          >
            <Home className="h-4 w-4" />
            الرئيسية
          </button>

          <div className="rounded-full border border-orange-400/30 bg-black/55 px-3 py-1.5 text-sm font-bold text-orange-100 backdrop-blur">
            المرحلة {save.stage}
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-black/55 px-3 py-1.5 text-sm font-bold text-amber-100 backdrop-blur">
            <Coins className="h-4 w-4 text-amber-300" />
            {formatCoins(save.coins)}
          </div>
        </header>

        <div className="px-3 sm:px-5">
          <div className="mb-1 flex items-center justify-between text-xs text-zinc-200 sm:text-sm">
            <span className="inline-flex items-center gap-1">
              <Heart className="h-4 w-4 text-rose-400" />
              صحة القاعدة
            </span>
            <span>
              {Math.max(0, Math.ceil(baseHp))}/{baseMaxHp} · متبقّي {remaining}
            </span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-black/50 ring-1 ring-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-l from-rose-600 to-orange-400 transition-all duration-300"
              style={{ width: `${hpPct}%` }}
            />
          </div>
        </div>

        <div className="relative mx-3 mt-3 flex-1 overflow-hidden rounded-3xl border border-white/10 bg-black/20 shadow-inner sm:mx-5">
          <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-rose-600/25 to-transparent sm:w-24" />
          <div className="pointer-events-none absolute bottom-3 right-3 rounded-xl border border-white/10 bg-black/45 px-2.5 py-1 text-[11px] text-zinc-200 backdrop-blur">
            اضغط على الأعداء لتدميرهم
          </div>

          {enemies.map((e) => {
            const meta = ENEMY_META[e.kind];
            const pct = (e.hp / e.maxHp) * 100;
            return (
              <button
                key={e.id}
                type="button"
                onClick={() => onHit(e.id)}
                className={`absolute -translate-x-1/2 -translate-y-1/2 ${meta.w} select-none`}
                style={{ left: `${e.x}%`, top: `${e.y}%` }}
              >
                <img
                  src={meta.img}
                  alt={meta.label}
                  className="h-full w-full rounded-xl object-cover ring-2 ring-white/20 shadow-lg"
                  draggable={false}
                />
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-black/70">
                  <div className="h-full bg-lime-400" style={{ width: `${pct}%` }} />
                </div>
              </button>
            );
          })}

          {enemies.length === 0 && spawned < totalToSpawn && (
            <div className="absolute inset-0 flex items-center justify-center text-sm text-zinc-200">
              الأعداء يتقدمون...
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-2 p-3 sm:grid-cols-3 sm:p-5">
          <button
            type="button"
            onClick={onUpgrade}
            className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-black/55 px-4 py-3 text-sm font-bold backdrop-blur"
          >
            <Crosshair className="h-4 w-4 text-sky-300" />
            تطوير الضرر ({playerDamage(save.damageLevel)}) · {formatCoins(cost)}
          </button>

          <motion.button
            type="button"
            onClick={onNuclear}
            disabled={nuclearBusy}
            whileTap={{ scale: nuclearBusy ? 1 : 0.97 }}
            className="relative flex items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-l from-red-700 via-orange-600 to-amber-400 px-4 py-3 text-base font-black text-black shadow-[0_10px_28px_rgba(255,70,0,0.45)] disabled:opacity-60"
          >
            <img src="/images/nuke-icon.jpg" alt="" className="h-7 w-7 rounded-md object-cover ring-1 ring-black/30" />
            نووي
          </motion.button>

          <div className="flex items-center justify-center rounded-2xl border border-white/10 bg-black/45 px-4 py-3 text-center text-xs text-zinc-200 backdrop-blur sm:text-sm">
            اضغط نووي لتدمير كل شيء والانتقال للمرحلة التالية
          </div>
        </div>
      </div>
    </div>
  );
}
