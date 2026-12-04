import { useEffect, useMemo, useState } from 'react';
import type { SyntheticEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bomb,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Flag,
  Heart,
  Move,
  Package,
  Play,
  Rocket,
  Shield,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import JetCraft from './JetCraft';

type Step = {
  kicker: string;
  title: string;
  desc: string;
  icon: typeof Rocket;
  accent: string;
  glow: string;
};

const STEPS: Step[] = [
  {
    kicker: 'أهلاً بك',
    title: 'مرحباً بك في سماء الحرب',
    desc: 'استعد لأقوى تجربة قتال جوي. سنشرح لك طريقة اللعب خطوة بخطوة في أقل من دقيقة قبل دخولك المعركة.',
    icon: Sparkles,
    accent: '#fbbf24',
    glow: 'rgba(251,191,36,0.35)',
  },
  {
    kicker: 'الخطوة 1',
    title: 'تحكّم بطائرتك بسهولة',
    desc: 'اسحب إصبعك على الشاشة لتحريك طائرتك في أي اتجاه، أو استخدم أسهم لوحة المفاتيح إن كنت تلعب من الكمبيوتر.',
    icon: Move,
    accent: '#38bdf8',
    glow: 'rgba(56,189,248,0.35)',
  },
  {
    kicker: 'الخطوة 2',
    title: 'القتال يعمل تلقائياً',
    desc: 'طائرتك تطلق النار تلقائياً على أي عدو يظهر أمامها. مهمتك فقط أن تتحرك بذكاء وتتفادى طلقات الأعداء.',
    icon: Crosshair,
    accent: '#fb7185',
    glow: 'rgba(251,113,133,0.35)',
  },
  {
    kicker: 'الخطوة 3',
    title: 'التقط الصناديق المتساقطة',
    desc: 'صناديق الدروع والصحة والصواريخ تتساقط أثناء المعركة. مرّ فوقها لتحصل على حماية إضافية أو قوة نيران أعلى.',
    icon: Package,
    accent: '#34d399',
    glow: 'rgba(52,211,153,0.35)',
  },
  {
    kicker: 'الخطوة 4',
    title: 'طوّر طائرتك من المتجر',
    desc: 'استخدم العملات لشراء طائرات ومساعدين ومميزات جديدة، وجهّز عتادك من شاشة التجهيز قبل كل معركة.',
    icon: ShoppingBag,
    accent: '#a78bfa',
    glow: 'rgba(167,139,250,0.35)',
  },
  {
    kicker: 'الخطوة 5',
    title: 'دمّر كل شيء بالقنبلة النووية',
    desc: 'عندما تشتد المعركة استخدم القنبلة النووية لإبادة كل الأعداء دفعة واحدة والانتقال فوراً للمرحلة التالية.',
    icon: Bomb,
    accent: '#fb923c',
    glow: 'rgba(251,146,60,0.4)',
  },
  {
    kicker: 'جاهز للانطلاق',
    title: 'أنت جاهز الآن!',
    desc: 'أصبح كل شيء واضحاً أمامك. ادخل الآن سماء الحرب وابدأ أولى معاركك لتصبح أسطورة الجو.',
    icon: Flag,
    accent: '#fbbf24',
    glow: 'rgba(251,191,36,0.45)',
  },
];

const AUTO_MS = 6200;

function useParticles(count: number) {
  return useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        size: 2 + Math.random() * 4,
        delay: Math.random() * 6,
        duration: 5 + Math.random() * 6,
      })),
    [count],
  );
}

