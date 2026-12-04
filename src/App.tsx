import { useCallback, useEffect, useRef, useState } from 'react';
import HomeScreen from './components/HomeScreen';
import GameScreen from './components/GameScreen';
import NuclearEffect from './components/NuclearEffect';
import {
  DAILY_REWARD,
  canClaimDaily,
  loadSave,
  persistSave,
  todayKey,
} from './lib/storage';
import {
  BASE_MAX_HP,
  MAX_STAGE,
  createEnemy,
  playerDamage,
  stageEnemyCount,
  upgradeCost,
} from './lib/game';
import type { Enemy, SaveData, Screen, Toast } from './lib/types';

export default function App() {
  const [save, setSave] = useState<SaveData>(() => loadSave());
  const [screen, setScreen] = useState<Screen>('home');
  const [enemies, setEnemies] = useState<Enemy[]>([]);
  const [spawned, setSpawned] = useState(0);
  const [baseHp, setBaseHp] = useState(BASE_MAX_HP);
  const [nuclearFx, setNuclearFx] = useState(false);
  const [nuclearBusy, setNuclearBusy] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastSeq = useRef(1);
  const advancing = useRef(false);
  const nukeTimer = useRef<number | null>(null);
  const saveRef = useRef(save);
  saveRef.current = save;

  const pushToast = useCallback((text: string, tone: Toast['tone'] = 'info') => {
    const id = toastSeq.current++;
    setToasts((prev) => [...prev, { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2800);
  }, []);

  useEffect(() => {
    persistSave(save);
  }, [save]);

  useEffect(() => {
    return () => {
      if (nukeTimer.current) window.clearTimeout(nukeTimer.current);
    };
  }, []);

  const totalToSpawn = stageEnemyCount(save.stage);

  const resetWave = useCallback(() => {
    setEnemies([]);
    setSpawned(0);
    setBaseHp(BASE_MAX_HP);
    advancing.current = false;
  }, []);

  const startGame = () => {
    resetWave();
    setScreen('game');
  };

  const claimDaily = () => {
    const prev = saveRef.current;
    if (!canClaimDaily(prev)) {
      pushToast('لقد سجلت اليوم بالفعل', 'info');
      return;
    }
    setSave({
      ...prev,
      coins: prev.coins + DAILY_REWARD,
      lastDailyClaim: todayKey(),
    });
    pushToast(`+${DAILY_REWARD.toLocaleString('ar-EG')} عملة من التسجيل اليومي`, 'gold');
  };

  const hitEnemy = (id: string) => {
    if (nuclearBusy) return;
    const dmg = playerDamage(saveRef.current.damageLevel);
    setEnemies((prev) => {
      const target = prev.find((e) => e.id === id);
      if (!target) return prev;
      const hp = target.hp - dmg;
      if (hp <= 0) {
        const reward = target.reward;
        queueMicrotask(() => {
          setSave((s) => ({ ...s, coins: s.coins + reward }));
        });
        return prev.filter((e) => e.id !== id);
      }
      return prev.map((e) => (e.id === id ? { ...e, hp } : e));
    });
  };

  const upgradeDamage = () => {
    const prev = saveRef.current;
    const cost = upgradeCost(prev.damageLevel);
    if (prev.coins < cost) {
      pushToast('لا توجد عملات كافية للتطوير', 'danger');
      return;
    }
    setSave({
      ...prev,
      coins: prev.coins - cost,
      damageLevel: prev.damageLevel + 1,
    });
    pushToast('تم تطوير قوة الهجوم', 'info');
  };

  const launchNuclear = () => {
    if (nuclearBusy) return;
    setNuclearBusy(true);
    setNuclearFx(true);
    advancing.current = true;
    setEnemies([]);
    setSpawned(totalToSpawn);
    pushToast('تم تدمير كل شيء باستخدام قنبلة نووية', 'danger');

    if (nukeTimer.current) window.clearTimeout(nukeTimer.current);
    nukeTimer.current = window.setTimeout(() => {
      setNuclearFx(false);
      setSave((prev) => {
        const nextStage = Math.min(prev.stage + 1, MAX_STAGE);
        return {
          ...prev,
          stage: nextStage,
          maxStage: Math.max(prev.maxStage, nextStage),
        };
      });
      setBaseHp(BASE_MAX_HP);
      setEnemies([]);
      setSpawned(0);
      advancing.current = false;
      setNuclearBusy(false);
      pushToast('انتقلت إلى المرحلة التالية', 'info');
    }, 2400) as unknown as number;
  };

  useEffect(() => {
    if (screen !== 'game' || nuclearBusy) return;
    const id = window.setInterval(() => {
      setEnemies((prev) => {
        let damageToBase = 0;
        const moved: Enemy[] = [];
        for (const e of prev) {
          const nx = e.x - e.speed * 18;
          if (nx <= 8) {
            damageToBase += e.kind === 'bunker' ? 18 : e.kind === 'tank' ? 12 : 7;
          } else {
            moved.push({ ...e, x: nx });
          }
        }
        if (damageToBase > 0) {
          setBaseHp((hp) => Math.max(0, hp - damageToBase));
        }
        return moved;
      });
    }, 80);
    return () => window.clearInterval(id);
  }, [screen, nuclearBusy]);

  useEffect(() => {
    if (screen !== 'game' || nuclearBusy) return;
    if (spawned >= totalToSpawn) return;
    const id = window.setTimeout(() => {
      setEnemies((prev) => [...prev, createEnemy(saveRef.current.stage)]);
      setSpawned((n) => n + 1);
    }, 700 + Math.random() * 500);
    return () => window.clearTimeout(id);
  }, [screen, nuclearBusy, spawned, totalToSpawn, enemies.length]);

  useEffect(() => {
    if (screen !== 'game' || nuclearBusy || advancing.current) return;
    if (spawned < totalToSpawn) return;
    if (enemies.length > 0) return;
    advancing.current = true;
    const prev = saveRef.current;
    const nextStage = Math.min(prev.stage + 1, MAX_STAGE);
    setSave({
      ...prev,
      stage: nextStage,
      maxStage: Math.max(prev.maxStage, nextStage),
      coins: prev.coins + 25_000 + prev.stage * 4_000,
    });
    pushToast(`تم اجتياز المرحلة ${prev.stage}`, 'gold');
    setBaseHp(BASE_MAX_HP);
    setEnemies([]);
    setSpawned(0);
    window.setTimeout(() => {
      advancing.current = false;
    }, 50);
  }, [screen, nuclearBusy, spawned, totalToSpawn, enemies.length, pushToast]);

  useEffect(() => {
    if (screen !== 'game') return;
    if (baseHp > 0) return;
    pushToast('تم اختراق القاعدة! أعد المحاولة', 'danger');
    resetWave();
    setScreen('home');
  }, [baseHp, screen, resetWave, pushToast]);

  return (
    <>
      {screen === 'home' ? (
        <HomeScreen
          save={save}
          canClaim={canClaimDaily(save)}
          onStart={startGame}
          onDaily={claimDaily}
        />
      ) : (
        <GameScreen
          save={save}
          enemies={enemies}
          baseHp={baseHp}
          baseMaxHp={BASE_MAX_HP}
          spawned={spawned}
          totalToSpawn={totalToSpawn}
          nuclearBusy={nuclearBusy}
          onHit={hitEnemy}
          onNuclear={launchNuclear}
          onUpgrade={upgradeDamage}
          onHome={() => {
            setScreen('home');
            resetWave();
          }}
        />
      )}

      <NuclearEffect active={nuclearFx} />

      <div className="pointer-events-none fixed inset-x-0 top-4 z-[90] mx-auto flex w-full max-w-md flex-col gap-2 px-4" dir="rtl">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`rounded-xl border px-4 py-2.5 text-center text-sm font-bold shadow-lg backdrop-blur ${
              t.tone === 'gold'
                ? 'border-amber-300/40 bg-black/75 text-amber-100'
                : t.tone === 'danger'
                  ? 'border-orange-400/50 bg-black/80 text-orange-100'
                  : 'border-white/15 bg-black/75 text-zinc-100'
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </>
  );
}
