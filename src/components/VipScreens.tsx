import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  Badge,
  BadgeCheck,
  Bell,
  Clock,
  Compass,
  Crown,
  Diamond,
  Eye,
  Flame,
  Gem,
  Globe,
  Headset,
  Infinity as InfinityIcon,
  KeyRound,
  Layers,
  Lock,
  Medal,
  MessageCircle,
  Music,
  Palette,
  Percent,
  PhoneCall,
  Radar,
  Rocket,
  ShieldCheck,
  Sparkle,
  Sparkles,
  Star,
  Swords,
  Target,
  Ticket,
  Timer,
  TrendingUp,
  Trophy,
  UserCheck,
  Volume2,
  Wand2,
  Home,
  Anchor,
  BatteryCharging,
  Binoculars,
  BookMarked,
  ClockAlert,
  CloudLightning,
  Cpu,
  Dices,
  Feather,
  Filter,
  Gamepad2,
  Gauge,
  Gift,
  GitFork,
  Heart,
  Layers2,
  MapPinned,
  Mountain,
  Navigation,
  Rainbow,
  Satellite,
  SatelliteDish,
  Search,
  ShieldPlus,
  Sunrise,
  Sunset,
  TimerReset,
  TreePine,
  TrendingUpDown,
  UserCheck2,
  Users,
  Waves,
  WandSparkles,
  Wifi,
  Zap,
} from 'lucide-react';
import type { SaveData } from '../lib/types';
import { getItem } from '../lib/catalog';
import { VIP_JET_IDS } from '../lib/storage';
import {
  VIP_DURATIONS,
  deleteVipCode,
  fetchVipCodes,
  generateVipCode,
  type VipCodeRecord,
  type VipDuration,
} from '../lib/cloudLive';

const WA = 'https://wa.me/966530010935?text=' + encodeURIComponent('مرحبا الإدارة، أريد تفعيل اشتراك VIP في اللعبة');

const ICONS = [
  Crown, Gem, Diamond, Sparkle, Sparkles, Flame, Medal, Trophy, Rocket, Lock,
  KeyRound, Ticket, Clock, Timer, InfinityIcon, Wand2, Swords, Radar, Eye, Compass,
  Globe, Headset, PhoneCall, UserCheck, BadgeCheck, Percent, TrendingUp, Layers, Palette, Music,
  Volume2, ShieldCheck, Star, Target, Bell, Award, Badge,
];

