import { useMemo, useState } from 'react';
import { Coins, HelpCircle, Home, MessageCircle, X } from 'lucide-react';
import type { CatalogItem, SaveData, ShopCategory } from '../lib/types';
import type { CloudOffer } from '../lib/cloudLive';
import {
  ALL_ITEMS,
  FEATURES,
  HELPER_JETS,
  LINE_PACKS,
  MISSILES,
  NUKES,
  PLAYER_JETS,
  SCARY_JETS,
  CRAFT_JETS,
  VIP_JETS,
  VIP_HELPERS,
  WAR_HELPERS,
  SHIELDS,
  WEAPONS,
  getItem,
  ownedPrice,
} from '../lib/catalog';
import { formatCoins } from '../lib/game';
import JetCraft, { variantFromId } from './JetCraft';

type Props = {
  save: SaveData;
  onHome: () => void;
  onBuy: (id: string, mode: 'once' | 'owned', qty: number) => void;
  onEquipJet: (id: string) => void;
  onToggleHelper: (id: string) => void;
  offers?: Record<string, CloudOffer>;
};

const TABS: { id: ShopCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'الكل' },
  { id: 'jets', label: 'طائرات (380)' },
  { id: 'craftJets', label: 'طائرة حرفية (100)' },
  { id: 'vipJets', label: 'VIP حصري' },
  { id: 'scaryJets', label: 'طائرات مرعبة' },
  { id: 'helpers', label: 'مساعدات حربية' },
  { id: 'nukes', label: 'نووي' },
  { id: 'missiles', label: 'صواريخ' },
  { id: 'lines', label: 'خطوط النيران' },
  { id: 'weapons', label: 'أسلحة سريعة (100)' },
  { id: 'features', label: 'مميزات (38)' },
  { id: 'shields', label: 'دروع' },
];

function listFor(cat: ShopCategory | 'all'): CatalogItem[] {
  if (cat === 'all') return ALL_ITEMS;
  if (cat === 'jets') return PLAYER_JETS;
  if (cat === 'craftJets') return CRAFT_JETS;
  if (cat === 'vipJets') return [...VIP_JETS, ...VIP_HELPERS];
  if (cat === 'scaryJets') return SCARY_JETS;
  if (cat === 'helpers') return [...VIP_HELPERS, ...WAR_HELPERS, ...HELPER_JETS];
  if (cat === 'nukes') return NUKES;
  if (cat === 'missiles') return MISSILES;
  if (cat === 'lines') return LINE_PACKS;
  if (cat === 'weapons') return WEAPONS;
  if (cat === 'features') return FEATURES;
  return SHIELDS;
}

const WA = 'https://wa.me/966530010935?text=' + encodeURIComponent('مرحبا الإدارة، لا توجد فلوس كافية وأحتاج شحن الرصيد');

