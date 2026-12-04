import type { PointerEvent } from 'react';
import type { Bullet, Crate, Enemy, OverlayKind, Particle, SaveData } from '../lib/types';
import { formatCoins } from '../lib/game';
import { stageMode, stageModeInfo, stageSky } from '../lib/catalog';
import { Coins, Heart, Home, Rocket, Shield, Users, Volume2, Zap } from 'lucide-react';
import JetCraft, { hueFromId, variantFromId } from './JetCraft';
import NuclearEffect from './NuclearEffect';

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
  fps?: number;
  consumableBtns: ConsumableBtn[];
  jetImg: string;
  helperImgs: string[];
  helperVip?: boolean[];
  jetVip?: boolean;
  onHome: () => void;
  onPointer: (x: number, y: number) => void;
  onNuke: () => void;
  onMissile: () => void;
  onToggleHelpers: () => void;
  onToggleAuto?: () => void;
  onUse: (id: string) => void;
  onLinesChange: (n: number) => void;
  onSpeedChange: (n: number) => void;
  onContinue: () => void;
  onVol?: (v: number) => void;
  onShotVol?: (v: number) => void;
  onBgVol?: (v: number) => void;
};

export default function GamePlay({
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
  fps,
  consumableBtns,
  jetImg,
  helperImgs,
  helperVip = [],
  jetVip = false,
  onHome,
  onPointer,
  onNuke,
  onMissile,
  onToggleHelpers,
  onToggleAuto,
  onUse,
  onLinesChange,
  onSpeedChange,
  onContinue,
  onVol,
  onShotVol,
  onBgVol,
}: Props) {
  const nukeBtns = consumableBtns.filter((b) => b.id.startsWith('nuke-'));
  const missileBtns = consumableBtns.filter((b) => b.id.startsWith('mis-'));
  const otherBtns = consumableBtns.filter((b) => !b.id.startsWith('nuke-') && !b.id.startsWith('mis-') && !b.id.startsWith('line-'));
  const hpPct = Math.max(0, (playerHp / Math.max(1, playerMaxHp)) * 100);
  const shPct = Math.max(0, (shield / Math.max(1, shieldMax || 1)) * 100);
  const maxLineSlider = Math.max(1, fireLines);
  const vol = save.settings.volume;

  const pointerFromEvent = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    onPointer(e.clientX - r.left, e.clientY - r.top);
  };

  return (
    <div className={`relative min-h-dvh overflow-hidden bg-black text-white ${save.settings.nightMode ? '' : 'brightness-110'}`} dir="rtl">
      <img src={stageSky(save.stage)} alt="" className="absolute inset-0 h-full w-full object-cover opacity-75" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_18%,rgba(255,255,255,.08),transparent_42%)]" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/60" />
      <div className="absolute inset-0" style={{ background: stageModeInfo(save.stage).overlay }} />
      <div className="pointer-events-none absolute inset-x-8 top-16 h-24 rounded-full blur-3xl" style={{ background: `${stageModeInfo(save.stage).accent}22` }} />

      <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-2 p-2 sm:p-3">
        <button type="button" onClick={onHome} className="pointer-events-auto inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur" title="خروج">
          <Home className="h-3.5 w-3.5" />
        </button>
        <div className="pointer-events-none min-w-0 flex-1 px-1">
          <div className="mx-auto flex max-w-md items-center justify-center gap-2 rounded-full border border-white/15 bg-black/40 px-3 py-1 text-[11px] font-bold shadow-[0_8px_24px_rgba(0,0,0,.25)] backdrop-blur">
            <span className="rounded-full px-2 py-0.5" style={{ background: `${stageModeInfo(save.stage).accent}33`, color: stageModeInfo(save.stage).accent }}>
              {stageMode(save.stage)}
            </span>
            <span>مستوى {save.stage}</span>
            <span className="inline-flex items-center gap-1 text-amber-200"><Coins className="h-3 w-3" />{formatCoins(save.coins)}</span>
          </div>
          <div className="mx-auto mt-1 flex max-w-md items-center gap-1.5">
            <Heart className="h-3 w-3 shrink-0 text-rose-400" />
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/55">
              <div className="h-full bg-gradient-to-l from-rose-500 to-orange-400" style={{ width: `${hpPct}%` }} />
            </div>
            <Shield className="h-3 w-3 shrink-0 text-sky-300" />
            <div className="h-1.5 w-16 overflow-hidden rounded-full bg-black/55 sm:w-24">
              <div className="h-full bg-sky-400" style={{ width: `${shPct}%` }} />
            </div>
          </div>
        </div>
        <div className="pointer-events-auto relative z-50 flex flex-col items-end gap-1">
          <div className="dock-vol">
            <span className="text-[9px]">طلق</span>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onShotVol?.(Math.max(0, Number(((save.settings.shotVol ?? vol) - 0.1).toFixed(1))));
              }}
            >
              −
            </button>
            <span>{Math.round((save.settings.shotVol ?? vol) * 100)}</span>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onShotVol?.(Math.min(1, Number(((save.settings.shotVol ?? vol) + 0.1).toFixed(1))));
              }}
            >
              +
            </button>
          </div>
          <div className="dock-vol">
            <Volume2 className="h-3 w-3" />
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onBgVol?.(Math.max(0, Number(((save.settings.bgVol ?? 0.28) - 0.08).toFixed(2))));
              }}
            >
              −
            </button>
            <span>{Math.round((save.settings.bgVol ?? 0.28) * 100)}</span>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onBgVol?.(Math.min(1, Number(((save.settings.bgVol ?? 0.28) + 0.08).toFixed(2))));
              }}
            >
              +
            </button>
          </div>
          {save.settings.showFps && fps !== undefined && <span className="text-[10px] text-zinc-300">{fps}</span>}
        </div>
      </header>

      <div
        className="absolute inset-0 z-10 touch-none"
        onPointerMove={pointerFromEvent}
        onPointerDown={pointerFromEvent}
      >
        {crates.map((c) => (
          <div
            key={c.id}
            className={`pointer-events-none absolute flex h-16 w-16 -translate-x-1/2 items-center justify-center rounded-2xl border-2 shadow-[0_8px_18px_rgba(0,0,0,.55)] sm:h-20 sm:w-20 ${
              c.kind === 'hp'
                ? 'border-rose-300 bg-rose-600/90 text-white'
                : c.kind === 'shield'
                  ? 'border-sky-300 bg-sky-600/90 text-white'
                  : c.kind === 'helper'
                    ? 'border-amber-200 bg-amber-500/90 text-black'
                    : 'border-cyan-200 bg-cyan-600/90 text-white'
            }`}
            style={{ left: c.x, top: c.y }}
          >
            {c.kind === 'hp' ? (
              <Heart className="h-8 w-8 fill-white" />
            ) : c.kind === 'shield' ? (
              <Shield className="h-8 w-8 fill-white" />
            ) : c.kind === 'helper' ? (
              <Users className="h-8 w-8" />
            ) : (
              <Rocket className="h-8 w-8" />
            )}
          </div>
        ))}
        {particles.map((p) => (
          <span
            key={p.id}
            className="pointer-events-none absolute rounded-full"
            style={{
              left: p.x - p.size / 2,
              top: p.y - p.size / 2,
              width: p.size * (p.life > 250 ? 1 : 1.8),
              height: p.size * (p.life > 250 ? 1 : 1.8),
              background: `radial-gradient(circle, #fff 0%, ${p.color} 35%, transparent 72%)`,
              opacity: Math.max(0, p.life / 520),
              boxShadow: `0 0 ${Math.max(8, p.size)}px ${p.color}`,
              transform: `scale(${Math.max(0.4, p.life / 380)})`,
            }}
          />
        ))}
        {bullets.map((b) =>
          b.vip && b.kind === 'gun' ? (
            <span
              key={b.id}
              className="pointer-events-none absolute vip-bullet"
              style={{
                left: b.x - b.w / 2,
                top: b.y,
                width: b.w,
                height: b.h,
                background: `conic-gradient(from 0deg, #ffffff, ${b.color}, #ffffff, ${b.color}, #ffffff)`,
                boxShadow: `0 0 14px 4px ${b.color}cc, 0 0 26px 10px ${b.color}66`,
                border: `1px solid ${b.color}`,
              }}
            >
              <span className="vip-bullet-core" style={{ background: `radial-gradient(circle, #fff 0%, ${b.color} 70%)` }} />
            </span>
          ) : (
            <span
              key={b.id}
              className="pointer-events-none absolute"
              style={{
                left: b.x - b.w / 2,
                top: b.y,
                width: b.kind === 'missile' ? (b.color === '#f43f5e' ? 22 : 18) : b.from === 'enemy' ? 16 : 12,
                height: b.kind === 'missile' ? (b.color === '#f43f5e' ? 52 : 44) : b.from === 'enemy' ? 34 : 28,
                borderRadius: b.kind === 'missile' ? 4 : b.from === 'enemy' ? 8 : 999,
                background:
                  b.kind === 'missile'
                    ? b.color === '#f43f5e'
                      ? 'linear-gradient(180deg,#ffffff 0%,#fb7185 20%,#f43f5e 45%,#be123c 75%,#4c0519 100%)'
                      : b.color === '#22c55e'
                        ? 'linear-gradient(180deg,#ecfdf5 0%,#4ade80 35%,#16a34a 70%,#14532d 100%)'
                        : 'linear-gradient(180deg,#eff6ff 0%,#60a5fa 35%,#2563eb 70%,#1e3a8a 100%)'
                    : b.from === 'enemy'
                      ? 'linear-gradient(180deg,#ffffff 0%,#ff3b3b 28%,#dc2626 70%,#7f1d1d 100%)'
                      : 'linear-gradient(180deg,#ffffff 0%,#fff566 22%,#facc15 55%,#ca8a04 100%)',
                boxShadow:
                  b.kind === 'missile'
                    ? b.color === '#f43f5e'
                      ? '0 0 26px 9px rgba(244,63,94,.98), 0 0 44px 14px rgba(251,113,133,.55)'
                      : b.color === '#22c55e'
                        ? '0 0 20px 6px rgba(34,197,94,.95)'
                        : '0 0 20px 6px rgba(59,130,246,.95)'
                    : b.from === 'enemy'
                      ? '0 0 16px 4px rgba(239,68,68,.95), 0 8px 18px rgba(185,28,28,.7)'
                      : '0 0 18px 5px rgba(250,204,21,.95), 0 10px 20px rgba(202,138,4,.65)',
                border: b.kind === 'missile' ? (b.color === '#f43f5e' ? '1px solid #fecdd3' : b.color === '#22c55e' ? '1px solid #86efac' : '1px solid #93c5fd') : b.from === 'enemy' ? '1px solid #fecaca' : '1px solid #fef08a',
                clipPath: b.kind === 'missile' ? 'polygon(50% 0, 82% 28%, 70% 100%, 30% 100%, 18% 28%)' : undefined,
                transform: b.from === 'enemy' ? 'rotate(180deg)' : undefined,
              }}
            />
          ),
        )}
        {enemies.map((e) => (
          <div key={e.id} className="pointer-events-none absolute" style={{ left: e.x, top: e.y, width: e.w, height: e.h }}>
            <JetCraft
              kind={e.isBoss ? 'boss' : 'enemy'}
              hue={hueFromId(e.id, save.stage * 9)}
              variant={variantFromId(e.id, save.stage)}
              className="inset-0 h-full w-full"
            />
            <div className="absolute -bottom-1 left-1 right-1 h-1.5 overflow-hidden rounded-full bg-black/70">
              <div className={`h-full ${e.isBoss ? 'bg-orange-400' : 'bg-lime-400'}`} style={{ width: `${Math.max(0, (e.hp / e.maxHp) * 100)}%` }} />
            </div>
          </div>
        ))}

        {helpersMerged &&
          helperImgs.map((img, i) =>
            helperVip[i] || img.includes('vip-jet') ? (
              <img
                key={img + String(i)}
                src={img.startsWith('/') ? img : '/images/vip-jet-c.jpg'}
                alt=""
                className="pointer-events-none absolute h-[62px] w-[62px] rounded-xl object-cover ring-2 ring-amber-300/80 sm:h-[72px] sm:w-[72px]"
                style={{ left: playerX + (i % 2 === 0 ? -68 : 94) + Math.floor(i / 2) * (i % 2 === 0 ? -18 : 18), top: playerY + 16 + Math.floor(i / 2) * 34, boxShadow: '0 0 18px rgba(250,204,21,.55)' }}
              />
            ) : (
              <JetCraft
                key={img + String(i)}
                kind="helper"
                hue={hueFromId(img, i * 47)}
                variant={variantFromId(img, i + save.stage)}
                className="h-[58px] w-[58px] sm:h-[68px] sm:w-[68px]"
                style={{ left: playerX + (i % 2 === 0 ? -64 : 90) + Math.floor(i / 2) * (i % 2 === 0 ? -18 : 18), top: playerY + 16 + Math.floor(i / 2) * 34 }}
              />
            ),
          )}

        {jetVip ? (
          <img
            src={jetImg}
            alt=""
            className={`pointer-events-none absolute h-[96px] w-[96px] rounded-2xl object-cover ring-2 ring-amber-200 sm:h-[110px] sm:w-[110px] ${save.equippedJet === 'vip-jet-gov' ? 'vip-holo' : ''}`}
            style={{ left: playerX - 4, top: playerY - 6, boxShadow: '0 0 28px rgba(250,204,21,.7)' }}
          />
        ) : (
          <JetCraft
            kind="player"
            hue={hueFromId(save.equippedJet)}
            variant={variantFromId(save.equippedJet)}
            className="h-[88px] w-[88px] sm:h-[100px] sm:w-[100px]"
            style={{ left: playerX, top: playerY }}
          />
        )}
        {shield > 0 && (
          <div
            className="pointer-events-none absolute rounded-full border-2 border-sky-300/80"
            style={{ left: playerX - 14, top: playerY - 12, width: 116, height: 116, boxShadow: '0 0 22px rgba(56,189,248,.4)' }}
          />
        )}
      </div>

      <div className="hud-dock pointer-events-none absolute inset-x-0 bottom-0">
        <div className="pointer-events-auto mx-auto max-w-3xl">
          <div className="hud-row">
            <button type="button" onClick={onToggleHelpers} className={`dock-circle ${helpersMerged ? 'on' : ''}`} title="دمج المساعدات">
              <Users className="h-4 w-4" />
            </button>
            <div className="dock-step">
              <button type="button" onClick={() => onLinesChange(Math.max(1, fireLines - 1))}>−</button>
              <span>{fireLines}</span>
              <button type="button" onClick={() => onLinesChange(Math.min(maxLineSlider, fireLines + 1))}>+</button>
            </div>
            <div className="dock-step">
              <button type="button" onClick={() => onSpeedChange(Math.max(0.6, Number((fireSpeed - 0.1).toFixed(1))))}>−</button>
              <span>{fireSpeed.toFixed(1)}</span>
              <button type="button" onClick={() => onSpeedChange(Math.min(3, Number((fireSpeed + 0.1).toFixed(1))))}>+</button>
            </div>
            <button type="button" onClick={() => onToggleAuto?.()} className={`dock-circle ${save.settings.autoFire ? 'on' : ''}`} title="رمي تلقائي">
              <Zap className="h-4 w-4" />
            </button>
          </div>
          <div className="hud-items">
            <button type="button" onClick={onNuke} className="dock-main nuke">نووي</button>
            {missileBtns.map((b) => (
              <button key={b.id} type="button" onClick={() => onUse(b.id)} className="dock-item">
                <img src={b.img} alt="" />
                <em>{b.owned ? '∞' : b.stock}</em>
              </button>
            ))}
            {[...nukeBtns, ...otherBtns].slice(0, 6).map((b) => (
              <button key={b.id} type="button" onClick={() => onUse(b.id)} className="dock-item">
                <img src={b.img} alt="" />
                <em>{b.owned ? '∞' : b.stock}</em>
              </button>
            ))}
          </div>
        </div>
      </div>

      {overlay === 'nuke' && <NuclearEffect active />}
      {overlay !== 'none' && (
        <div className={`absolute inset-0 z-[90] flex items-center justify-center p-4 ${overlay === 'nuke' ? 'bg-transparent pointer-events-none' : 'bg-black/70'}`}>
          {overlay === 'win' && (
            <div className="relative max-w-lg overflow-hidden rounded-3xl border border-amber-300/30 bg-black/70 p-4 text-center">
              <div className="fireworks-stage">
                {Array.from({ length: 18 }).map((_, i) => (
                  <span key={i} className="fw" style={{ left: `${8 + (i * 5) % 84}%`, animationDelay: `${i * 0.08}s`, background: i % 2 ? '#facc15' : '#fb7185' }} />
                ))}
              </div>
              <img src="/images/win-fx.jpg" alt="" className="mx-auto mb-3 w-full rounded-2xl object-cover" />
              <p className="text-2xl font-black text-amber-100">فوز! مفرقعات النصر</p>
              <button type="button" onClick={onContinue} className="mt-4 rounded-xl bg-amber-400 px-5 py-2 font-black text-black">المرحلة التالية</button>
            </div>
          )}
          {overlay === 'lose' && (
            <div className="relative max-w-lg overflow-hidden rounded-3xl border border-red-400/40 bg-black/75 p-4 text-center">
              <div className="lose-stage" />
              <img src="/images/lose-fx.jpg" alt="" className="mx-auto mb-3 w-full rounded-2xl object-cover" />
              <p className="text-2xl font-black text-red-300">خسارة</p>
              <button type="button" onClick={onHome} className="mt-4 rounded-xl bg-red-600 px-5 py-2 font-black">العودة</button>
            </div>
          )}
          {overlay === 'nuke' && (
            <div className="max-w-lg text-center">
              <p className="relative z-10 text-xl font-black text-amber-100 drop-shadow">تم تدمير كل شيء باستخدام قنبلة نووية</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
