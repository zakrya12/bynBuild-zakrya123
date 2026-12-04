import type { Bullet, Crate, Enemy, OverlayKind, Particle, SaveData } from '../lib/types';
import { formatCoins } from '../lib/game';
import { getItem, stageMode, stageSky } from '../lib/catalog';
import { Coins, Heart, Home, Shield } from 'lucide-react';

export type ConsumableBtn = { id: string; label: string; stock: number; owned: boolean; img: string };

type Props = {
  save: SaveData;
  playerX: number;
  playerY: number;
  playerHp: number;
  playerMaxHp: number;
  shield: number;
  shieldMax: number;
  enemies: Enemy[];
  bullets: Bullet[];
  crates: Crate[];
  particles: Particle[];
  helpersMerged: boolean;
  overlay: OverlayKind;
  fireLines: number;
  fireSpeed: number;
  missileActive: boolean;
  consumableBtns: ConsumableBtn[];
  fps?: number;
  onHome: () => void;
  onMove: (x: number) => void;
  onNuke: (id: string) => void;
  onMissile: (id: string) => void;
  onUseItem: (id: string) => void;
  onToggleHelpers: () => void;
  onLinesChange: (n: number) => void;
  onSpeedChange: (n: number) => void;
  onOverlayAck: () => void;
};

