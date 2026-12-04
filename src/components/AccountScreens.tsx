import type { ReactNode } from 'react';
import { useEffect, useMemo, useState } from 'react';
import { Copy, Home, Shield, User } from 'lucide-react';
import type { SaveData } from '../lib/types';
import { ALL_ITEMS, getItem } from '../lib/catalog';
import { formatCoins } from '../lib/game';
import { fetchUser, fetchUsers, grantToUser, type CloudUser, type GrantDuration } from '../lib/cloudLive';

export function ProfileScreen({
  save,
  onHome,
  onRename,
}: {
  save: SaveData;
  onHome: () => void;
  onRename: (name: string) => void;
}) {
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState(save.playerName);
  const timed = Object.values(save.timedItems || {});
  const jets = Object.keys(save.owned).map((id) => getItem(id)).filter((it) => it && (it.category === 'jets' || it.category === 'scaryJets' || it.category === 'craftJets' || it.category === 'vipJets'));
  const helpers = Object.keys({ ...save.owned, ...save.consumables }).map((id) => getItem(id)).filter((it) => it?.category === 'helpers');
  const features = Object.keys({ ...save.owned, ...save.consumables, ...save.adminGranted }).map((id) => getItem(id)).filter((it) => it && ['nukes', 'missiles', 'features', 'shields', 'weapons'].includes(it.category));
  const combat = Math.round((getItem(save.equippedJet)?.power || 10) * 12 + save.equippedHelpers.reduce((a, id) => a + (getItem(id)?.power || 0) * 6, 0) + save.stage * 8 + save.wins * 3 + Object.keys(save.owned).length * 4);
  return (
    <div className="min-h-dvh bg-[#07080d] text-white" dir="rtl">
      <div className="mx-auto max-w-xl px-4 py-6">
        <button type="button" onClick={onHome} className="mb-4 rounded-full border border-white/15 px-3 py-1.5 text-sm">
          <Home className="ml-1 inline h-4 w-4" /> الرئيسية
        </button>
        <div className="rounded-3xl border border-amber-300/30 bg-gradient-to-b from-amber-500/10 to-black/40 p-6 text-center">
          <User className="mx-auto mb-3 h-10 w-10 text-amber-300" />
          <h1 className="text-2xl font-black">الملف الشخصي</h1>
          {save.activeTitle ? (
            <p className="mt-2 inline-block rounded-full bg-gradient-to-l from-amber-300 to-yellow-500 px-3 py-1 text-xs font-black text-black">
              {save.activeTitle}
            </p>
          ) : null}
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={() => onRename(name.trim() || save.playerName)}
            className="mt-4 w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-center text-lg font-black"
          />
          <p className="mt-3 text-xs text-zinc-400">اسم اللعب</p>
          <p className="mt-4 font-mono text-xl font-black tracking-widest text-sky-200">{save.playerId}</p>
          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(save.playerId);
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1500);
              } catch {
                setCopied(false);
              }
            }}
            className="mt-3 inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-sm font-black text-black"
          >
            <Copy className="h-4 w-4" /> {copied ? 'تم النسخ' : 'نسخ الآيدي'}
          </button>
          <div className="mt-5 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
            <div className="rounded-xl bg-white/5 p-2">الرصيد<br /><b>{formatCoins(save.coins)}</b></div>
            <div className="rounded-xl bg-white/5 p-2">المستوى<br /><b>{save.stage}</b></div>
            <div className="rounded-xl bg-white/5 p-2">الفوز / الخسارة<br /><b>{save.wins} / {save.losses}</b></div>
            <div className="rounded-xl bg-amber-400/15 p-2 text-amber-100">قوة القتال<br /><b>{combat.toLocaleString('ar-EG')}</b></div>
          </div>
          {(save.titles?.length || save.medals?.length) ? (
            <div className="mt-4 rounded-2xl border border-amber-300/20 bg-black/30 p-3 text-right">
              <p className="mb-2 text-sm font-black text-amber-100">الألقاب والأوسمة</p>
              <div className="flex flex-wrap gap-1">
                {(save.titles || []).map((t) => (
                  <span key={t} className="rounded-full bg-amber-400/20 px-2 py-1 text-[11px] font-bold text-amber-100">{t}</span>
                ))}
                {(save.medals || []).map((m) => (
                  <span key={m} className="rounded-full bg-sky-400/20 px-2 py-1 text-[11px] font-bold text-sky-100">🏅 {m}</span>
                ))}
              </div>
            </div>
          ) : null}
          <div className="mt-4 rounded-2xl border border-white/10 bg-black/30 p-3 text-right">
            <p className="mb-2 text-sm font-black text-sky-100">الطائرات المملوكة ({jets.length})</p>
            <div className="flex flex-wrap gap-2">
              {jets.slice(0, 18).map((j) => (
                <span key={j!.id} className="rounded-lg bg-white/5 px-2 py-1 text-[11px]">{j!.name}</span>
              ))}
              {jets.length === 0 && <span className="text-xs text-zinc-400">لا توجد طائرات بعد</span>}
            </div>
          </div>
          <div className="mt-3 rounded-2xl border border-white/10 bg-black/30 p-3 text-right">
            <p className="mb-2 text-sm font-black text-emerald-100">المساعدات ({helpers.length})</p>
            <div className="flex flex-wrap gap-2">
              {helpers.slice(0, 18).map((h) => (
                <span key={h!.id} className="rounded-lg bg-white/5 px-2 py-1 text-[11px]">{h!.name}</span>
              ))}
              {helpers.length === 0 && <span className="text-xs text-zinc-400">لا توجد مساعدات بعد</span>}
            </div>
          </div>
          <div className="mt-3 rounded-2xl border border-white/10 bg-black/30 p-3 text-right">
            <p className="mb-2 text-sm font-black text-fuchsia-100">المميزات ({features.length})</p>
            <div className="flex flex-wrap gap-2">
              {features.slice(0, 18).map((f) => (
                <span key={f!.id} className="rounded-lg bg-white/5 px-2 py-1 text-[11px]">{f!.name}</span>
              ))}
              {features.length === 0 && <span className="text-xs text-zinc-400">لا توجد مميزات بعد</span>}
            </div>
          </div>
          {timed.length > 0 && (
            <div className="mt-4 rounded-2xl border border-amber-300/20 bg-black/30 p-3 text-right">
              <p className="mb-2 text-sm font-black text-amber-100">المميزات الممنوحة ووقت انتهائها</p>
              {timed.map((t) => (
                <p key={t.itemId} className="text-xs text-zinc-200">
                  {t.label} · {typeof t.roundsLeft === 'number' ? `${t.roundsLeft} جولة متبقية` : t.expireAt ? `حتى ${new Date(t.expireAt).toLocaleString('ar-EG')}` : 'محدد'}
                </p>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function AdminGate({
  onHome,
  onOpen,
}: {
  onHome: () => void;
  onOpen: () => void;
}) {
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  return (
    <div className="min-h-dvh bg-[#07080d] text-white" dir="rtl">
      <div className="mx-auto max-w-md px-4 py-6">
        <button type="button" onClick={onHome} className="mb-4 rounded-full border border-white/15 px-3 py-1.5 text-sm">
          الرئيسية
        </button>
        <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
          <Shield className="mb-2 h-7 w-7 text-amber-300" />
          <h1 className="text-xl font-black">قسم الإدارة</h1>
          <p className="mt-2 text-sm text-zinc-300">أدخل رمز الإدارة للدخول. هذا القسم محمي.</p>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="رمز الإدارة"
            className="mt-4 w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2"
          />
          {err && <p className="mt-2 text-xs text-red-300">{err}</p>}
          <button
            type="button"
            onClick={() => {
              if (code.trim() === '1234') onOpen();
              else setErr('الرمز غير صحيح');
            }}
            className="mt-4 w-full rounded-xl bg-amber-400 py-2 font-black text-black"
          >
            دخول
          </button>
        </div>
      </div>
    </div>
  );
}

export function AdminPanel({ onHome, extra }: { onHome: () => void; extra?: React.ReactNode }) {
  const [users, setUsers] = useState<CloudUser[]>([]);
  const [id, setId] = useState('');
  const [found, setFound] = useState<CloudUser | null | undefined>(undefined);
  const [coins, setCoins] = useState('1000000');
  const [itemId, setItemId] = useState('jet-1');
  const [duration, setDuration] = useState<GrantDuration>('perm');
  const [title, setTitle] = useState('');
  const [medal, setMedal] = useState('وسام النسر');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const items = useMemo(() => ALL_ITEMS.slice(0, 1200), []);

  const refresh = async () => {
    const list = await fetchUsers();
    setUsers(list);
  };

  useEffect(() => {
    void refresh();
    const t = window.setInterval(() => void refresh(), 3000);
    return () => window.clearInterval(t);
  }, []);

  const lookup = async (raw = id) => {
    setBusy(true);
    setMsg('');
    const u = await fetchUser(raw);
    setFound(u);
    setId(u?.id || raw);
    setBusy(false);
    setMsg(u ? `تم عرض ملف: ${u.name}` : 'الآيدي غير مسجل بعد، يمكن حفظ المنحة حتى يدخل');
  };

  const send = async (kind: 'coins' | 'item' | 'honor') => {
    setBusy(true);
    setMsg('');
    const target = id.trim();
    if (!target) {
      setBusy(false);
      setMsg('أدخل الآيدي أولاً');
      return;
    }
    const ok =
      kind === 'coins'
        ? await grantToUser(target, { coins: Math.max(0, Number(coins) || 0) })
        : kind === 'honor'
          ? await grantToUser(target, { title: title.trim() || undefined, medal: medal.trim() || undefined })
          : await grantToUser(target, { itemId, duration });
    setBusy(false);
    setMsg(ok ? 'تم إرسال المنحة وستظهر فوراً في حساب صاحب الآيدي' : 'فشل الإرسال، أعد المحاولة');
    void lookup(target);
    void refresh();
  };

  return (
    <div className="min-h-dvh bg-[#07080d] text-white" dir="rtl">
      <div className="mx-auto max-w-4xl px-4 py-6">
        <button type="button" onClick={onHome} className="mb-4 rounded-full border border-white/15 px-3 py-1.5 text-sm">
          الرئيسية
        </button>
        <h1 className="mb-1 text-2xl font-black">لوحة الإدارة</h1>
        <p className="mb-4 text-sm text-zinc-400">عرض اللاعبين حول العالم ومنح العملات أو عناصر المتجر عبر الآيدي.</p>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <label className="text-xs text-zinc-400">آيدي المستخدم</label>
            <div className="mt-1 flex gap-2">
              <input value={id} onChange={(e) => setId(e.target.value)} className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 font-mono" placeholder="SW-XXXXXX" />
              <button type="button" disabled={busy} onClick={() => void lookup()} className="rounded-xl bg-sky-500 px-3 py-2 text-xs font-black text-black">بحث</button>
            </div>
            {found && (
              <div className="mt-3 rounded-2xl border border-emerald-400/30 bg-emerald-950/40 p-3 text-right">
                <p className="text-xs text-emerald-200">الملف الشخصي للمستخدم</p>
                {found.activeTitle ? <p className="mt-1 inline-block rounded-full bg-amber-400 px-2 py-0.5 text-[11px] font-black text-black">{found.activeTitle}</p> : null}
                <p className="mt-1 text-lg font-black">{found.name}</p>
                <p className="font-mono text-sm text-amber-200">{found.id}</p>
                <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-xl bg-black/30 p-2">الرصيد<br /><b>{formatCoins(found.coins)}</b></div>
                  <div className="rounded-xl bg-black/30 p-2">المستوى<br /><b>{found.stage}</b></div>
                  <div className="rounded-xl bg-black/30 p-2">الفوز / الخسارة<br /><b>{found.wins} / {found.losses}</b></div>
                  <div className="rounded-xl bg-amber-400/20 p-2">قوة القتال<br /><b>{(found.combatPower || 0).toLocaleString('ar-EG')}</b></div>
                </div>
                {(found.titles?.length || found.medals?.length) ? (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {(found.titles || []).map((t) => <span key={t} className="rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px]">{t}</span>)}
                    {(found.medals || []).map((m) => <span key={m} className="rounded-full bg-sky-400/20 px-2 py-0.5 text-[10px]">🏅 {m}</span>)}
                  </div>
                ) : null}
                {!!found.jets?.length && <p className="mt-2 text-[11px] text-zinc-200">طائرات: {found.jets.slice(0, 12).join(' · ')}</p>}
                {!!found.helpers?.length && <p className="mt-1 text-[11px] text-zinc-200">مساعدات: {found.helpers.slice(0, 12).join(' · ')}</p>}
                {!!found.features?.length && <p className="mt-1 text-[11px] text-zinc-200">مميزات: {found.features.slice(0, 12).join(' · ')}</p>}
                <p className="mt-2 text-[11px] text-zinc-400">آخر ظهور: {found.lastSeen ? new Date(found.lastSeen).toLocaleString('ar-EG') : 'غير معروف'}</p>
              </div>
            )}
            <label className="mt-3 block text-xs text-zinc-400">منح كونز</label>
            <input value={coins} onChange={(e) => setCoins(e.target.value)} className="mt-1 w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2" />
            <button disabled={busy} type="button" onClick={() => void send('coins')} className="mt-3 w-full rounded-xl bg-amber-400 py-2 font-black text-black disabled:opacity-50">
              منح الكونز
            </button>
            <label className="mt-4 block text-xs text-zinc-400">منح طائرة / ميزة من المتجر</label>
            <select value={itemId} onChange={(e) => setItemId(e.target.value)} className="mt-1 w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm">
              <optgroup label="VIP طائرات ومساعدات">
                {items.filter((it) => it.id.startsWith('vip-')).map((it) => (
                  <option key={it.id} value={it.id}>{it.name} · {it.id}</option>
                ))}
              </optgroup>
              <optgroup label="كل المتجر">
                {items.filter((it) => !it.id.startsWith('vip-')).map((it) => (
                  <option key={it.id} value={it.id}>{it.name} · {it.id}</option>
                ))}
              </optgroup>
            </select>
            <label className="mt-2 block text-xs text-zinc-400">مدة الاستخدام</label>
            <select value={duration} onChange={(e) => setDuration(e.target.value as GrantDuration)} className="mt-1 w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm">
              <option value="perm">دائم / ملك</option>
              <option value="round1">جولة واحدة</option>
              <option value="round5">5 جولات</option>
              <option value="hour1">ساعة واحدة</option>
              <option value="day1">يوم واحد</option>
              <option value="day2">يومان</option>
            </select>
            <button disabled={busy} type="button" onClick={() => void send('item')} className="mt-3 w-full rounded-xl border border-sky-300/40 py-2 font-black text-sky-100 disabled:opacity-50">
              منح العنصر
            </button>
            <label className="mt-4 block text-xs text-zinc-400">منح لقب تكتبه</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm" placeholder="مثال: نسر الحكومة" />
            <label className="mt-3 block text-xs text-zinc-400">منح وسام</label>
            <input value={medal} onChange={(e) => setMedal(e.target.value)} className="mt-1 w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm" placeholder="وسام النسر" />
            <button disabled={busy} type="button" onClick={() => void send('honor')} className="mt-3 w-full rounded-xl bg-sky-500 py-2 font-black text-black disabled:opacity-50">
              منح اللقب والوسام
            </button>
            {msg && <p className="mt-3 text-sm text-emerald-300">{msg}</p>}
            {itemId && <p className="mt-2 text-[11px] text-zinc-500">{getItem(itemId)?.desc}</p>}
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="font-black">المستخدمون حول العالم</h2>
              <button type="button" onClick={() => void refresh()} className="text-xs text-amber-200">
                تحديث
              </button>
            </div>
            <div className="max-h-[60vh] space-y-2 overflow-auto">
              {users.length === 0 && <p className="text-sm text-zinc-400">لا يوجد مستخدمون بعد.</p>}
              {users.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => {
                    setId(u.id);
                    void lookup(u.id);
                  }}
                  className="block w-full rounded-xl border border-white/10 bg-black/40 p-2 text-right"
                >
                  <p className="font-bold">{u.name}</p>
                  <p className="font-mono text-xs text-sky-200">{u.id}</p>
                  <p className="text-[11px] text-zinc-400">
                    {formatCoins(u.coins)} · مرحلة {u.stage} · فوز {u.wins}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
        {extra}
      </div>
    </div>
  );
}