function StepVisual({ index, accent }: { index: number; accent: string }) {
  if (index === 0) {
    return (
      <div className="relative mx-auto flex h-28 w-28 items-center justify-center">
        <motion.span
          className="absolute inset-0 rounded-full"
          style={{ background: `radial-gradient(circle, ${accent}55, transparent 70%)` }}
          animate={{ scale: [1, 1.35, 1], opacity: [0.6, 0.15, 0.6] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        />
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="absolute h-1.5 w-1.5 rounded-full"
            style={{ background: accent }}
            animate={{
              x: [0, Math.cos((i * 2 * Math.PI) / 3) * 46, 0],
              y: [0, Math.sin((i * 2 * Math.PI) / 3) * 46, 0],
              opacity: [0.9, 0.2, 0.9],
            }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: i * 0.3 }}
          />
        ))}
        <motion.img
          src="/images/nuke-icon.jpg"
          alt=""
          className="relative h-20 w-20 rounded-2xl object-cover shadow-2xl ring-2 ring-white/30"
          animate={{ rotate: [0, 4, -4, 0] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>
    );
  }

  if (index === 1) {
    return (
      <div className="relative mx-auto h-16 w-60 overflow-hidden rounded-full border border-white/15 bg-black/40">
        <motion.div
          className="absolute top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full shadow-lg"
          style={{ background: `linear-gradient(135deg, ${accent}, #ffffff33)` }}
          animate={{ left: ['4%', '64%', '4%'] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Move className="h-5 w-5 text-black" />
        </motion.div>
      </div>
    );
  }

  if (index === 2) {
    return (
      <div className="relative mx-auto h-36 w-44">
        {[0, 1].map((i) => (
          <motion.div
            key={i}
            className="absolute h-9 w-9"
            style={{ left: i === 0 ? '14%' : '62%' }}
            initial={{ top: '0%', opacity: 1 }}
            animate={{ top: ['0%', '58%'], opacity: [1, 1, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'linear', delay: i * 0.9 }}
          >
            <JetCraft kind="enemy" variant={i} className="h-9 w-9" />
          </motion.div>
        ))}
        <div className="absolute bottom-0 left-1/2 h-12 w-12 -translate-x-1/2">
          <JetCraft kind="player" variant={0} className="h-12 w-12" />
        </div>
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="absolute bottom-12 left-1/2 h-4 w-1.5 -translate-x-1/2 rounded-full"
            style={{ background: accent }}
            initial={{ opacity: 0 }}
            animate={{ y: [0, -80], opacity: [0, 1, 0] }}
            transition={{ duration: 1, repeat: Infinity, ease: 'easeOut', delay: i * 0.33 }}
          />
        ))}
      </div>
    );
  }

  if (index === 3) {
    const crates: { Icon: typeof Heart; color: string }[] = [
      { Icon: Heart, color: '#fb7185' },
      { Icon: Shield, color: '#38bdf8' },
      { Icon: Rocket, color: '#22d3ee' },
    ];
    return (
      <div className="relative mx-auto flex h-32 w-56 items-start justify-center gap-6">
        {crates.map((c, i) => (
          <motion.div
            key={i}
            className="flex h-11 w-11 items-center justify-center rounded-2xl border-2 shadow-lg"
            style={{ borderColor: c.color, background: `${c.color}33` }}
            initial={{ y: -20 }}
            animate={{ y: [-10, 70, -10] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut', delay: i * 0.35 }}
          >
            <c.Icon className="h-5 w-5" style={{ color: c.color }} />
          </motion.div>
        ))}
      </div>
    );
  }

  if (index === 4) {
    return (
      <div className="mx-auto flex h-28 w-56 items-center justify-center gap-4">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="relative h-16 w-16 overflow-hidden rounded-2xl border border-white/15 bg-black/30"
            initial={{ opacity: 0.4, scale: 0.85 }}
            animate={{ opacity: [0.4, 1, 0.4], scale: [0.85, 1, 0.85] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut', delay: i * 0.35 }}
          >
            <JetCraft kind="player" variant={i} className="h-16 w-16" />
          </motion.div>
        ))}
      </div>
    );
  }

  if (index === 5) {
    return (
      <div className="relative mx-auto flex h-32 w-32 items-center justify-center">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="absolute rounded-full border-2"
            style={{ borderColor: accent }}
            initial={{ width: 24, height: 24, opacity: 0.9 }}
            animate={{ width: [24, 120], height: [24, 120], opacity: [0.9, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut', delay: i * 0.6 }}
          />
        ))}
        <motion.div
          className="relative flex h-16 w-16 items-center justify-center rounded-full shadow-2xl"
          style={{ background: `radial-gradient(circle, ${accent}, #7c2d12)` }}
          animate={{ rotate: [0, -6, 6, 0] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Bomb className="h-8 w-8 text-black" />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="relative mx-auto flex h-32 w-32 items-center justify-center">
      <motion.span
        className="absolute inset-0 rounded-full"
        style={{ background: `radial-gradient(circle, ${accent}55, transparent 70%)` }}
        animate={{ scale: [1, 1.3, 1], opacity: [0.6, 0.2, 0.6] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      />
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="absolute bottom-6 h-1.5 w-1.5 rounded-full"
          style={{ background: accent, left: `${44 + i * 4}%` }}
          animate={{ y: [0, 30], opacity: [1, 0] }}
          transition={{ duration: 0.9, repeat: Infinity, ease: 'easeOut', delay: i * 0.18 }}
        />
      ))}
      <motion.div
        className="relative flex h-16 w-16 items-center justify-center rounded-full shadow-2xl"
        style={{ background: `linear-gradient(135deg, ${accent}, #ffffff55)` }}
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Rocket className="h-8 w-8 -rotate-45 text-black" />
      </motion.div>
    </div>
  );
}

function IconBadge({ icon: Icon, accent }: { icon: typeof Rocket; accent: string }) {
  return (
    <div className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-2xl" style={{ background: `${accent}22`, border: `1px solid ${accent}55` }}>
      <Icon className="h-7 w-7" style={{ color: accent }} />
    </div>
  );
}

export default function WelcomeScreen({ onEnter }: { onEnter: () => void }) {
  const [step, setStep] = useState(0);
  const particles = useParticles(26);
  const total = STEPS.length;
  const isLast = step === total - 1;
  const current = STEPS[step];

  useEffect(() => {
    if (isLast) return;
    const t = window.setTimeout(() => setStep((s) => Math.min(s + 1, total - 1)), AUTO_MS);
    return () => window.clearTimeout(t);
  }, [step, isLast, total]);

  const next = (e?: SyntheticEvent) => {
    e?.stopPropagation();
    setStep((s) => Math.min(s + 1, total - 1));
  };
  const prev = (e?: SyntheticEvent) => {
    e?.stopPropagation();
    setStep((s) => Math.max(s - 1, 0));
  };
  const skip = (e?: SyntheticEvent) => {
    e?.stopPropagation();
    onEnter();
  };

  return (
    <div className="relative min-h-dvh overflow-hidden bg-[#05040a] text-white" dir="rtl">
      <img src="/images/welcome.png" alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-black" />

      <AnimatePresence mode="sync">
        <motion.div
          key={step}
          className="pointer-events-none absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7 }}
          style={{ background: `radial-gradient(circle at 50% 28%, ${current.glow}, transparent 62%)` }}
        />
      </AnimatePresence>

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {particles.map((p) => (
          <motion.span
            key={p.id}
            className="absolute rounded-full bg-white/70"
            style={{ left: `${p.left}%`, width: p.size, height: p.size, bottom: -10 }}
            animate={{ y: ['0vh', '-100vh'], opacity: [0, 0.8, 0] }}
            transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'linear' }}
          />
        ))}
      </div>

      <button
        type="button"
        onClick={skip}
        className="fixed left-4 top-4 z-30 flex items-center gap-1 rounded-full border border-white/15 bg-black/40 px-3 py-1.5 text-xs font-bold text-zinc-200 backdrop-blur"
      >
        تخطي <X className="h-3.5 w-3.5" />
      </button>

      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-lg flex-col justify-between px-5 py-8">
        <div className="flex gap-1.5">
          {STEPS.map((s, i) => (
            <div key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/15">
              {i < step && <div className="h-full w-full rounded-full" style={{ background: s.accent }} />}
              {i === step && isLast && <div className="h-full w-full rounded-full" style={{ background: s.accent }} />}
              {i === step && !isLast && (
                <motion.div
                  key={step}
                  className="h-full rounded-full"
                  style={{ background: s.accent }}
                  initial={{ width: '0%' }}
                  animate={{ width: '100%' }}
                  transition={{ duration: AUTO_MS / 1000, ease: 'linear' }}
                />
              )}
            </div>
          ))}
        </div>

        <div className="flex flex-1 flex-col items-center justify-center py-6 text-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 26, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -26, scale: 0.96 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="w-full"
            >
              <div className="mb-6">
                <StepVisual index={step} accent={current.accent} />
              </div>
              <div className="mb-3 flex justify-center">
                <IconBadge icon={current.icon} accent={current.accent} />
              </div>
              <p className="mb-1 text-xs font-black tracking-[0.25em]" style={{ color: current.accent }}>
                {current.kicker}
              </p>
              <h1 className="text-2xl font-black leading-tight text-white sm:text-3xl">{current.title}</h1>
              <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-zinc-300">{current.desc}</p>
            </motion.div>
          </AnimatePresence>

          {!isLast && (
            <motion.p
              className="mt-6 text-[11px] font-bold text-zinc-500"
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              اضغط "التالي" للمتابعة
            </motion.p>
          )}
        </div>

        <div className="flex items-center gap-3">
          {step > 0 && !isLast && (
            <button
              type="button"
              onClick={prev}
              className="flex items-center gap-1 rounded-2xl border border-white/15 bg-black/40 px-4 py-3.5 text-sm font-bold text-zinc-200 backdrop-blur"
            >
              <ChevronRight className="h-4 w-4" /> السابق
            </button>
          )}

          {!isLast ? (
            <motion.button
              type="button"
              onClick={next}
              whileTap={{ scale: 0.96 }}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-base font-black text-black shadow-[0_12px_30px_rgba(245,158,11,.35)]"
              style={{ background: `linear-gradient(135deg, ${current.accent}, #ffffffcc)` }}
            >
              التالي <ChevronLeft className="h-5 w-5" />
            </motion.button>
          ) : (
            <motion.button
              type="button"
              onClick={skip}
              whileTap={{ scale: 0.96 }}
              animate={{ boxShadow: ['0 12px 30px rgba(245,158,11,.35)', '0 16px 44px rgba(245,158,11,.6)', '0 12px 30px rgba(245,158,11,.35)'] }}
              transition={{ duration: 1.8, repeat: Infinity }}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-l from-amber-300 to-orange-500 px-6 py-4 text-lg font-black text-black"
            >
              <Play className="h-5 w-5 fill-black" /> ابدأ المعركة الآن
            </motion.button>
          )}
        </div>
      </div>
    </div>
  );
}