export default function ShopScreen({ save, onHome, onBuy, onEquipJet, onToggleHelper, offers = {} }: Props) {
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('jets');
  const [q, setQ] = useState('');
  const [qty, setQty] = useState(1);
  const [detail, setDetail] = useState<CatalogItem | null>(null);
  const [noMoney, setNoMoney] = useState(false);
  const items = useMemo(() => {
    const base = listFor(tab);
    const s = q.trim();
    if (!s) return base;
    return base.filter((it) => it.name.includes(s) || it.desc.includes(s) || it.id.includes(s));
  }, [tab, q]);
  const tryBuy = (it: CatalogItem, mode: 'once' | 'owned') => {
    if (it.category === 'vipJets' || it.id.startsWith('vip-')) return;
    const cost = mode === 'owned' ? ownedPrice(it) : it.price * qty;
    if (save.coins < cost) {
      setNoMoney(true);
      return;
    }
    onBuy(it.id, mode, mode === 'owned' ? 1 : qty);
  };

  return (
    <div className="relative min-h-dvh bg-[#07080d] text-white" dir="rtl">
      <img src="/images/shop-bg.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/80 to-[#07080d]" />
      <div className="relative z-10 mx-auto max-w-6xl px-3 py-4 sm:px-6">
        <header className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <button type="button" onClick={onHome} className="rounded-full border border-white/15 bg-black/50 px-3 py-1.5 text-sm">
            <Home className="ml-1 inline h-4 w-4" /> الرئيسية
          </button>
          <h1 className="text-xl font-black sm:text-2xl">المتجر الاحترافي</h1>
          <div className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-black/55 px-3 py-1.5 text-sm font-bold text-amber-100">
            <Coins className="h-4 w-4" /> {formatCoins(save.coins)}
          </div>
        </header>
        <p className="mb-3 text-xs text-zinc-300 sm:text-sm">
          الشراء مؤقت أو دائم (سعر الدائم ×25). الطائرات والمساعدات المؤقتة مدتها 5 جولات ثم تنتهي ويمكن شراؤها مجدداً.
          حدد الكمية بجانب الشراء المؤقت.
        </p>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="بحث..."
            className="w-40 rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm outline-none sm:w-56"
          />
          <label className="text-xs text-zinc-300">
            كمية الشراء لمرة واحدة:
            <input
              type="number"
              min={1}
              max={20}
              value={qty}
              onChange={(e) => setQty(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
              className="mr-2 w-16 rounded-lg border border-white/15 bg-black/50 px-2 py-1 text-center"
            />
          </label>
        </div>
        <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold sm:text-sm ${
                tab === t.id ? 'bg-amber-400 text-black' : 'border border-white/15 bg-black/40'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.slice(0, tab === 'all' ? 60 : items.length).map((it) => {
            const owned = !!save.owned[it.id];
            const stock = save.consumables[it.id] || 0;
            const offer = offers[it.id];
            const onceCost = (offer?.price ?? it.price) * qty;
            const permCost = offer?.permPrice ?? ownedPrice(it);
            const jetEq = save.equippedJet === it.id;
            const helpOn = save.equippedHelpers.includes(it.id);
            return (
              <article key={it.id} className="overflow-hidden rounded-2xl border border-white/10 bg-black/55 backdrop-blur">
                <div className="relative h-40 overflow-hidden bg-gradient-to-b from-slate-800/40 to-transparent sm:h-44">
                  {it.id.startsWith('vip-') || it.category === 'vipJets' ? (
                    <img src={it.img} alt="" className={`h-full w-full object-cover ${it.id === 'vip-jet-gov' ? 'vip-holo' : ''}`} />
                  ) : it.category === 'jets' || it.category === 'scaryJets' || it.category === 'craftJets' || it.category === 'helpers' ? (
                    <JetCraft
                      kind={it.category === 'helpers' ? 'helper' : it.category === 'scaryJets' ? 'enemy' : 'player'}
                      variant={variantFromId(it.id)}
                      hue={it.category === 'scaryJets' ? 20 : 0}
                      className="left-1/2 top-4 h-32 w-32 -translate-x-1/2"
                    />
                  ) : (
                    <img src={it.img} alt="" className="h-full w-full object-contain p-2" />
                  )}
                  <button
                    type="button"
                    onClick={() => setDetail(it)}
                    className="absolute left-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-white/30 bg-black/70 text-amber-200"
                    title="تفاصيل"
                  >
                    <HelpCircle className="h-4 w-4" />
                  </button>
                  {(it.category === 'vipJets' || it.id.startsWith('vip-') || save.adminGranted?.[it.id]) && (
                    <div className="absolute left-2 top-2 rounded-full bg-gradient-to-l from-amber-300 to-yellow-500 px-2 py-0.5 text-[10px] font-black text-black shadow">
                      ممنوحة من الإدارة
                    </div>
                  )}
                </div>
                <div className="space-y-2 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-black leading-6">
                      {it.name}
                      {offer?.active ? <span className="mr-2 rounded bg-red-600 px-1.5 py-0.5 text-[10px] text-white">عرض خاص</span> : null}
                    </h3>
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px]">{it.rarity}</span>
                  </div>
                  <p className="text-xs leading-5 text-zinc-300">{it.desc}</p>
                  <p className="text-[11px] text-amber-200">
                    قوة {it.power} · خطوط {it.fireLines} · سرعة {it.fireRate || '-'} · درع {it.shieldBonus}
                  </p>
                  <p className="text-xs text-zinc-200">
                    {save.adminGranted?.[it.id] ? 'ممنوحة من الإدارة' : owned ? 'مملوكة دائماً' : stock > 0 ? `استخدامات: ${stock}` : it.category === 'vipJets' || it.id.startsWith('vip-') ? 'حصري للإدارة فقط' : 'غير مشتراة'}
                  </p>
                  {it.category === 'vipJets' || it.id.startsWith('vip-help') ? (
                    <div className="rounded-xl border border-amber-300/40 bg-amber-500/10 px-3 py-2 text-center text-[11px] font-black text-amber-100">
                      خاص من قبل الإدارة · لا يمكن الشراء
                    </div>
                  ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => tryBuy(it, 'once')}
                      className="rounded-xl bg-amber-400 px-2 py-2 text-[11px] font-black text-black"
                    >
                      مؤقت 5 جولات · {formatCoins(onceCost)}
                    </button>
                    <button
                      type="button"
                      disabled={owned}
                      onClick={() => tryBuy(it, 'owned')}
                      className="rounded-xl border border-sky-300/40 px-2 py-2 text-[11px] font-black text-sky-100 disabled:opacity-40"
                    >
                      دائم · {formatCoins(permCost)}
                    </button>
                  </div>
                  )}
                  {(it.category === 'jets' || it.category === 'scaryJets' || it.category === 'craftJets' || it.category === 'vipJets') && (owned || stock > 0) && (
                    <button type="button" onClick={() => onEquipJet(it.id)} className="w-full rounded-xl border border-white/15 py-1.5 text-xs">
                      {jetEq ? 'مجهزة الآن' : 'تجهيز الطائرة'}
                    </button>
                  )}
                  {it.category === 'helpers' && (owned || stock > 0) && (
                    <button type="button" onClick={() => onToggleHelper(it.id)} className="w-full rounded-xl border border-white/15 py-1.5 text-xs">
                      {helpOn ? 'إزالة من المحيط' : 'دمج كمساعدة'}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
        {tab === 'all' && items.length > 60 && (
          <p className="mt-3 text-center text-xs text-zinc-400">اعرض قسماً محدداً لرؤية كل العناصر ({items.length})</p>
        )}
        <p className="mt-4 hidden text-[10px]">{getItem('jet-1')?.name}</p>
      </div>
      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setDetail(null)}>
          <div className="max-h-[90vh] w-full max-w-md overflow-auto rounded-3xl border border-amber-300/30 bg-[#0b1220] p-4 text-right" onClick={(e) => e.stopPropagation()} dir="rtl">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-black">{detail.name}</h2>
              <button type="button" onClick={() => setDetail(null)} className="rounded-full border border-white/20 p-1"><X className="h-4 w-4" /></button>
            </div>
            <img src={detail.img} alt="" className="mb-3 h-44 w-full rounded-2xl object-cover" />
            <p className="text-sm leading-7 text-zinc-200">{detail.desc}</p>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl bg-white/5 p-2">القسم<br /><b>{detail.category}</b></div>
              <div className="rounded-xl bg-white/5 p-2">الندرة<br /><b>{detail.rarity}</b></div>
              <div className="rounded-xl bg-white/5 p-2">القوة<br /><b>{detail.power}</b></div>
              <div className="rounded-xl bg-white/5 p-2">خطوط النار<br /><b>{detail.fireLines}</b></div>
              <div className="rounded-xl bg-white/5 p-2">السرعة<br /><b>{detail.fireRate}</b></div>
              <div className="rounded-xl bg-white/5 p-2">الدم<br /><b>+{detail.hpBonus}</b></div>
              <div className="rounded-xl bg-white/5 p-2">الدرع<br /><b>+{detail.shieldBonus}</b></div>
              <div className="rounded-xl bg-white/5 p-2">الصواريخ<br /><b>+{detail.missileBonus}</b></div>
              <div className="rounded-xl bg-white/5 p-2">سعر مؤقت<br /><b>{detail.price ? formatCoins(detail.price) : 'غير للبيع'}</b></div>
              <div className="rounded-xl bg-white/5 p-2">سعر دائم<br /><b>{detail.price ? formatCoins(ownedPrice(detail)) : 'غير للبيع'}</b></div>
            </div>
            <p className="mt-3 text-[11px] text-zinc-400">المعرف: {detail.id}</p>
            {(detail.category === 'vipJets' || detail.id.startsWith('vip-')) && (
              <a href={WA.replace('لا توجد فلوس كافية وأحتاج شحن الرصيد', `أريد طلب طائرة/مساعدة VIP: ${detail.name}`)} target="_blank" rel="noreferrer" className="mt-4 flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 py-3 font-black text-black">
                <MessageCircle className="h-5 w-5" /> تواصل واتساب لطلبها
              </a>
            )}
          </div>
        </div>
      )}
      {noMoney && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setNoMoney(false)}>
          <div className="w-full max-w-sm rounded-3xl border border-red-400/40 bg-[#140808] p-5 text-center" onClick={(e) => e.stopPropagation()} dir="rtl">
            <p className="text-xl font-black text-red-200">لا يوجد فلوس كافية</p>
            <p className="mt-2 text-sm text-zinc-300">تواصل مع الإدارة لشحن الفلوس وإكمال الشراء.</p>
            <a href={WA} target="_blank" rel="noreferrer" className="mt-4 flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 py-3 font-black text-black">
              <MessageCircle className="h-5 w-5" /> تواصل واتساب
            </a>
            <button type="button" onClick={() => setNoMoney(false)} className="mt-3 w-full rounded-xl border border-white/20 py-2 text-sm">إغلاق</button>
          </div>
        </div>
      )}
    </div>
  );
}
