import { useEffect, useState } from 'react';
import { HelpCircle, Home, Star, Upload, User, X } from 'lucide-react';
import { deleteFamous, fetchFamous, fetchUser, publishFamous, type CloudUser, type FamousUser } from '../lib/cloudLive';
import { formatCoins } from '../lib/game';

function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const size = 180;
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('canvas'));
        return;
      }
      const min = Math.min(img.width, img.height);
      const sx = (img.width - min) / 2;
      const sy = (img.height - min) / 2;
      ctx.drawImage(img, sx, sy, min, min, 0, 0, size, size);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.5));
    };
    img.onerror = () => reject(new Error('img'));
    img.src = url;
  });
}

export function FamousScreen({ onHome }: { onHome: () => void }) {
  const [list, setList] = useState<FamousUser[]>([]);
  const [profile, setProfile] = useState<CloudUser | null>(null);
  useEffect(() => {
    const load = () => void fetchFamous().then(setList);
    load();
    const t = window.setInterval(load, 1200);
    return () => window.clearInterval(t);
  }, []);

  return (
    <div className="min-h-dvh bg-[#07080d] text-white" dir="rtl">
      <div className="mx-auto max-w-5xl px-4 py-6">
        <button type="button" onClick={onHome} className="mb-4 rounded-full border border-white/15 px-3 py-1.5 text-sm">
          <Home className="ml-1 inline h-4 w-4" /> الرئيسية
        </button>
        <h1 className="mb-2 flex items-center gap-2 text-2xl font-black">
          <Star className="h-6 w-6 text-amber-300" /> أشهر مستخدمي اللعبة
        </h1>
        <p className="mb-4 text-sm text-zinc-300">اضغط علامة الاستفهام لعرض الملف الشخصي الكامل.</p>
        {list.length === 0 ? (
          <p className="text-zinc-400">لا يوجد منشورات بعد.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {list.map((u) => (
              <div key={u.id} className="overflow-hidden rounded-3xl border border-amber-300/20 bg-black/40">
                <img src={u.image} alt="" className="h-40 w-full object-cover sm:h-48" />
                <div className="flex items-center justify-between p-2">
                  <p className="truncate text-sm font-black">{u.name}</p>
                  <button
                    type="button"
                    onClick={async () => {
                      const p = await fetchUser(u.playerId);
                      setProfile(p);
                    }}
                    className="rounded-full bg-amber-400 p-1 text-black"
                  >
                    <HelpCircle className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {profile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" onClick={() => setProfile(null)}>
          <div className="max-h-[90vh] w-full max-w-md overflow-auto rounded-3xl border border-amber-300/30 bg-[#0b1220] p-4 text-right" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-black">الملف الشخصي</h2>
              <button type="button" onClick={() => setProfile(null)} className="rounded-full border border-white/20 p-1"><X className="h-4 w-4" /></button>
            </div>
            {profile.activeTitle ? <p className="mb-2 inline-block rounded-full bg-amber-400 px-2 py-0.5 text-[11px] font-black text-black">{profile.activeTitle}</p> : null}
            <p className="text-xl font-black">{profile.name}</p>
            <p className="font-mono text-sky-200">{profile.id}</p>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl bg-white/5 p-2">الرصيد<br /><b>{formatCoins(profile.coins)}</b></div>
              <div className="rounded-xl bg-white/5 p-2">المستوى<br /><b>{profile.stage}</b></div>
              <div className="rounded-xl bg-white/5 p-2">فوز / خسارة<br /><b>{profile.wins} / {profile.losses}</b></div>
              <div className="rounded-xl bg-amber-400/15 p-2 text-amber-100">قوة القتال<br /><b>{(profile.combatPower || 0).toLocaleString('ar-EG')}</b></div>
            </div>
            {!!profile.titles?.length && <p className="mt-3 text-xs">ألقاب: {profile.titles.join(' · ')}</p>}
            {!!profile.medals?.length && <p className="mt-1 text-xs">أوسمة: {profile.medals.join(' · ')}</p>}
            {!!profile.jets?.length && <p className="mt-1 text-xs">طائرات: {profile.jets.slice(0, 20).join(' · ')}</p>}
            {!!profile.helpers?.length && <p className="mt-1 text-xs">مساعدات: {profile.helpers.slice(0, 20).join(' · ')}</p>}
            {!!profile.features?.length && <p className="mt-1 text-xs">مميزات: {profile.features.slice(0, 20).join(' · ')}</p>}
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminFamousPanel() {
  const [name, setName] = useState('');
  const [playerId, setPlayerId] = useState('');
  const [image, setImage] = useState('');
  const [msg, setMsg] = useState('');
  const [list, setList] = useState<FamousUser[]>([]);
  useEffect(() => {
    const load = () => void fetchFamous().then(setList);
    load();
    const t = window.setInterval(load, 1200);
    return () => window.clearInterval(t);
  }, []);

  return (
    <div className="mt-4 rounded-2xl border border-amber-300/20 bg-white/5 p-4">
      <h2 className="mb-2 font-black">نشر أشهر المستخدمين</h2>
      <div className="space-y-2 text-sm">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="اسم الشخصية" className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2" />
        <input value={playerId} onChange={(e) => setPlayerId(e.target.value)} placeholder="آيدي الشخصية SW-XXXX" className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 font-mono" />
        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-amber-300/40 py-3 text-amber-100">
          <Upload className="h-4 w-4" /> رفع صورة من الهاتف
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              try {
                setImage(await compressImage(f));
                setMsg('تم تجهيز الصورة');
              } catch {
                setMsg('تعذر قراءة الصورة');
              }
            }}
          />
        </label>
        {image && <img src={image} alt="" className="mx-auto h-24 w-24 rounded-2xl object-cover" />}
        <button
          type="button"
          onClick={async () => {
            if (!name.trim() || !playerId.trim() || !image) {
              setMsg('أدخل الاسم والآيدي والصورة');
              return;
            }
            const ok = await publishFamous({ name, playerId, image });
            setMsg(ok ? 'تم النشر ويظهر الآن في أشهر المستخدمين' : 'فشل النشر');
            const fresh = await fetchFamous();
            setList(fresh);
          }}
          className="w-full rounded-xl bg-amber-400 py-2 font-black text-black"
        >
          نشر
        </button>
        {msg && <p className="text-xs text-emerald-300">{msg}</p>}
        <p className="text-[11px] text-zinc-400">المنشورات ثابتة لكل المستخدمين ولا تُحذف إلا من هنا: {list.length}</p>
        <div className="max-h-52 space-y-2 overflow-auto">
          {list.map((u) => (
            <div key={u.id} className="flex items-center gap-2 rounded-xl bg-black/40 p-2">
              <img src={u.image} alt="" className="h-10 w-10 rounded-lg object-cover" />
              <div className="min-w-0 flex-1 text-right">
                <p className="truncate text-xs font-black">{u.name}</p>
                <p className="truncate font-mono text-[10px] text-zinc-400">{u.playerId}</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  const ok = await deleteFamous(u.id);
                  setMsg(ok ? 'تم حذف المنشور' : 'تعذر الحذف');
                  setList(await fetchFamous());
                }}
                className="rounded-lg bg-red-600 px-2 py-1 text-[11px] font-black"
              >
                حذف
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
