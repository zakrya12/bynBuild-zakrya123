import type { ReactNode } from 'react';
import { useState } from 'react';
import { Home, MessageCircle } from 'lucide-react';
import type { SaveData, Screen } from '../lib/types';
import { TOTAL_STAGES, stageMode, stageSky, PLAYER_JETS, HELPER_JETS, WEAPONS, NUKES, MISSILES } from '../lib/catalog';
import { DAILY_REWARD } from '../lib/storage';
import { formatCoins, formatMs, stageClearReward } from '../lib/game';

type Common = {
  save: SaveData;
  onHome: () => void;
  onGo: (s: Screen) => void;
  onSelectStage?: (n: number) => void;
  canClaim?: boolean;
  remainMs?: number;
  onDaily?: () => void;
};

export function StagesScreen({ save, onHome, onSelectStage }: Common) {
  const [page, setPage] = useState(0);
  const per = 50;
  const pages = Math.ceil(TOTAL_STAGES / per);
  const start = page * per + 1;
  const end = Math.min(TOTAL_STAGES, (page + 1) * per);
  return (
    <Shell title="المراحل والمستويات" onHome={onHome}>
      <p className="mb-3 text-sm text-zinc-300">
        {TOTAL_STAGES} مستوى مختلف. كل مستوى أقوى وأصعب وأرعب من الذي قبله.
      </p>
      <div className="mb-3 flex flex-wrap gap-2">
        {Array.from({ length: pages }, (_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setPage(i)}
            className={`rounded-full px-3 py-1 text-xs font-black ${page === i ? 'bg-amber-400 text-black' : 'border border-white/15'}`}
          >
            {i * per + 1}-{Math.min(TOTAL_STAGES, (i + 1) * per)}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {Array.from({ length: end - start + 1 }, (_, i) => start + i).map((n) => {
          const locked = n > save.maxStage;
          return (
            <button
              key={n}
              type="button"
              disabled={locked}
              onClick={() => onSelectStage?.(n)}
              className={`overflow-hidden rounded-xl border text-xs font-bold disabled:opacity-40 ${
                n === save.stage ? 'border-amber-400' : 'border-white/10'
              }`}
            >
              <img src={stageSky(n)} alt="" className="h-12 w-full object-cover" />
              <div className="bg-black/60 p-1">
                {n} · {stageMode(n)}
              </div>
            </button>
          );
        })}
      </div>
    </Shell>
  );
}

export function ContactScreen({ onHome }: Common) {
  const openWhats = () => {
    window.open('https://wa.me/966530010935', '_blank', 'noopener,noreferrer');
  };
  return (
    <Shell title="تواصل مع الإدارة" onHome={onHome}>
      <div className="mx-auto max-w-xl rounded-3xl border border-amber-300/30 bg-gradient-to-b from-black/70 to-amber-950/20 p-6 text-center shadow-[0_0_40px_rgba(251,191,36,.12)]">
        <p className="text-sm font-bold text-amber-200">الحكومة وميرو</p>
        <h2 className="mt-2 text-2xl font-black leading-10 text-white">أهلاً وسهلاً بك في سماء الحرب</h2>
        <p className="mt-4 text-sm leading-8 text-zinc-200">
          نرحّب بك أجمل ترحيب في عالم القتال الجوي. إدارة اللعبة جاهزة لخدمتك، واستقبال ملاحظاتك، ودعمك في أي مشكلة أو اقتراح.
          يسعدنا تواصلك معنا مباشرة عبر واتساب، وسنرد عليك بأسرع وقت باحترام واهتمام كامل.
        </p>
        <p className="mt-3 text-xs leading-6 text-zinc-400">
          سواء كان استفساراً عن المتجر أو المستويات أو حسابك، نحن هنا لأجلك.
        </p>
        <button
          type="button"
          onClick={openWhats}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 py-3 text-base font-black text-black"
        >
          <MessageCircle className="h-5 w-5" /> تواصل عبر واتساب
        </button>
        <p className="mt-2 text-xs text-zinc-500">+966530010935</p>
      </div>
    </Shell>
  );
}

export function HelpersScreen({ save, onHome, onGo }: Common) {
  return (
    <Shell title="الطائرات المساعدة" onHome={onHome}>
      <p className="mb-3 text-sm text-zinc-300">اشترِ المساعدات من المتجر ثم ادمجها أو افصلها داخل المعركة.</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {HELPER_JETS.slice(0, 24).map((h) => (
          <div key={h.id} className="rounded-xl border border-white/10 bg-white/5 p-2">
            <img src={h.img} alt="" className="h-20 w-full rounded-lg bg-slate-950 object-contain" />
            <p className="mt-1 text-xs font-bold">{h.name}</p>
            <p className="text-[10px] text-zinc-400">{h.desc}</p>
          </div>
        ))}
      </div>
      <button type="button" onClick={() => onGo('shop')} className="mt-4 rounded-xl bg-amber-400 px-4 py-2 font-black text-black">
        فتح المتجر
      </button>
      <p className="mt-2 text-xs text-zinc-500">المساعدات المدمجة الآن: {save.equippedHelpers.length}</p>
    </Shell>
  );
}

export function HangarScreen({ save, onHome }: Common) {
  const jets = PLAYER_JETS.filter((j) => save.owned[j.id] || (save.consumables[j.id] || 0) > 0);
  return (
    <Shell title="حظيرة الطائرات" onHome={onHome}>
      <p className="mb-3 text-sm text-zinc-300">طائراتك الكبيرة والواضحة. الحالية: {save.equippedJet}</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {(jets.length ? jets : PLAYER_JETS.slice(0, 8)).map((j) => (
          <div key={j.id} className="rounded-xl border border-white/10 bg-white/5 p-2">
            <img src={j.img} alt="" className="h-28 w-full rounded-lg bg-slate-950 object-contain" />
            <p className="mt-1 text-xs font-bold">{j.name}</p>
          </div>
        ))}
      </div>
    </Shell>
  );
}

export function HelpersHub({ save, onHome }: Common) {
  const hs = HELPER_JETS.filter((j) => save.owned[j.id] || (save.consumables[j.id] || 0) > 0).slice(0, 60);
  return (
    <Shell title="قسم المساعدات المحيطية" onHome={onHome}>
      <p className="mb-3 text-sm text-zinc-300">المدمجة الآن: {save.equippedHelpers.length}</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {(hs.length ? hs : HELPER_JETS.slice(0, 12)).map((j) => (
          <div key={j.id} className="rounded-xl border border-white/10 p-2">
            <img src={j.img} alt="" className="h-24 w-full rounded-lg bg-slate-950 object-contain" />
            <p className="mt-1 text-[11px] font-bold">{j.name}</p>
          </div>
        ))}
      </div>
    </Shell>
  );
}

export function ArsenalScreen({ onHome }: Common) {
  return (
    <Shell title="الترسانة" onHome={onHome}>
      <p className="mb-3 text-sm text-zinc-300">أسلحة سريعة، صواريخ، نووي عادي وقوي.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {[...WEAPONS.slice(0, 8), ...NUKES, ...MISSILES.slice(0, 8)].map((it) => (
          <div key={it.id} className="flex gap-3 rounded-xl border border-white/10 p-2">
            <img src={it.img} alt="" className="h-16 w-16 rounded-lg object-cover" />
            <div>
              <p className="text-sm font-black">{it.name}</p>
              <p className="text-xs text-zinc-400">{formatCoins(it.price)}</p>
            </div>
          </div>
        ))}
      </div>
    </Shell>
  );
}

export function MissionsScreen({ save, onHome }: Common) {
  const missions = [
    { id: 'm1', t: 'دمّر 50 عدواً', ok: save.enemiesDestroyed >= 50, r: 200_000 },
    { id: 'm2', t: 'اربح 10 جولات', ok: save.wins >= 10, r: 350_000 },
    { id: 'm3', t: 'استخدم نووياً', ok: save.nukesUsed >= 1, r: 150_000 },
    { id: 'm4', t: 'وصل للمرحلة 20', ok: save.maxStage >= 20, r: 500_000 },
    { id: 'm5', t: 'اجمع 10 ملايين', ok: save.coins >= 10_000_000, r: 250_000 },
  ];
  return (
    <Shell title="المهام" onHome={onHome}>
      <div className="space-y-2">
        {missions.map((m) => (
          <div key={m.id} className="rounded-xl border border-white/10 bg-white/5 p-3">
            <p className="font-bold">{m.t}</p>
            <p className="text-xs text-zinc-400">{m.ok ? 'مكتملة' : 'قيد التقدم'} · مكافأة {formatCoins(m.r)}</p>
          </div>
        ))}
      </div>
    </Shell>
  );
}

export function StatsScreen({ save, onHome }: Common) {
  return (
    <Shell title="الإحصائيات" onHome={onHome}>
      <ul className="space-y-2 text-sm">
        <li>انتصارات: {save.wins}</li>
        <li>خسائر: {save.losses}</li>
        <li>أعداء مدمرون: {save.enemiesDestroyed}</li>
        <li>نووي مستخدم: {save.nukesUsed}</li>
        <li>أعلى مرحلة: {save.maxStage}</li>
        <li>مكافأة المرحلة الحالية: {formatCoins(stageClearReward(save.stage))}</li>
      </ul>
    </Shell>
  );
}

export function AboutScreen({ onHome, onGo }: Common) {
  return (
    <Shell title="عن اللعبة" onHome={onHome}>
      <p className="leading-7 text-zinc-200">
        سماء الحرب لعبة حرب وطيران بالعربية بالكامل. تطلق وتُطلق عليك، تسقط صناديق الدم والدرع وخطوط النيران.
        المتجر يضم مئات الطائرات والمساعدات والأسلحة. المطوّر: الحكومة وميرو.
      </p>
      <button
        type="button"
        onClick={() => onGo('admin')}
        className="mt-5 rounded-xl border border-white/15 px-4 py-2 text-sm font-bold"
      >
        قسم الإدارة
      </button>
    </Shell>
  );
}

export function DailyScreen({ save, onHome, canClaim, remainMs, onDaily }: Common) {
  return (
    <Shell title="التسجيل اليومي" onHome={onHome}>
      <img src="/images/daily-reward.jpg" alt="" className="mx-auto mb-4 h-40 w-40 rounded-2xl object-cover" />
      <p className="mb-3 text-center text-sm text-zinc-300">
        كل يوم تحصل على {formatCoins(DAILY_REWARD)} مرة واحدة تُضاف إلى الرصيد.
      </p>
      <button
        type="button"
        disabled={!canClaim}
        onClick={onDaily}
        className="mx-auto block rounded-2xl bg-amber-400 px-6 py-3 font-black text-black disabled:opacity-40"
      >
        {canClaim ? 'استلام المكافأة' : `متاح بعد ${formatMs(remainMs || 0)}`}
      </button>
      <p className="mt-3 text-center text-xs text-zinc-500">رصيدك: {formatCoins(save.coins)}</p>
    </Shell>
  );
}

export function IntelScreen({ onHome }: Common) {
  return (
    <Shell title="الاستخبارات" onHome={onHome}>
      <ul className="list-disc space-y-2 pr-5 text-sm leading-7 text-zinc-200">
        <li>الصناديق: دم / درع / خطوط نيران إضافية للجولة.</li>
        <li>النووي يدمر المرحلة وينقلك للتالية ثم ينتهي إن لم يكن مملوكاً.</li>
        <li>الصواريخ تستمر حتى الفوز أو الخسارة.</li>
        <li>خطوط النيران لا تظهر إلا بعد الشراء.</li>
        <li>العودة للمعركة ترجع لنفس المستوى المحفوظ.</li>
      </ul>
    </Shell>
  );
}

function Shell({ title, onHome, children }: { title: string; onHome: () => void; children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-[#07080d] text-white" dir="rtl">
      <div className="mx-auto max-w-5xl px-4 py-6">
        <button type="button" onClick={onHome} className="mb-4 rounded-full border border-white/15 px-3 py-1.5 text-sm">
          <Home className="ml-1 inline h-4 w-4" /> الرئيسية
        </button>
        <h1 className="mb-4 text-2xl font-black">{title}</h1>
        {children}
      </div>
    </div>
  );
}
