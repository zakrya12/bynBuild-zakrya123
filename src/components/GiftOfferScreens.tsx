import { useEffect, useMemo, useState } from 'react';
import { Gift, Home, MessageCircle, Shield, Sparkles } from 'lucide-react';
import type { CatalogItem, SaveData } from '../lib/types';
import { ALL_ITEMS, getItem, ownedPrice } from '../lib/catalog';
import { formatCoins, formatMs } from '../lib/game';
import { clearOffer, consumeOffer, fetchOffers, fetchUser, saveOffer, type CloudOffer } from '../lib/cloudLive';
import JetCraft, { variantFromId } from './JetCraft';

const WA = 'https://wa.me/966530010935?text=' + encodeURIComponent('مرحبا الإدارة، أريد طلب طائرة أو مساعدة VIP');

export function GiftsScreen({
  save,
  onHome,
  onActivate,
}: {
  save: SaveData;
  onHome: () => void;
  onActivate: (itemId: string) => void;
}) {
  const [, tick] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => tick((n) => n + 1), 1000);
    return () => window.clearInterval(t);
  }, []);
  const giftCount = Object.values(save.adminGifts || {}).filter((g) => !g.activated).length;
  const [hello, setHello] = useState<string | null>(null);
  return (
    <div className="min-h-dvh bg-[#07080d] text-white" dir="rtl">
      <div className="mx-auto max-w-4xl px-4 py-6">
        <button type="button" onClick={onHome} className="mb-4 rounded-full border border-white/15 px-3 py-1.5 text-sm">
          <Home className="ml-1 inline h-4 w-4" /> الرئيسية
        </button>
        <h1 className="mb-2 flex items-center gap-2 text-2xl font-black">
          <Gift className="h-6 w-6 text-amber-300" /> هدايا الإدارة
        </h1>
        <p className="mb-4 text-sm text-zinc-300">كل ما تمنحه الإدارة يظهر هنا. فعّل الهدية ليبدأ العد التنازلي، وبعد التفعيل لا يمكن إيقافها حتى تنتهي.</p>
        {giftCount === 0 ? (
          <p className="text-zinc-400">لا توجد هدايا حالياً.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {Object.entries(save.adminGifts || {}).filter(([, g]) => !g.activated).map(([key, g]) => {
              const it = getItem(g.itemId);
              const left = g.activated
                ? typeof g.roundsLeft === 'number'
                  ? `${g.roundsLeft} جولة`
                  : g.expireAt
                    ? formatMs(Math.max(0, g.expireAt - Date.now()))
                    : 'مفعلة'
                : 'بانتظار التفعيل';
              return (
                <div key={key} className="overflow-hidden rounded-3xl border border-amber-300/30 bg-gradient-to-b from-amber-500/10 to-black/50">
                  {it && (
                    <div className="relative h-36 bg-slate-950">
                      {it.id.startsWith('vip-') || it.category === 'vipJets' ? (
                        <img src={it.img} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <JetCraft kind={it.category === 'helpers' ? 'helper' : 'player'} variant={variantFromId(it.id)} className="left-1/2 top-2 h-28 w-28 -translate-x-1/2" />
                      )}
                    </div>
                  )}
                  <div className="p-3">
                    <div className="flex items-start gap-3">
                      <button type="button" onClick={() => setHello(g.label)} className="rounded-full bg-amber-400 p-2 text-black" title="شعار الإدارة">
                        <Shield className="h-4 w-4" />
                      </button>
                      <div className="min-w-0 flex-1">
                        <p className="font-black">{g.label}</p>
                        <p className="text-xs text-amber-200">🎁 هدية إدارة · {left}</p>
                        {it && <p className="mt-1 text-[11px] text-zinc-400">{it.desc}</p>}
                        {!g.activated ? (
                          <button type="button" onClick={() => onActivate(key)} className="mt-2 rounded-xl bg-amber-400 px-3 py-1.5 text-xs font-black text-black">
                            تفعيل الهدية
                          </button>
                        ) : (
                          <p className="mt-2 text-xs text-emerald-300">مفعّلة · العد التنازلي يعمل ولا يمكن إيقافه</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      {hello && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setHello(null)}>
          <div className="w-full max-w-sm rounded-3xl border border-amber-300/40 bg-[#120f05] p-5 text-center" onClick={(e) => e.stopPropagation()}>
            <p className="text-xl font-black text-amber-100">مرحباً بك</p>
            <p className="mt-2 text-sm text-zinc-200">هذه هدية من الإدارة: {hello}</p>
            <button type="button" onClick={() => setHello(null)} className="mt-4 rounded-xl bg-amber-400 px-4 py-2 font-black text-black">حسناً</button>
          </div>
        </div>
      )}
    </div>
  );
}

export function OffersScreen({
  save,
  onHome,
  onBuy,
  onMarkBought,
}: {
  save: SaveData;
  onHome: () => void;
  onBuy: (id: string, mode: 'once' | 'owned', qty: number) => void;
  onMarkBought?: (id: string) => void;
}) {
  const [offers, setOffers] = useState<Record<string, CloudOffer>>({});
  const [limitMsg, setLimitMsg] = useState(false);
  useEffect(() => {
    const load = () => void fetchOffers().then(setOffers);
    load();
    const t = window.setInterval(load, 1200);
    return () => window.clearInterval(t);
  }, []);
  const list = Object.values(offers).filter((o) => o.active && (typeof o.stock !== 'number' || o.stock > 0));
  const tryOfferBuy = async (o: CloudOffer, mode: 'once' | 'owned') => {
    if (save.offerBought?.[o.itemId]) {
      setLimitMsg(true);
      return;
    }
    if (mode === 'once' && save.coins < o.price) return;
    if (mode === 'owned' && (save.owned[o.itemId] || save.coins < o.permPrice)) return;
    if (typeof o.stock === 'number' && o.stock <= 0) return;
    onBuy(o.itemId, mode, 1);
    onMarkBought?.(o.itemId);
    await consumeOffer(o.itemId, 1);
    setOffers(await fetchOffers());
  };
  return (
    <div className="min-h-dvh bg-[#07080d] text-white" dir="rtl">
      <div className="mx-auto max-w-5xl px-4 py-6">
        <button type="button" onClick={onHome} className="mb-4 rounded-full border border-white/15 px-3 py-1.5 text-sm">
          <Home className="ml-1 inline h-4 w-4" /> الرئيسية
        </button>
        <h1 className="mb-2 flex items-center gap-2 text-2xl font-black">
          <Sparkles className="h-6 w-6 text-red-300" /> عروض المتجر
        </h1>
        <p className="mb-4 text-sm text-zinc-300">يعرض فقط ما تضعه الإدارة في العروض، ومتاح للجميع بنفس السعر.</p>
        {list.length === 0 ? (
          <p className="text-zinc-400">لا توجد عروض حالياً.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((o) => {
              const it = getItem(o.itemId);
              return (
                <article key={o.itemId} className="overflow-hidden rounded-2xl border border-red-500/50 bg-black/50">
                  <div className="bg-red-600 px-3 py-1 text-center text-xs font-black">عرض خاص</div>
                  {it && (
                    <div className="relative h-40 overflow-hidden bg-slate-900">
                      {it.id.startsWith('vip-') || it.category === 'vipJets' ? (
                        <img src={it.img} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <JetCraft kind={it.category === 'helpers' ? 'helper' : 'player'} variant={variantFromId(it.id)} className="left-1/2 top-2 h-32 w-32 -translate-x-1/2" />
                      )}
                    </div>
                  )}
                  <div className="p-3">
                    <p className="font-black">{o.name}</p>
                    <p className="mt-1 text-xs text-zinc-400 line-through">مؤقت قديم {formatCoins(o.oldPrice)}</p>
                    <p className="text-sm font-black text-amber-200">مؤقت الآن {formatCoins(o.price)}</p>
                    <p className="mt-1 text-xs text-zinc-400 line-through">ملك قديم {formatCoins(o.oldPermPrice)}</p>
                    <p className="text-sm font-black text-sky-200">ملك الآن {formatCoins(o.permPrice)}</p>
                    <p className="mt-1 text-xs font-black text-red-200">المتبقي: {typeof o.stock === 'number' ? o.stock : 'غير محدد'}</p>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={save.coins < o.price || (typeof o.stock === 'number' && o.stock <= 0)}
                        onClick={() => void tryOfferBuy(o, 'once')}
                        className="rounded-xl bg-amber-400 py-2 text-xs font-black text-black disabled:opacity-40"
                      >
                        شراء مؤقت
                      </button>
                      <button
                        type="button"
                        disabled={!!save.owned[o.itemId] || save.coins < o.permPrice || (typeof o.stock === 'number' && o.stock <= 0)}
                        onClick={() => void tryOfferBuy(o, 'owned')}
                        className="rounded-xl border border-sky-300/40 py-2 text-xs font-black text-sky-100 disabled:opacity-40"
                      >
                        شراء ملك
                      </button>
                    </div>
                    {save.offerBought?.[o.itemId] && (
                      <p className="mt-2 text-center text-[11px] font-bold text-red-200">تم شراؤك من هذا العرض مسبقاً</p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
      {limitMsg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setLimitMsg(false)}>
          <div className="w-full max-w-sm rounded-3xl border border-amber-300/40 bg-[#140808] p-5 text-center" onClick={(e) => e.stopPropagation()} dir="rtl">
            <p className="text-lg font-black text-amber-100">محدد لك منتج واحد من هذا العرض</p>
            <p className="mt-2 text-sm text-zinc-300">تواصل مع الإدارة إذا أردت شراء كمية إضافية.</p>
            <a href={WA} target="_blank" rel="noreferrer" className="mt-4 flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 py-3 font-black text-black">
              <MessageCircle className="h-5 w-5" /> تواصل الإدارة
            </a>
            <button type="button" onClick={() => setLimitMsg(false)} className="mt-3 w-full rounded-xl border border-white/20 py-2 text-sm">إغلاق</button>
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminOffersPanel() {
  const [q, setQ] = useState('');
  const [offers, setOffers] = useState<Record<string, CloudOffer>>({});
  const [sel, setSel] = useState<CatalogItem | null>(null);
  const [price, setPrice] = useState('');
  const [perm, setPerm] = useState('');
  const [name, setName] = useState('');
  const [stock, setStock] = useState('10');
  const [msg, setMsg] = useState('');
  const items = useMemo(() => ALL_ITEMS.filter((it) => it.price > 0 && (it.name.includes(q) || it.id.includes(q))).slice(0, 80), [q]);
  useEffect(() => {
    const load = () => void fetchOffers().then(setOffers);
    load();
    const t = window.setInterval(load, 1200);
    return () => window.clearInterval(t);
  }, []);
  return (
    <div className="mt-4 rounded-2xl border border-red-400/30 bg-black/30 p-3">
      <h3 className="mb-2 font-black text-red-200">قسم العروض</h3>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="بحث منتج" className="mb-2 w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm" />
      <div className="mb-3 max-h-40 overflow-auto space-y-1">
        {items.map((it) => (
          <button key={it.id} type="button" onClick={() => { setSel(it); setName(it.name); setPrice(String(it.price)); setPerm(String(ownedPrice(it))); }} className="block w-full rounded-lg bg-white/5 px-2 py-1 text-right text-xs">
            {it.name} · {formatCoins(it.price)}
          </button>
        ))}
      </div>
      {sel && (
        <div className="space-y-2 text-sm">
          <p className="font-black">{sel.name}</p>
          <label className="block text-xs text-zinc-400">اسم العرض</label>
          <input value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2" />
          <label className="block text-xs text-zinc-400">سعر مؤقت / وقتي</label>
          <input value={price} onChange={(e) => setPrice(e.target.value)} className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2" placeholder="سعر مؤقت" />
          <label className="block text-xs text-zinc-400">سعر دائم / ملك</label>
          <input value={perm} onChange={(e) => setPerm(e.target.value)} className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2" placeholder="سعر ملك دائم" />
          <label className="block text-xs text-zinc-400">كمية العرض قبل النشر</label>
          <input value={stock} onChange={(e) => setStock(e.target.value)} className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2" placeholder="مثال: 20" />
          <button
            type="button"
            onClick={async () => {
              const offer: CloudOffer = {
                itemId: sel.id,
                name: name || sel.name,
                price: Number(price) || sel.price,
                permPrice: Number(perm) || ownedPrice(sel),
                oldPrice: sel.price,
                oldPermPrice: ownedPrice(sel),
                active: true,
                stock: Math.max(1, Number(stock) || 1),
              };
              const ok = await saveOffer(offer);
              const fresh = await fetchOffers();
              setOffers(fresh);
              setMsg(ok ? 'تم حفظ العرض ويعرض الآن للجميع في قسم عروض المتجر' : 'تعذر الحفظ، أعد المحاولة');
            }}
            className="w-full rounded-xl bg-red-500 py-2 font-black text-black"
          >
            حفظ العرض
          </button>
          {msg && <p className="text-xs text-emerald-300">{msg}</p>}
        </div>
      )}
      <div className="mt-4">
        <p className="mb-2 text-xs font-black text-red-100">العروض المنشورة</p>
        <div className="max-h-52 space-y-2 overflow-auto">
          {Object.values(offers).map((o) => (
            <div key={o.itemId} className="rounded-xl bg-black/40 p-2 text-right text-xs">
              <p className="font-black">{o.name}</p>
              <p className="text-zinc-300">مؤقت {formatCoins(o.price)} · ملك {formatCoins(o.permPrice)} · الكمية {typeof o.stock === 'number' ? o.stock : '—'}</p>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const it = getItem(o.itemId);
                    if (it) setSel(it);
                    setName(o.name);
                    setPrice(String(o.price));
                    setPerm(String(o.permPrice));
                    setStock(String(typeof o.stock === 'number' ? o.stock : 1));
                    setMsg('تم تحميل العرض للتعديل');
                  }}
                  className="rounded-lg bg-sky-500 px-2 py-1 font-black text-black"
                >
                  تعديل
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await clearOffer(o.itemId);
                    setOffers(await fetchOffers());
                    setMsg(ok ? 'تم حذف العرض' : 'تعذر الحذف');
                  }}
                  className="rounded-lg bg-red-600 px-2 py-1 font-black"
                >
                  حذف
                </button>
              </div>
            </div>
          ))}
          {Object.keys(offers).length === 0 && <p className="text-zinc-400">لا توجد عروض منشورة.</p>}
        </div>
      </div>
    </div>
  );
}

export { WA };
