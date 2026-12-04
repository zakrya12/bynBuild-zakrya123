import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import {
  Bell,
  BookOpen,
  CalendarCheck,
  Coins,
  Crosshair,
  Crown,
  Info,
  Layers,
  MessageCircle,
  User,
  Package,
  Plane,
  Play,
  Settings,
  ShoppingBag,
  Sparkles,
  Target,
  Trophy,
  Users,
} from 'lucide-react';
import { DAILY_REWARD } from '../lib/storage';
import { formatCoins, formatMs } from '../lib/game';
import { TOTAL_STAGES } from '../lib/catalog';
import type { SaveData, Screen } from '../lib/types';

type Props = {
  save: SaveData;
  canClaim: boolean;
  remainMs: number;
  onStart: () => void;
  onDaily: () => void;
  onGo: (s: Screen) => void;
  giftAlert?: boolean;
  offerAlert?: boolean;
};

export default function HomeScreen({ save, canClaim, remainMs, onStart, onDaily, onGo, giftAlert, offerAlert }: Props) {
  const vipActive = !!(save.vip?.active && save.vip.expireAt > Date.now());
  return (
    <div className="relative min-h-dvh overflow-hidden bg-[#07080d] text-white" dir="rtl">
      <motion.button
        type="button"
        onClick={() => onGo('vip')}
        className="fixed left-3 top-1/2 z-40 -translate-y-1/2"
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <motion.span
          className="relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 via-yellow-500 to-amber-600 shadow-[0_0_30px_rgba(250,204,21,0.55)] sm:h-16 sm:w-16"
          animate={{ boxShadow: ['0 0 18px rgba(250,204,21,.45)', '0 0 34px rgba(250,204,21,.85)', '0 0 18px rgba(250,204,21,.45)'] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        >
          <motion.span
            className="absolute inset-0 rounded-full border-2 border-amber-200/70"
            animate={{ scale: [1, 1.35, 1], opacity: [0.7, 0, 0.7] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          />
          <Crown className="h-7 w-7 text-black sm:h-8 sm:w-8" />
          {vipActive && (
            <span className="absolute -bottom-1 -left-1 h-3.5 w-3.5 rounded-full border-2 border-black bg-emerald-400" />
          )}
        </motion.span>
        <span className="mt-1 block text-center text-[10px] font-black text-amber-200">VIP</span>
      </motion.button>
      <img
        src="/images/hero.jpg"
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-45"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-[#07080d]/75 to-[#07080d]" />

      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-5xl flex-col px-4 py-6 sm:px-8 sm:py-10">
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 rounded-full border border-amber-400/30 bg-black/50 px-3 py-1.5 backdrop-blur">
            <Coins className="h-5 w-5 text-amber-300" />
            <span className="text-sm font-bold text-amber-100 sm:text-base">
              {formatCoins(save.coins)}
            </span>
          </div>
          <div className="rounded-full border border-white/10 bg-black/40 px-3 py-1.5 text-xs text-zinc-200 sm:text-sm">
            أعلى مرحلة: {save.maxStage}
          </div>
        </header>

        <main className="flex flex-1 flex-col items-center justify-center py-8 text-center">
          <motion.img
            src="/images/nuke-icon.jpg"
            alt=""
            className="mb-5 h-24 w-24 rounded-2xl object-cover shadow-[0_0_40px_rgba(255,90,0,0.45)] ring-2 ring-amber-400/40 sm:h-32 sm:w-32"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
          />
          <motion.h1
            className="text-4xl font-black tracking-tight text-white drop-shadow sm:text-6xl"
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
          >
            سماء الحرب
          </motion.h1>
          <p className="mt-3 max-w-xl text-sm leading-7 text-zinc-200 sm:text-base">
            لعبة حرب وطيران احترافية. أطلق النار، الأعداء يطلقون، وصناديق تسقط. المتجر، الطائرات،
            المساعدات، النووي والصواريخ بعد الشراء فقط. المطوّر: الحكومة وميرو
          </p>

          <div className="mt-8 grid w-full max-w-xl gap-3 sm:grid-cols-2">
            <motion.button
              type="button"
              onClick={onStart}
              whileTap={{ scale: 0.97 }}
              className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-l from-orange-600 to-amber-500 px-5 py-4 text-lg font-black text-black shadow-[0_10px_30px_rgba(255,120,0,0.35)]"
            >
              <Play className="h-5 w-5 fill-black" />
              ابدأ المعركة
            </motion.button>

            <motion.button
              type="button"
              onClick={onDaily}
              whileTap={{ scale: 0.97 }}
              disabled={!canClaim}
              className={`flex items-center justify-center gap-2 rounded-2xl border px-5 py-4 text-lg font-black backdrop-blur ${
                canClaim
                  ? 'border-amber-300/50 bg-black/55 text-amber-100'
                  : 'cursor-not-allowed border-white/10 bg-black/40 text-zinc-400'
              }`}
            >
              <img
                src="/images/daily-reward.jpg"
                alt=""
                className="h-7 w-7 rounded-md object-cover ring-1 ring-amber-300/40"
              />
              {canClaim ? 'التسجيل اليومي' : `انتظر ${formatMs(remainMs)}`}
            </motion.button>
          </div>

          <motion.button
            type="button"
            onClick={() => onGo('shop')}
            whileTap={{ scale: 0.97 }}
            className="mt-3 flex w-full max-w-xl items-center justify-center gap-2 rounded-2xl border border-sky-300/40 bg-sky-950/50 px-5 py-4 text-lg font-black text-sky-100 backdrop-blur"
          >
            <ShoppingBag className="h-5 w-5" />
            المتجر الاحترافي
          </motion.button>

          <div className="mt-6 grid w-full max-w-4xl grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              { id: 'inventory' as Screen, t: 'مشترياتي', i: Package },
              { id: 'settings' as Screen, t: 'الإعدادات', i: Settings },
              { id: 'stages' as Screen, t: 'المراحل', i: Layers },
              { id: 'hangar' as Screen, t: 'حظيرة الطائرات', i: Plane },
              { id: 'helpers' as Screen, t: 'المساعدات', i: Users },
              { id: 'arsenal' as Screen, t: 'الترسانة', i: Crosshair },
              { id: 'missions' as Screen, t: 'المهام', i: Target },
              { id: 'stats' as Screen, t: 'الإحصائيات', i: Trophy },
              { id: 'daily' as Screen, t: 'المكافأة اليومية', i: CalendarCheck },
              { id: 'intel' as Screen, t: 'الاستخبارات', i: BookOpen },
              { id: 'about' as Screen, t: 'عن اللعبة', i: Info },
              { id: 'contact' as Screen, t: 'تواصل الإدارة', i: MessageCircle },
              { id: 'profile' as Screen, t: 'الملف الشخصي', i: User },
              { id: 'gifts' as Screen, t: 'هدايا الإدارة', i: Sparkles, alert: giftAlert },
              { id: 'offers' as Screen, t: 'عروض المتجر', i: Sparkles, alert: offerAlert },
              { id: 'famous' as Screen, t: 'أشهر المستخدمين', i: Trophy },
            ].map((s) => (
              <button
                key={s.id + s.t}
                type="button"
                onClick={() => onGo(s.id)}
                className="rounded-xl border border-white/10 bg-black/45 px-2 py-3 text-xs font-bold backdrop-blur sm:text-sm"
              >
                <span className="relative mx-auto mb-1 block h-5 w-5">
                  <s.i className="h-4 w-4 text-amber-300" />
                  {'alert' in s && s.alert ? <Bell className="absolute -left-2 -top-2 h-3.5 w-3.5 text-red-400" /> : null}
                </span>
                {s.t}
              </button>
            ))}
          </div>

          <div className="mt-8 grid w-full max-w-3xl gap-3 sm:grid-cols-3">
            <InfoCard icon={<Coins className="h-5 w-5 text-amber-300" />} title="رصيد البداية" desc={`${formatCoins(5_000_000)} لكل لاعب جديد`} />
            <InfoCard icon={<CalendarCheck className="h-5 w-5 text-emerald-300" />} title="التسجيل اليومي" desc={`${formatCoins(DAILY_REWARD)} كل يوم تُضاف للرصيد`} />
            <InfoCard icon={<Layers className="h-5 w-5 text-orange-300" />} title="المراحل" desc={`${TOTAL_STAGES} مستوى أقوى وأرعب`} />
          </div>
        </main>

        <footer className="flex items-center justify-center gap-2 pb-2 text-xs text-zinc-400">
          المطوّر: الحكومة وميرو · المرحلة المحفوظة: {save.stage}
        </footer>
      </div>
    </div>
  );
}

function InfoCard({
  icon,
  title,
  desc,
}: {
  icon: ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/45 p-4 text-right backdrop-blur">
      <div className="mb-2 flex items-center justify-start gap-2">
        {icon}
        <h3 className="font-bold">{title}</h3>
      </div>
      <p className="text-sm leading-6 text-zinc-300">{desc}</p>
    </div>
  );
}