export const VIP_FEATURES: string[] = [
  '80 طائرة VIP حصرية بتصاميم وألوان فريدة مختلفة كلياً',
  'شارة VIP ذهبية بجانب اسمك في كل مكان',
  'لقب "عضو النخبة" الحصري لأعضاء VIP',
  'إطار ملف شخصي ذهبي متوهج',
  'أولوية تفعيل عروض المتجر الجديدة',
  'أولوية الرد من فريق الإدارة والدعم الفني',
  'إشعارات فورية بكل هدايا وعروض الإدارة',
  'تأثيرات بصرية حصرية عند الفوز بالمرحلة',
  'دخول سينمائي خاص عند بدء كل معركة',
  'لون طلقات مميز حصري لأعضاء VIP',
  'حلقة توهج ذهبية حول طائرتك في المعركة',
  'أيقونة تاج متحركة بجانب اسمك',
  'أولوية الظهور في قائمة أشهر المستخدمين',
  'دعوة خاصة لتجربة الميزات قبل إطلاقها للجميع',
  'عداد تنازلي مباشر يوضح مدة اشتراكك',
  'رسالة ترحيب خاصة عند تفعيل الكود',
  'واجهة VIP حصرية بتصميم فاخر منفصل',
  'أرشيف خاص لعرض الطائرات الحصرية',
  'تمييز اسمك بلون ذهبي في كل الشاشات',
  'أفضلية عرض طلباتك في قسم التواصل',
  'شارة "مدعوم من الإدارة" على ملفك الشخصي',
  'تحديثات حصرية تصل لأعضاء VIP أولاً',
  'دخول فوري لأي كود VIP جديد بدون انتظار',
  'تصميم خاص لبطاقة الملف الشخصي بلمسة ذهبية',
  'أفضلية حل أي مشكلة تقنية بسرعة',
  'رمز خاص يظهر بجانب اسمك دائماً',
  'عرض تفاصيل كل ميزة حصرية بشكل كامل',
  'تنبيه خاص عند اقتراب انتهاء اشتراكك',
  'واجهة عد تنازلي متحركة واضحة وجذابة',
  'تمييزك في قائمة اللاعبين لدى الإدارة',
  'إمكانية تفعيل كود VIP جديد بسهولة من نفس القسم',
  'عرض حصري لطائرتين مختلفتين لا تظهران لغيرك',
  'تصميم فاخر بالكامل لقسم VIP نفسه',
  'لمسة بصرية ذهبية وبنفسجية حصرية',
  'أيقونة متحركة نابضة خاصة بقسم VIP',
  'اهتمام خاص عند التواصل عبر واتساب',
  'أولوية عند طلب مميزات جديدة من الإدارة',
  'شعور تميز حقيقي بين كل اللاعبين',
  'واجهة عرض مرتبة لكل الخمسين ميزة دفعة واحدة',
  'تصميم بطاقات مميزات أنيق وسهل التصفح',
  'ألوان متدرجة ذهبية فاخرة في كل عناصر القسم',
  'حركات وتأثيرات دخول سلسة عند فتح القسم',
  'شعور احترافي وفاخر غير موجود بأي قسم آخر',
  'تجربة استخدام مخصصة بالكامل لأعضاء VIP',
  'تفرد كامل لا يوجد له مثيل في اللعبة',
  'رمز تاج متوهج يرافقك طوال فترة الاشتراك',
  'إحساس فخامة حقيقي من أول لحظة تفعيل',
  'مكانة خاصة بين جميع اللاعبين المسجلين',
  'تجربة كاملة لا تتكرر إلا لأعضاء VIP',
  'امتياز حصري لا يُمنح إلا عبر كود من الإدارة',
];

const INGAME_ICONS = [
  Zap, Heart, Users, Gift, Gauge, Cpu, Satellite, SatelliteDish, Wifi, Dices,
  GitFork, BookMarked, CloudLightning, BatteryCharging, MapPinned, Binoculars, Gamepad2, TrendingUpDown, UserCheck2, WandSparkles,
  ShieldPlus, TimerReset, ClockAlert, Layers2, Anchor, Feather, Sunrise, Sunset, Rainbow, Waves,
  Mountain, TreePine, Navigation, Filter, Search,
];

