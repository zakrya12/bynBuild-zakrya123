import { motion } from 'framer-motion';
import { useMemo } from 'react';

type Props = {
  active: boolean;
};

export default function NuclearEffect({ active }: Props) {
  const sparks = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 0.45,
        duration: 0.7 + Math.random() * 0.9,
        size: 6 + Math.random() * 18,
        drift: (Math.random() - 0.5) * 80,
      })),
    [active],
  );

  if (!active) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[80] overflow-hidden">
      <motion.div
        className="absolute inset-0 bg-white"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 1, 0.15, 0.55, 0.1] }}
        transition={{ duration: 1.1, times: [0, 0.08, 0.25, 0.45, 1] }}
      />

      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.95, 0.85] }}
        transition={{ duration: 0.6, delay: 0.08 }}
        style={{
          background:
            'radial-gradient(circle at 50% 72%, rgba(255,250,210,0.95) 0%, rgba(255,170,30,0.75) 18%, rgba(255,60,0,0.55) 42%, rgba(40,0,0,0.75) 70%, rgba(0,0,0,0.88) 100%)',
        }}
      />

      <motion.div
        className="nuke-beam absolute left-1/2 top-0 h-full w-6 -translate-x-1/2 sm:w-10"
        initial={{ scaleY: 0, opacity: 0 }}
        animate={{ scaleY: 1, opacity: [0, 1, 1, 0.7] }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        style={{ transformOrigin: 'top center' }}
      />
      <motion.div
        className="nuke-beam-core absolute left-1/2 top-0 h-full w-2 -translate-x-1/2 sm:w-3"
        initial={{ scaleY: 0, opacity: 0 }}
        animate={{ scaleY: 1, opacity: [0, 1, 0.85] }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        style={{ transformOrigin: 'top center' }}
      />

      {sparks.map((s) => (
        <motion.span
          key={s.id}
          className="absolute bottom-0 rounded-full"
          style={{
            left: `${s.left}%`,
            width: s.size,
            height: s.size,
            background:
              'radial-gradient(circle, #fff7cc 0%, #ffcc33 25%, #ff6a00 60%, transparent 80%)',
            boxShadow: '0 0 12px 4px rgba(255,120,0,0.7)',
          }}
          initial={{ y: 40, opacity: 0, x: 0 }}
          animate={{ y: -780, opacity: [0, 1, 0.8, 0], x: s.drift }}
          transition={{ duration: s.duration, delay: 0.15 + s.delay, ease: 'easeOut' }}
        />
      ))}

      <motion.img
        src="/images/nuclear-blast.jpg"
        alt=""
        className="absolute left-1/2 top-[12%] w-[92%] max-w-3xl -translate-x-1/2 rounded-2xl object-cover opacity-90 shadow-[0_0_80px_rgba(255,80,0,0.55)] sm:w-[70%]"
        initial={{ scale: 0.4, opacity: 0, y: 80 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.22, ease: 'easeOut' }}
      />

      <motion.div
        className="absolute inset-x-0 top-[58%] flex flex-col items-center px-4 text-center sm:top-[62%]"
        initial={{ opacity: 0, y: 24, scale: 0.92 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.55, duration: 0.4 }}
      >
        <div className="rounded-2xl border border-amber-300/40 bg-black/70 px-5 py-4 shadow-[0_0_40px_rgba(255,80,0,0.35)] backdrop-blur-md sm:px-8 sm:py-5">
          <p className="text-lg font-black leading-relaxed text-amber-100 sm:text-2xl">
            تم تدمير كل شيء باستخدام قنبلة نووية
          </p>
          <p className="mt-2 text-sm text-orange-200/90 sm:text-base">
            الانتقال إلى المرحلة التالية...
          </p>
        </div>
      </motion.div>

      <motion.div
        className="absolute inset-0 bg-orange-500 mix-blend-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.45, 0.15, 0.3, 0] }}
        transition={{ duration: 2.4 }}
      />
    </div>
  );
}
