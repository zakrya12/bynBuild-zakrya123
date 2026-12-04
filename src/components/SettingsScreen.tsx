import { Home, Music, Volume2, Zap } from 'lucide-react';
import type { SaveData, SettingsData } from '../lib/types';

type Props = {
  save: SaveData;
  onHome: () => void;
  onChange: (s: SettingsData) => void;
};

const FEATURES: { key: keyof SettingsData; label: string; kind: 'bool' | 'vol' | 'lang' }[] = [
  { key: 'sfx', label: 'أصوات المؤثرات', kind: 'bool' },
  { key: 'music', label: 'الموسيقى الخلفية', kind: 'bool' },
  { key: 'volume', label: 'مستوى الصوت', kind: 'vol' },
  { key: 'language', label: 'اللغة', kind: 'lang' },
  { key: 'shake', label: 'اهتزاز الشاشة', kind: 'bool' },
  { key: 'particles', label: 'جزيئات التدمير', kind: 'bool' },
  { key: 'damageNumbers', label: 'أرقام الضرر', kind: 'bool' },
  { key: 'autoFire', label: 'إطلاق تلقائي', kind: 'bool' },
  { key: 'lowPerf', label: 'وضع الأداء المنخفض', kind: 'bool' },
  { key: 'showFps', label: 'عرض الإطارات', kind: 'bool' },
  { key: 'leftHanded', label: 'واجهة لليد اليسرى', kind: 'bool' },
  { key: 'bigButtons', label: 'أزرار كبيرة', kind: 'bool' },
  { key: 'nightMode', label: 'الوضع الليلي', kind: 'bool' },
  { key: 'hitFlash', label: 'وميض الإصابة', kind: 'bool' },
];

const VOLUME_ROWS: { key: 'shotVol' | 'bgVol' | 'homeVol'; label: string; icon: typeof Zap; fallback: number }[] = [
  { key: 'shotVol', label: 'صوت الطلق', icon: Zap, fallback: 0.7 },
  { key: 'bgVol', label: 'موسيقى المعركة الخلفية', icon: Music, fallback: 0.28 },
  { key: 'homeVol', label: 'موسيقى الواجهة الرئيسية', icon: Volume2, fallback: 0.55 },
];

export default function SettingsScreen({ save, onHome, onChange }: Props) {
  const s = save.settings;

  const bumpVol = (key: 'shotVol' | 'bgVol' | 'homeVol', fallback: number, dir: number) => {
    const cur = s[key] ?? fallback;
    const next = Math.max(0, Math.min(1, Number((cur + dir).toFixed(2))));
    onChange({
      ...s,
      [key]: next,
      volume: key === 'shotVol' ? next : s.volume,
    });
  };

  return (
    <div className="min-h-dvh bg-[#07080d] text-white" dir="rtl">
      <div className="mx-auto max-w-xl px-4 py-6">
        <button type="button" onClick={onHome} className="mb-4 rounded-full border border-white/15 px-3 py-1.5 text-sm">
          <Home className="ml-1 inline h-4 w-4" /> الرئيسية
        </button>
        <h1 className="mb-2 text-2xl font-black">الإعدادات</h1>
        <p className="mb-4 text-sm text-zinc-400">10+ مميزات للتحكم بالصوت واللغة والمظهر.</p>

        <div className="mb-5 space-y-3">
          <h2 className="text-sm font-black text-amber-200">مستويات الصوت</h2>
          {VOLUME_ROWS.map((row) => {
            const Icon = row.icon;
            const val = s[row.key] ?? row.fallback;
            return (
              <div key={row.key} className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <span className="flex items-center gap-2 text-sm font-bold">
                  <Icon className="h-4 w-4 text-sky-300" />
                  {row.label}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => bumpVol(row.key, row.fallback, -0.1)}
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-700 text-sm font-black"
                  >
                    -
                  </button>
                  <span className="min-w-9 text-center text-sm font-black text-amber-200">{Math.round(val * 100)}</span>
                  <button
                    type="button"
                    onClick={() => bumpVol(row.key, row.fallback, 0.1)}
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-700 text-sm font-black"
                  >
                    +
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="space-y-3">
          {FEATURES.map((f) => (
            <div key={f.key} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
              <span className="text-sm font-bold">{f.label}</span>
              {f.kind === 'bool' && (
                <button
                  type="button"
                  onClick={() => {
                    const key = f.key;
                    if (key === 'language' || key === 'volume') return;
                    onChange({ ...s, [key]: !s[key] });
                  }}
                  className={`rounded-full px-3 py-1 text-xs font-black ${s[f.key as 'sfx'] ? 'bg-emerald-400 text-black' : 'bg-zinc-700'}`}
                >
                  {s[f.key as 'sfx'] ? 'تشغيل' : 'إيقاف'}
                </button>
              )}
              {f.kind === 'vol' && (
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={s.volume}
                  onChange={(e) => onChange({ ...s, volume: Number(e.target.value) })}
                />
              )}
              {f.kind === 'lang' && (
                <button
                  type="button"
                  onClick={() => onChange({ ...s, language: s.language === 'ar' ? 'en' : 'ar' })}
                  className="rounded-full bg-amber-400 px-3 py-1 text-xs font-black text-black"
                >
                  {s.language === 'ar' ? 'العربية' : 'English'}
                </button>
              )}
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={onHome}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-amber-400 py-3 text-base font-black text-black"
        >
          <Home className="h-5 w-5" /> الخروج إلى الواجهة الرئيسية
        </button>
      </div>
    </div>
  );
}