export const VIP_INGAME_FEATURES: string[] = [
  'مضاعفة سرعة شحن الطاقة الخاصة داخل المعركة',
  'نطاق رؤية أوسع لرصد الأعداء قبل ظهورهم',
  'مؤشر رادار خاص يحدد اتجاه أقرب عدو',
  'تنبيه ذكي قبل وصول موجة الأعداء التالية',
  'شريط صحة إضافي مخصص لأعضاء VIP فقط',
  'أيقونة نبض قلب متحركة عند اقتراب الخطر',
  'واجهة معركة حصرية بإطار ذهبي حول الشاشة',
  'مؤشر عد تنازلي عائم أثناء اللعب لوقت اشتراكك',
  'تمييز اسمك بهالة ذهبية فوق طائرتك في المعركة',
  'صوت إشعار حصري عند بدء كل جولة جديدة',
  'رسالة تحفيزية خاصة تظهر عند دخول كل مستوى',
  'تصميم خاص لعداد المرحلة الحالية داخل اللعب',
  'أيقونة تتبع أداء حصرية أثناء القتال',
  'مؤشر إشارة اتصال مستقر خاص بخوادم VIP',
  'أولوية استرجاع تقدمك عند إعادة فتح اللعبة',
  'نسخة احتياطية إضافية لحفظ تقدمك تلقائياً',
  'واجهة تحكم إضافية مخصصة داخل شاشة اللعب',
  'رمز مروحة تهوية متحركة كرمز لأداء الطائرة',
  'مؤشر قوة إشارة الرادار في زاوية الشاشة',
  'تصميم خاص لبطاقة نهاية الجولة الخاصة بك',
  'حركة دخول سينمائية إضافية عند بدء اللعبة',
  'رمز درع إضافي يظهر بجانب شريط الحماية',
  'مؤقت ذكي يذكرك بالوقت المتبقي لاشتراكك بهدوء',
  'تقسيمات إضافية أنيقة داخل واجهة الترسانة',
  'مرساة تثبيت خاصة لعناصر التحكم المفضلة لديك',
  'لمسة ريشة ذهبية كزخرفة على أيقونة الطائرة',
  'مؤثر شروق ذهبي خاص عند بداية كل معركة',
  'مؤثر غروب بنفسجي خاص عند نهاية كل معركة',
  'قوس ألوان مميز يظهر عند تحقيق فوز متتالي',
  'تأثير أمواج طاقة خاص حول نقطة الإصابة',
  'رمز جبل يرمز لثبات وقوة أداء حساب VIP',
  'رمز شجرة نخيل ذهبية كعلامة تميز دائمة',
  'مؤشر بوصلة توجيه خاص أثناء التنقل بالمراحل',
  'تصفية ذكية لعرض مشترياتك المهمة أولاً',
  'بحث سريع مخصص داخل قوائم الطائرات والمساعدات',
  'تحسين استقرار الأداء أثناء المعارك الطويلة',
  'ذاكرة تخزين مؤقت إضافية لتسريع تحميل اللعبة',
  'وضع تركيز خاص يقلل عناصر التشتيت البصري',
  'شارة إنجاز إضافية تظهر في ملفك الشخصي',
  'تنسيق ألوان ذهبي موحّد في كل نوافذ اللعبة',
  'أولوية تحميل الصور والمؤثرات داخل المعركة',
  'إشعار خاص عند اقتراب فتح مرحلة جديدة',
  'تمييز خاص لأيقونة الصندوق عند سقوطه في اللعب',
  'صوت خاص إضافي عند التقاط أي صندوق مكافأة',
  'دعم فني مباشر أثناء اللعب دون مغادرة الشاشة',
  'أفضلية استرجاع أي مشكلة تقنية أثناء المعركة',
  'تصميم خاص لرسالة الفوز داخل كل مرحلة',
  'تصميم خاص لرسالة الخسارة يشجعك على المتابعة',
  'مؤشر شبكة اتصال مستقرة أثناء المزامنة السحابية',
  'تجربة لعب أكثر سلاسة ومخصصة بالكامل لأعضاء VIP',
];

const ELITE_ICONS = [
  Zap, Rocket, ShieldCheck, Flame, Crown, Radar, Trophy, Medal, Target, Sparkles,
  BadgeCheck, TrendingUp, Gauge, Timer, Bell, Award, Percent, Layers, Wand2, KeyRound,
];

export const VIP_ELITE_FEATURES: string[] = [
  'مضاعفة قوة طلقات جميع طائرات VIP أثناء الاشتراك',
  'صواريخ إضافية تنطلق تلقائياً كل عدة ثوانٍ بلا مقابل',
  'درع واقٍ يتجدد ذاتياً تدريجياً أثناء المعركة',
  'حصانة مؤقتة من ضرر الاصطدام عند بداية كل مرحلة',
  'مضاعفة العملات المكتسبة من كل عدو يتم تدميره',
  'تسريع إعادة شحن جميع الأسلحة والمميزات الخاصة',
  'رمز صاعقة ذهبية متحركة يظهر عند كل ضربة قوية',
  'خط تتبع خفيف يوجّهك تلقائياً نحو أقرب هدف',
  'تنبيه صوتي حصري مميز عند اقتراب زعيم المرحلة',
  'تأثير انفجار ذهبي مضاعف الحجم عند إسقاط الزعيم',
  'حماية إضافية تمنع الارتطام بحواف الشاشة',
  'زيادة طفيفة في سرعة مناورة الطائرة أثناء القتال',
  'شريط قوة ذهبي إضافي حصري لأعضاء النخبة فقط',
  'إمكانية تبديل الطائرة الحصرية بين الجولات بلا أي تكلفة',
  'أولوية مطلقة وفورية في الرد من فريق الدعم الفني',
  'شارة متحركة "نخبة الحكومة" الذهبية بجانب اسمك أينما ظهر',
  'مؤشر رادار متقدم يكشف اتجاه الأعداء القادمين',
  'تأثير توهج ذهبي إضافي يحيط بكامل واجهة اللعب',
  'نقاط قوة قتالية إضافية تُحتسب في ترتيب اللاعبين',
  'امتياز نخبوي شامل يجمع كل قوة VIP في مكان واحد',
];