export default function GameArena({
  save,
  playerX,
  playerY,
  playerHp,
  playerMaxHp,
  shield,
  shieldMax,
  enemies,
  bullets,
  crates,
  particles,
  helpersMerged,
  overlay,
  fireLines,
  fireSpeed,
  missileActive,
  consumableBtns,
  fps,
  onHome,
  onMove,
  onNuke,
  onMissile,
  onUseItem,
  onToggleHelpers,
  onLinesChange,
  onSpeedChange,
  onOverlayAck,
}: Props) {
  const jet = getItem(save.equippedJet);
  const helperItems = save.equippedHelpers.map((id) => getItem(id)).filter(Boolean);
  const nukeBtns = consumableBtns.filter((b) => b.id.startsWith('nuke-'));
  const missileBtns = consumableBtns.filter((b) => b.id.startsWith('mis-'));
  const otherBtns = consumableBtns.filter((b) => !b.id.startsWith('nuke-') && !b.id.startsWith('mis-'));
  const hpPct = Math.max(0, (playerHp / Math.max(1, playerMaxHp)) * 100);
  const shPct = shieldMax > 0 ? Math.max(0, (shield / shieldMax) * 100) : 0;
  const big = save.settings.bigButtons;

  return (
    <div className="relative min-h-dvh overflow-hidden bg-black text-white" dir="rtl">
      <img src={stageSky(save.stage)} alt="" className="absolute inset-0 h-full w-full object-cover opacity-70" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/70" />

      <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 px-2 py-2 sm:px-4">
        <button type="button" onClick={onHome} className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/55 px-3 py-1.5 text-xs sm:text-sm">
          <Home className="h-4 w-4" /> خروج للرئيسية
        </button>
        <div className="rounded-full border border-orange-400/30 bg-black/55 px-3 py-1.5 text-xs font-bold sm:text-sm">
          مرحلة {save.stage} · {stageMode(save.stage)}
        </div>
        <div className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-black/55 px-3 py-1.5 text-xs font-bold text-amber-100 sm:text-sm">
          <Coins className="h-4 w-4" /> {formatCoins(save.coins)}
        </div>
      </div>

      <div className="relative z-20 mx-2 mb-1 rounded-xl border border-white/10 bg-black/45 px-3 py-2 backdrop-blur">
        <div className="mb-1 flex items-center gap-2 text-xs">
          <Heart className="h-3.5 w-3.5 text-rose-400" /> دم
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-zinc-800">
            <div className="h-full bg-rose-500" style={{ width: `${hpPct}%` }} />
          </div>
          <span>{Math.ceil(playerHp)}</span>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <Shield className="h-3.5 w-3.5 text-sky-300" /> درع
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-zinc-800">
            <div className="h-full bg-sky-400" style={{ width: `${shPct}%` }} />
          </div>
          <span>{Math.ceil(shield)}</span>
        </div>
      </div>

      <div
        className="relative z-10 mx-auto h-[58dvh] w-full max-w-3xl touch-none sm:h-[64dvh]"
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          onMove(e.clientX - r.left);
        }}
        onPointerDown={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          onMove(e.clientX - r.left);
        }}
      >
        {particles.map((p) => (
          <span
            key={p.id}
            className="pointer-events-none absolute rounded-full"
            style={{ left: p.x, top: p.y, width: p.size, height: p.size, background: p.color, opacity: Math.max(0, p.life) }}
          />
        ))}
        {crates.map((c) => (
          <img key={c.id} src="/images/crate.jpg" alt="" className="absolute h-10 w-10 rounded-md object-cover" style={{ left: c.x, top: c.y }} />
        ))}
        {bullets.map((b) => (
          <span
            key={b.id}
            className="absolute rounded-full"
            style={{ left: b.x, top: b.y, width: b.w, height: b.h, background: b.color, boxShadow: `0 0 8px ${b.color}` }}
          />
        ))}
        {enemies.map((e) => (
          <div key={e.id} className="absolute" style={{ left: e.x, top: e.y, width: e.w, height: e.h + 10 }}>
            <img src={e.img} alt="" className="h-[calc(100%-10px)] w-full rounded-xl object-cover ring-2 ring-red-400/40" draggable={false} />
            <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-black/70">
              <div className="h-full bg-lime-400" style={{ width: `${Math.max(0, (e.hp / e.maxHp) * 100)}%` }} />
            </div>
          </div>
        ))}
        {helpersMerged &&
          helperItems.map((h, i) =>
            h ? (
              <img
                key={h.id}
                src={h.img}
                alt=""
                className="absolute h-16 w-16 rounded-lg object-cover ring-2 ring-cyan-300/50 sm:h-20 sm:w-20"
                style={{ left: playerX + (i % 2 === 0 ? -70 : 78), top: playerY + 10 + Math.floor(i / 2) * 18 }}
              />
            ) : null,
          )}
        <img
          src={jet?.img || '/images/player-jet-1.jpg'}
          alt=""
          className="absolute h-20 w-20 rounded-xl object-cover ring-2 ring-amber-300/50 sm:h-24 sm:w-24"
          style={{ left: playerX, top: playerY }}
          draggable={false}
        />
      </div>

      <div className="relative z-20 space-y-2 px-2 pb-3 sm:px-4">
        {(save.fireLinesOwned > 0 || save.fireLinesConsumable > 0) && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-xs">
            <span>تحكم الخطوط: {fireLines}</span>
            <input type="range" min={1} max={Math.max(1, fireLines)} value={Math.min(fireSpeed ? fireLines : fireLines, Math.max(1, fireLines))} onChange={(e) => onLinesChange(Number(e.target.value))} />
            <span>سرعة النيران {fireSpeed}</span>
            <input type="range" min={1} max={10} value={fireSpeed} onChange={(e) => onSpeedChange(Number(e.target.value))} />
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onToggleHelpers} className={`rounded-xl border px-3 py-2 text-xs font-bold ${helpersMerged ? 'border-cyan-300 bg-cyan-900/50' : 'border-white/15 bg-black/50'}`}>
            {helpersMerged ? 'فصل المساعدات' : 'دمج المساعدات'}
          </button>
          {nukeBtns.map((b) => (
            <button key={b.id} type="button" onClick={() => onNuke(b.id)} className={`${big ? 'py-3' : 'py-2'} inline-flex items-center gap-1 rounded-xl bg-gradient-to-l from-red-700 to-amber-400 px-3 text-xs font-black text-black`}>
              <img src={b.img} alt="" className="h-5 w-5 rounded object-cover" />
              {b.label} {b.owned ? 'مملوك' : `×${b.stock}`}
            </button>
          ))}
          {missileBtns.map((b) => (
            <button key={b.id} type="button" onClick={() => onMissile(b.id)} className={`${big ? 'py-3' : 'py-2'} inline-flex items-center gap-1 rounded-xl bg-gradient-to-l from-fuchsia-700 to-orange-400 px-3 text-xs font-black`}>
              <img src={b.img} alt="" className="h-5 w-5 rounded object-cover" />
              {b.label} {missileActive ? 'يرمي' : b.owned ? 'مملوك' : `×${b.stock}`}
            </button>
          ))}
          {otherBtns.map((b) => (
            <button key={b.id} type="button" onClick={() => onUseItem(b.id)} className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs font-bold">
              <img src={b.img} alt="" className="h-5 w-5 rounded object-cover" />
              {b.label} {b.owned ? 'مملوك' : `×${b.stock}`}
            </button>
          ))}
        </div>
        {save.settings.showFps && <p className="text-[10px] text-zinc-400">FPS {fps ?? '-'}</p>}
      </div>

      {overlay !== 'none' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          {overlay === 'win' && (
            <div className="max-w-md overflow-hidden rounded-3xl border border-amber-300/40 bg-black/80 text-center">
              <img src="/images/win-fx.jpg" alt="" className="h-40 w-full object-cover" />
              <div className="p-5">
                <p className="text-2xl font-black text-amber-200">فزت بالمرحلة!</p>
                <p className="mt-1 text-sm text-zinc-300">مفرقعات النصر</p>
                <button type="button" onClick={onOverlayAck} className="mt-4 rounded-xl bg-amber-400 px-5 py-2 font-black text-black">متابعة</button>
              </div>
            </div>
          )}
          {overlay === 'lose' && (
            <div className="max-w-md overflow-hidden rounded-3xl border border-red-500/50 bg-black/80 text-center">
              <img src="/images/lose-fx.jpg" alt="" className="h-40 w-full object-cover" />
              <div className="p-5">
                <p className="text-2xl font-black text-red-300">هزيمة</p>
                <p className="mt-1 text-sm text-zinc-300">إشارة حمراء · نفس المستوى محفوظ</p>
                <button type="button" onClick={onOverlayAck} className="mt-4 rounded-xl bg-red-600 px-5 py-2 font-black">العودة</button>
              </div>
            </div>
          )}
          {overlay === 'nuke' && (
            <div className="max-w-lg text-center">
              <img src="/images/nuclear-blast.jpg" alt="" className="mx-auto mb-3 w-full max-w-md rounded-2xl object-cover shadow-[0_0_40px_rgba(255,80,0,.5)]" />
              <p className="text-xl font-black text-amber-100">تم تدمير كل شيء باستخدام قنبلة نووية</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