function formatVipRemain(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  if (days > 0) return `${days}ي ${hours}س ${minutes}د`;
  if (hours > 0) return `${hours}س ${minutes}د ${seconds}ث`;
  return `${minutes}د ${seconds}ث`;
}

function useNowTick() {
  const [, setN] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => setN((n) => n + 1), 1000);
    return () => window.clearInterval(t);
  }, []);
}

export function VipScreen({
  save,
  onHome,
  onRedeem,
}: {
  save: SaveData;
  onHome: () => void;
  onRedeem: (code: string) => Promise<{ ok: boolean; reason?: string }>;
}) {
  useNowTick();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const vip = save.vip;
  const active = !!(vip?.active && vip.expireAt > Date.now());
  const remain = active ? Math.max(0, vip!.expireAt - Date.now()) : 0;
  const total = active ? Math.max(1, vip!.expireAt - vip!.startedAt) : 1;
  const pct = active ? Math.max(2, Math.min(100, Math.round((remain / total) * 100))) : 0;

  const submit = async () => {
    if (!code.trim() || busy) return;
    setBusy(true);
    setMsg(null);
    const res = await onRedeem(code.trim());
    setBusy(false);
    if (res.ok) {
      setMsg({ ok: true, text: 'تم تفعيل اشتراك VIP بنجاح! استمتع بجميع المميزات.' });
      setCode('');
    } else {
      const reason =
        res.reason === 'used'
          ? 'هذا الكود مستخدم من قبل. اطلب كوداً جديداً من الإدارة.'
          : res.reason === 'not_found'
            ? 'الكود غير صحيح. تأكد من كتابته بالضبط.'
            : res.reason === 'empty'
              ? 'أدخل الكود أولاً.'
              : 'تعذر التحقق من الكود، حاول مرة أخرى.';
      setMsg({ ok: false, text: reason });
    }
  };

  return (
    <div className="min-h-dvh overflow-hidden bg-[#050308] text-white" dir="rtl">
      <div className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(circle_at_20%_0%,rgba(250,204,21,0.16),transparent_55%),radial-gradient(circle_at_85%_10%,rgba(168,85,247,0.16),transparent_50%),radial-gradient(circle_at_50%_100%,rgba(250,204,21,0.08),transparent_60%)]" />
      <div className="relative z-10 mx-auto max-w-5xl px-4 py-6">
        <button type="button" onClick={onHome} className="mb-4 rounded-full border border-white/15 bg-black/40 px-3 py-1.5 text-sm">
          <Home className="ml-1 inline h-4 w-4" /> الرئيسية
        </button>

        <div className="relative overflow-hidden rounded-3xl border border-amber-300/30 bg-gradient-to-b from-amber-500/10 via-fuchsia-500/5 to-black/60 p-6 text-center">
          <motion.div
            className="mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 via-yellow-500 to-amber-600 shadow-[0_0_40px_rgba(250,204,21,0.55)]"
            animate={{ scale: [1, 1.1, 1], boxShadow: ['0 0 30px rgba(250,204,21,.4)', '0 0 55px rgba(250,204,21,.75)', '0 0 30px rgba(250,204,21,.4)'] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Crown className="h-10 w-10 text-black" />
          </motion.div>
          <h1 className="bg-gradient-to-l from-amber-200 via-yellow-300 to-amber-500 bg-clip-text text-3xl font-black text-transparent sm:text-4xl">
            اشتراك VIP الحصري
          </h1>
          <p className="mx-auto mt-2 max-w-lg text-sm text-zinc-300">
            120 ميزة حصرية (50 عامة + 50 داخل اللعب + 20 نخبوية) لا توجد بأي قسم آخر في اللعبة، و80 طائرة VIP بمجسمات وألوان ومميزات مختلفة كلياً لا تُمنح إلا لأعضاء VIP.
          </p>

          {active ? (
            <div className="mx-auto mt-5 max-w-sm rounded-2xl border border-emerald-400/40 bg-emerald-950/30 p-4">
              <p className="flex items-center justify-center gap-2 text-sm font-black text-emerald-300">
                <BadgeCheck className="h-5 w-5" /> اشتراكك مفعّل الآن — جميع الميزات تعمل
              </p>
              <p className="mt-3 font-mono text-3xl font-black tracking-widest text-amber-200">{formatVipRemain(remain)}</p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-black/50">
                <div className="h-full rounded-full bg-gradient-to-l from-amber-300 to-yellow-500 transition-all" style={{ width: `${pct}%` }} />
              </div>
              <p className="mt-2 text-[11px] text-zinc-400">مدة الاشتراك: {vip!.label} · الكود: {vip!.code}</p>
              <p className="mt-1 text-[11px] text-amber-200/80">عند انتهاء الوقت تُسحب جميع المميزات تلقائياً وتعود للواجهة الرئيسية.</p>
            </div>
          ) : (
            <div className="mx-auto mt-5 max-w-sm space-y-3">
              <div className="rounded-2xl border border-white/10 bg-black/40 p-4">
                <p className="mb-2 flex items-center justify-center gap-2 text-sm font-bold text-zinc-200">
                  <KeyRound className="h-4 w-4 text-amber-300" /> أدخل كود VIP هنا
                </p>
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="VIP-XXXX-XXXX"
                  className="w-full rounded-xl border border-amber-300/30 bg-black/60 px-3 py-3 text-center font-mono text-lg tracking-widest text-amber-100 outline-none focus:border-amber-300"
                />
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void submit()}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-amber-300 to-yellow-500 py-2.5 font-black text-black disabled:opacity-50"
                >
                  <Lock className="h-4 w-4" /> {busy ? 'جاري التحقق...' : 'تفعيل الكود'}
                </button>
                {msg && (
                  <p className={`mt-2 text-xs font-bold ${msg.ok ? 'text-emerald-300' : 'text-red-300'}`}>{msg.text}</p>
                )}
              </div>
              <a
                href={WA}
                target="_blank"
                rel="noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 py-3 font-black text-black"
              >
                <MessageCircle className="h-5 w-5" /> تواصل مع الإدارة عبر واتساب لتفعيل VIP
              </a>
            </div>
          )}
        </div>

        <h2 className="mb-3 mt-8 flex items-center gap-2 text-xl font-black text-amber-200">
          <Gem className="h-5 w-5" /> {VIP_JET_IDS.length} طائرة VIP حصرية مختلفة كلياً
        </h2>
        <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {VIP_JET_IDS.map((id) => {
            const it = getItem(id);
            const accent = it?.color || '#facc15';
            return (
              <div
                key={id}
                className="relative overflow-hidden rounded-3xl border p-4 text-center transition"
                style={{
                  borderColor: active ? `${accent}90` : 'rgba(255,255,255,0.1)',
                  background: active
                    ? `linear-gradient(180deg, ${accent}22, rgba(0,0,0,0.55))`
                    : 'rgba(0,0,0,0.4)',
                }}
              >
                <span
                  className="absolute right-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-black text-black"
                  style={{ background: `linear-gradient(90deg, ${accent}, #ffffff99)` }}
                >
                  VIP
                </span>
                <div
                  className={`relative mx-auto h-28 w-28 overflow-hidden rounded-2xl ${active ? '' : 'opacity-45 grayscale'}`}
                  style={active ? { filter: `drop-shadow(0 0 16px ${accent}88)` } : undefined}
                >
                  {it?.img && <img src={it.img} alt="" className={`h-full w-full object-contain ${id === 'vip-jet-gov' ? 'vip-holo' : ''}`} />}
                </div>
                <p className="mt-2 font-black">{it?.name || id}</p>
                <p className="mt-1 line-clamp-2 text-[10px] leading-4 text-zinc-400">{it?.desc}</p>
                {it && (
                  <div className="mt-2 flex flex-wrap justify-center gap-1">
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-bold text-zinc-200">قوة {it.power}</span>
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-bold text-zinc-200">دروع {it.shieldBonus}</span>
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-bold text-zinc-200">صحة {it.hpBonus}</span>
                  </div>
                )}
                <p className="mt-2 flex items-center justify-center gap-1 text-[11px] font-bold">
                  {active ? (
                    <span className="text-emerald-300"><BadgeCheck className="inline h-3.5 w-3.5" /> مفعّلة الآن</span>
                  ) : (
                    <span className="text-zinc-400"><Lock className="inline h-3.5 w-3.5" /> حصرية لأعضاء VIP فقط</span>
                  )}
                </p>
              </div>
            );
          })}
        </div>

        <h2 className="mb-3 flex items-center gap-2 text-xl font-black text-amber-200">
          <Sparkles className="h-5 w-5" /> 50 ميزة حصرية عامة
        </h2>
        <div className="mb-8 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {VIP_FEATURES.map((f, i) => {
            const Icon = ICONS[i % ICONS.length];
            return (
              <div
                key={i}
                className={`flex items-start gap-2 rounded-2xl border p-3 text-right transition ${
                  active ? 'border-amber-300/30 bg-amber-400/5' : 'border-white/10 bg-white/[0.03]'
                }`}
              >
                <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${active ? 'bg-amber-400 text-black' : 'bg-white/10 text-amber-200'}`}>
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <p className="text-[11px] font-bold leading-5 text-zinc-200">{f}</p>
              </div>
            );
          })}
        </div>

        <h2 className="mb-3 flex items-center gap-2 text-xl font-black text-amber-200">
          <Gauge className="h-5 w-5" /> 50 ميزة إضافية داخل اللعب
        </h2>
        <div className="grid grid-cols-2 gap-2 pb-10 sm:grid-cols-3 lg:grid-cols-4">
          {VIP_INGAME_FEATURES.map((f, i) => {
            const Icon = INGAME_ICONS[i % INGAME_ICONS.length];
            return (
              <div
                key={i}
                className={`flex items-start gap-2 rounded-2xl border p-3 text-right transition ${
                  active ? 'border-fuchsia-300/30 bg-fuchsia-400/5' : 'border-white/10 bg-white/[0.03]'
                }`}
              >
                <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${active ? 'bg-fuchsia-400 text-black' : 'bg-white/10 text-fuchsia-200'}`}>
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <p className="text-[11px] font-bold leading-5 text-zinc-200">{f}</p>
              </div>
            );
          })}
        </div>

        <h2 className="mb-3 flex items-center gap-2 text-xl font-black text-amber-200">
          <Crown className="h-5 w-5" /> 20 ميزة نخبوية جديدة وقوية
        </h2>
        <div className="grid grid-cols-2 gap-2 pb-10 sm:grid-cols-3 lg:grid-cols-4">
          {VIP_ELITE_FEATURES.map((f, i) => {
            const Icon = ELITE_ICONS[i % ELITE_ICONS.length];
            return (
              <div
                key={i}
                className={`flex items-start gap-2 rounded-2xl border p-3 text-right transition ${
                  active ? 'border-red-300/30 bg-red-500/5' : 'border-white/10 bg-white/[0.03]'
                }`}
              >
                <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${active ? 'bg-red-400 text-black' : 'bg-white/10 text-red-200'}`}>
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <p className="text-[11px] font-bold leading-5 text-zinc-200">{f}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function AdminVipPanel() {
  const [duration, setDuration] = useState<VipDuration>('day1');
  const [codes, setCodes] = useState<VipCodeRecord[]>([]);
  const [lastCode, setLastCode] = useState<VipCodeRecord | null>(null);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  useNowTick();

  const refresh = async () => setCodes(await fetchVipCodes());

  useEffect(() => {
    void refresh();
    const t = window.setInterval(() => void refresh(), 4000);
    return () => window.clearInterval(t);
  }, []);

  const durationLabel = useMemo(() => VIP_DURATIONS.find((d) => d.value === duration)?.label || '', [duration]);

  return (
    <div className="mt-4 rounded-2xl border border-amber-400/30 bg-black/30 p-4">
      <h3 className="mb-1 flex items-center gap-2 font-black text-amber-200">
        <Crown className="h-4 w-4" /> توليد كود VIP
      </h3>
      <p className="mb-3 text-xs text-zinc-400">اختر المدة ثم أنشئ كوداً وأرسله يدوياً للمستخدم (واتساب مثلاً). كل كود يُستخدم مرة واحدة فقط.</p>
      <label className="block text-xs text-zinc-400">مدة الاشتراك</label>
      <select value={duration} onChange={(e) => setDuration(e.target.value as VipDuration)} className="mt-1 w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm">
        {VIP_DURATIONS.map((d) => (
          <option key={d.value} value={d.value}>{d.label}</option>
        ))}
      </select>
      <button
        type="button"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          const rec = await generateVipCode(duration);
          setBusy(false);
          setLastCode(rec);
          setCopied(false);
          void refresh();
        }}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-amber-300 to-yellow-500 py-2.5 font-black text-black disabled:opacity-50"
      >
        <KeyRound className="h-4 w-4" /> {busy ? 'جاري الإنشاء...' : `إنشاء كود (${durationLabel})`}
      </button>

      {lastCode && (
        <div className="mt-3 rounded-xl border border-emerald-400/40 bg-emerald-950/30 p-3 text-center">
          <p className="text-[11px] text-emerald-300">الكود الجديد — أرسله للمستخدم</p>
          <p className="mt-1 select-all font-mono text-xl font-black tracking-widest text-amber-200">{lastCode.code}</p>
          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(lastCode.code);
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1500);
              } catch {
                setCopied(false);
              }
            }}
            className="mt-2 rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-black text-black"
          >
            {copied ? 'تم النسخ' : 'نسخ الكود'}
          </button>
        </div>
      )}

      <div className="mt-4">
        <p className="mb-2 text-xs font-black text-amber-100">سجل الأكواد ({codes.length})</p>
        <div className="max-h-64 space-y-2 overflow-auto">
          {codes.length === 0 && <p className="text-xs text-zinc-400">لا توجد أكواد بعد.</p>}
          {codes.map((c) => {
            const activeNow = c.used && c.expireAt && c.expireAt > Date.now();
            return (
              <div key={c.code} className="rounded-xl bg-black/40 p-2 text-right text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-black text-amber-200">{c.code}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-black ${
                      !c.used ? 'bg-sky-400 text-black' : activeNow ? 'bg-emerald-400 text-black' : 'bg-zinc-600 text-white'
                    }`}
                  >
                    {!c.used ? 'غير مستخدم' : activeNow ? 'نشط الآن' : 'منتهي'}
                  </span>
                </div>
                <p className="mt-1 text-zinc-300">المدة: {c.label}</p>
                {c.used && c.usedBy && <p className="text-zinc-400">استُخدم من: {c.usedBy}</p>}
                {activeNow && c.expireAt && <p className="text-emerald-300">متبقٍ: {formatVipRemain(Math.max(0, c.expireAt - Date.now()))}</p>}
                {!c.used && (
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteVipCode(c.code);
                      void refresh();
                    }}
                    className="mt-2 rounded-lg bg-red-600 px-2 py-1 font-black"
                  >
                    حذف
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
