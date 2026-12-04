import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import HomeScreen from './components/HomeScreen';
import WelcomeScreen from './components/WelcomeScreen';
import LoadoutScreen from './components/LoadoutScreen';
import ShopScreen from './components/ShopScreen';
import InventoryScreen from './components/InventoryScreen';
import SettingsScreen from './components/SettingsScreen';
import GamePlay from './components/GamePlay';
import { AdminGate, AdminPanel, ProfileScreen } from './components/AccountScreens';
import { AdminOffersPanel, GiftsScreen, OffersScreen } from './components/GiftOfferScreens';
import { AdminFamousPanel, FamousScreen } from './components/FamousScreens';
import { AdminVipPanel, VipScreen } from './components/VipScreens';
import {
  AboutScreen,
  ArsenalScreen,
  ContactScreen,
  DailyScreen,
  HangarScreen,
  HelpersScreen,
  IntelScreen,
  MissionsScreen,
  StagesScreen,
  StatsScreen,
} from './components/ExtraScreens';
import { DAILY_REWARD, VIP_JET_IDS, canClaimDaily, dailyRemainingMs, loadSave, persistSave } from './lib/storage';
import { ALL_ITEMS, FEATURES, TOTAL_STAGES, getItem, ownedPrice, stageModeInfo } from './lib/catalog';
import { clamp, createBoss, createFodder, formatCoins, stageClearReward, stageEnemyCount, uid } from './lib/game';
import { sfxClick, sfxEnemyShot, sfxExplode, sfxLose, sfxNuke, sfxPickup, sfxShot, sfxWin } from './lib/audio';
import { playLoop, setTrackVolume, startShotSong, stopLoop, stopShotSong, unlockAudio } from './lib/music';
import { playExplodeFx, playLoseFx, playNukeFx, playShotFx, playWinFx, stopResultFx } from './lib/sfx';
import { fetchOffers, fetchUser, redeemVipCode, syncUser, type CloudOffer } from './lib/cloudLive';
import type { Bullet, CatalogItem, Crate, Enemy, OverlayKind, Particle, SaveData, Screen, SettingsData, Toast } from './lib/types';

const PW = 96;
const PH = 96;
const NUKE_IDS = ['nuke-normal', 'nuke-strong', 'nuke-ultra'];

export default function SkyApp() {
  const [save, setSave] = useState<SaveData>(() => loadSave());
  const [screen, setScreen] = useState<Screen>('welcome');
  const [pendingStage, setPendingStage] = useState(1);
  const [adminOk, setAdminOk] = useState(false);
  const [offers, setOffers] = useState<Record<string, CloudOffer>>({});
  const [seenGiftIds, setSeenGiftIds] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('sky-seen-gifts') || '[]'); } catch { return []; }
  });
  const [seenOfferIds, setSeenOfferIds] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('sky-seen-offers') || '[]'); } catch { return []; }
  });
  const [vipExpiredMsg, setVipExpiredMsg] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [tick, setTick] = useState(0);
  const toastSeq = useRef(1);
  const saveRef = useRef(save);
  saveRef.current = save;

  const [size, setSize] = useState({ w: typeof window !== 'undefined' ? window.innerWidth : 390, h: typeof window !== 'undefined' ? window.innerHeight : 700 });
  const [playerX, setPlayerX] = useState(140);
  const [playerY, setPlayerY] = useState(520);
  const [playerHp, setPlayerHp] = useState(160);
  const [playerMaxHp, setPlayerMaxHp] = useState(160);
  const [shield, setShield] = useState(0);
  const [shieldMax, setShieldMax] = useState(0);
  const [enemies, setEnemies] = useState<Enemy[]>([]);
  const [bullets, setBullets] = useState<Bullet[]>([]);
  const [crates, setCrates] = useState<Crate[]>([]);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [spawned, setSpawned] = useState(0);
  const [bossOut, setBossOut] = useState(false);
  const [overlay, setOverlay] = useState<OverlayKind>('none');
  const [missileOn, setMissileOn] = useState(false);
  const [missileItem, setMissileItem] = useState<CatalogItem | null>(null);
  const [helpersMerged, setHelpersMerged] = useState(true);
  const [activeLines, setActiveLines] = useState(1);
  const [fps, setFps] = useState(0);

  const keys = useRef<Record<string, boolean>>({});
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const lastShot = useRef(0);
  const lastMis = useRef(0);
  const lastFrame = useRef(performance.now());
  const fpsAcc = useRef({ t: 0, n: 0 });
  const running = useRef(false);
  const overlayRef = useRef<OverlayKind>('none');
  const sizeRef = useRef(size);
  const nukeLock = useRef(false);
  const nukeTimer = useRef<number | null>(null);
  const stageReadyAt = useRef(0);
  const pendingReward = useRef({ coins: 0, kills: 0 });
  const lastPaint = useRef(0);
  const winningLock = useRef(false);
  const iFrameUntil = useRef(0);
  const missileRef = useRef(false);
  const missileItemRef = useRef<CatalogItem | null>(null);
  const missileSourceRef = useRef<'shop' | 'crate' | null>(null);
  const crateKindSeq = useRef(0);
  const battleHelpersRef = useRef<string[]>([]);
  const helperAbsenceDrop = useRef(false);
  const helpersMergedRef = useRef(true);
  const activeLinesRef = useRef(1);
  const playerRef = useRef({ x: 140, y: 520, hp: 160, max: 160, sh: 0, shm: 0 });
  const enemiesRef = useRef<Enemy[]>([]);
  const bulletsRef = useRef<Bullet[]>([]);
  const cratesRef = useRef<Crate[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const spawnedRef = useRef(0);
  const bossOutRef = useRef(false);
  const playerMaxHpRef = useRef(160);
  const shieldMaxRef = useRef(0);

  overlayRef.current = overlay;
  sizeRef.current = size;
  missileRef.current = missileOn;
  missileItemRef.current = missileItem;
  helpersMergedRef.current = helpersMerged;
  activeLinesRef.current = activeLines;
  playerMaxHpRef.current = playerMaxHp;
  shieldMaxRef.current = shieldMax;

  const pushToast = useCallback((text: string, tone: Toast['tone'] = 'info') => {
    const id = toastSeq.current++;
    setToasts((p) => [...p.slice(-4), { id, text, tone }]);
    window.setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 2600);
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => persistSave(saveRef.current), 200);
    return () => window.clearTimeout(t);
  }, [save]);

  useEffect(() => {
    const flush = () => persistSave(saveRef.current);
    window.addEventListener('beforeunload', flush);
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') flush();
    });
    return () => {
      window.removeEventListener('beforeunload', flush);
      window.removeEventListener('pagehide', flush);
    };
  }, []);

  useEffect(() => {
    const load = () => {
      void fetchOffers().then(setOffers);
    };
    load();
    const t = window.setInterval(load, 1200);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    const push = () => {
      const s = saveRef.current;
      const jet = getItem(s.equippedJet);
      const helpers = (s.equippedHelpers || []).map((id) => getItem(id)).filter(Boolean);
      const ownedJets = Object.keys(s.owned).filter((id) => {
        const it = getItem(id);
        return it && (it.category === 'jets' || it.category === 'scaryJets' || it.category === 'craftJets' || it.category === 'vipJets');
      }).map((id) => getItem(id)?.name || id);
      const ownedHelpers = Object.keys({ ...s.owned, ...s.consumables }).filter((id) => getItem(id)?.category === 'helpers').map((id) => getItem(id)?.name || id);
      const features = Object.keys({ ...s.owned, ...s.consumables, ...s.adminGranted }).filter((id) => {
        const c = getItem(id)?.category;
        return c === 'nukes' || c === 'missiles' || c === 'features' || c === 'shields' || c === 'weapons';
      }).map((id) => getItem(id)?.name || id);
      const combat = Math.round((jet?.power || 10) * 12 + helpers.reduce((a, h) => a + (h?.power || 0) * 6, 0) + s.stage * 8 + s.wins * 3 + Object.keys(s.owned).length * 4);
      void syncUser({
        id: s.playerId,
        name: s.playerName,
        coins: s.coins,
        stage: s.stage,
        wins: s.wins,
        losses: s.losses,
        updatedAt: Date.now(),
        lastSeen: Date.now(),
        titles: s.titles || [],
        medals: s.medals || [],
        activeTitle: s.activeTitle || '',
        jets: ownedJets.slice(0, 40),
        helpers: ownedHelpers.slice(0, 40),
        features: features.slice(0, 40),
        combatPower: combat,
      });
    };
    push();
    const t = window.setInterval(push, 2500);
    return () => window.clearInterval(t);
  }, [save.playerId, save.playerName, save.coins, save.stage, save.wins, save.losses, save.owned, save.equippedJet, save.equippedHelpers, save.titles, save.medals, save.activeTitle]);

  useEffect(() => {
    let stop = false;
    const pull = async () => {
      const s = saveRef.current;
      const remote = await fetchUser(s.playerId);
      if (stop || !remote) return;
      const incoming = (remote.grants || []).filter((g) => !(s.appliedGrants || []).includes(g.gid));
      if (!incoming.length) return;
      setSave((prev) => {
        const next = {
          ...prev,
          owned: { ...prev.owned },
          consumables: { ...prev.consumables },
          timedItems: { ...(prev.timedItems || {}) },
          adminGranted: { ...(prev.adminGranted || {}) },
          adminGifts: { ...(prev.adminGifts || {}) },
          titles: [...(prev.titles || [])],
          medals: [...(prev.medals || [])],
          activeTitle: prev.activeTitle || '',
          appliedGrants: [...(prev.appliedGrants || [])],
        };
        for (const g of incoming) {
          if (next.appliedGrants.includes(g.gid)) continue;
          next.appliedGrants.push(g.gid);
          if (g.coins) {
            next.coins += g.coins;
            next.adminGifts[`coin-${g.gid}`] = {
              itemId: `coin-${g.gid}`,
              label: `شحن ${g.coins.toLocaleString('ar-EG')} عملة`,
              duration: 'perm',
              activated: true,
              coins: g.coins,
            };
          }
          if (g.title) {
            next.adminGifts[`title-${g.gid}`] = {
              itemId: `title-${g.gid}`,
              label: `لقب: ${g.title}`,
              duration: 'perm',
              activated: false,
              title: g.title,
            };
          }
          if (g.medal) {
            next.adminGifts[`medal-${g.gid}`] = {
              itemId: `medal-${g.gid}`,
              label: `وسام: ${g.medal}`,
              duration: 'perm',
              activated: false,
              medal: g.medal,
            };
          }
          if (g.itemId) {
            const label = getItem(g.itemId)?.name || g.itemId;
            next.adminGifts[`${g.itemId}-${g.gid}`] = {
              itemId: g.itemId,
              label,
              expireAt: g.expireAt,
              roundsLeft: g.roundsLeft,
              duration: g.duration,
              activated: false,
            };
          }
        }
        return next;
      });
      if (incoming.some((g) => g.coins)) pushToast('تم إضافة كونز من الإدارة', 'gold');
      if (incoming.some((g) => g.itemId)) pushToast('تم منحك عنصر من الإدارة مع مدة محددة', 'gold');
      if (incoming.some((g) => g.title || g.medal)) pushToast('تم منحك لقب أو وسام من الإدارة', 'gold');
    };
    void pull();
    const t = window.setInterval(() => void pull(), 1200);
    return () => {
      stop = true;
      window.clearInterval(t);
    };
  }, [pushToast]);

  useEffect(() => {
    const onR = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onR);
    const unlock = () => {
      unlockAudio();
      if (saveRef.current && screen === 'home') {
        playLoop('home', saveRef.current.settings.homeVol ?? 0.55);
      }
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    window.setTimeout(() => playLoop('home', save.settings.homeVol ?? 0.55), 200);
    return () => {
      window.removeEventListener('resize', onR);
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  useEffect(() => {
    const bg = save.settings.bgVol ?? 0.28;
    const home = save.settings.homeVol ?? 0.55;
    if (screen === 'home' || screen === 'welcome') {
      stopShotSong();
      stopLoop('battle');
      if (screen === 'home') playLoop('home', home);
      else stopLoop('home');
    } else if (screen === 'game') {
      stopLoop('home');
      playLoop('battle', Math.max(0.12, Math.min(0.2, bg || 0.16)));
    } else {
      stopLoop('home');
      stopLoop('battle');
      stopShotSong();
    }
  }, [screen, save.settings.shotVol, save.settings.bgVol, save.settings.homeVol, save.settings.volume]);

  useEffect(() => {
    if (screen === 'game') return;
    const iv = window.setInterval(() => setTick((n) => n + 1), 1000);
    return () => window.clearInterval(iv);
  }, [screen]);

  const jet = getItem(save.equippedJet) ?? ALL_ITEMS[0];
  const helpers = save.equippedHelpers
    .map((id) => getItem(id))
    .filter((x): x is CatalogItem => !!x)
    .filter((h) => save.owned[h.id] || (save.consumables[h.id] || 0) > 0);

  const maxLinesPool = Math.max(
    1,
    (jet?.fireLines || 1) +
      helpers.reduce((a, h) => a + (h.fireLines || 0), 0) +
      save.fireLinesOwned +
      save.fireLinesConsumable,
  );

  const boom = (x: number, y: number, color: string) => {
    if (!saveRef.current.settings.particles) return;
    const arr: Particle[] = [];
    const count = saveRef.current.settings.lowPerf ? 10 : 18;
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.25;
      const sp = 2.4 + Math.random() * 5.8;
      arr.push({
        id: uid(),
        x,
        y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp,
        life: 560,
        color: i % 3 === 0 ? '#fff7ed' : color,
        size: 7 + Math.random() * 12,
      });
    }
    particlesRef.current = [...particlesRef.current.slice(-52), ...arr];
  };

  const applyRoundConsume = (prev: SaveData, won: boolean): SaveData => {
    const next: SaveData = {
      ...prev,
      consumables: { ...prev.consumables },
      owned: { ...prev.owned },
      equippedHelpers: [...prev.equippedHelpers],
      adminGranted: { ...(prev.adminGranted || {}) },
      wins: prev.wins + (won ? 1 : 0),
      losses: prev.losses + (won ? 0 : 1),
    };
    const jetId = prev.equippedJet;
    next.timedItems = { ...(prev.timedItems || {}) };
    Object.keys(next.timedItems).forEach((tid) => {
      const t = next.timedItems[tid];
      if (t.expireAt && t.expireAt <= Date.now()) {
        delete next.timedItems[tid];
        delete next.owned[tid];
        delete next.consumables[tid];
        if (next.equippedJet === tid) next.equippedJet = 'jet-1';
        next.equippedHelpers = next.equippedHelpers.filter((h) => h !== tid);
        return;
      }
      if (typeof t.roundsLeft === 'number') {
        t.roundsLeft -= 1;
        if (t.roundsLeft <= 0) {
          delete next.timedItems[tid];
          delete next.owned[tid];
          delete next.consumables[tid];
          if (next.equippedJet === tid) next.equippedJet = 'jet-1';
          next.equippedHelpers = next.equippedHelpers.filter((h) => h !== tid);
        } else {
          next.timedItems[tid] = t;
        }
      }
    });
    if (!prev.owned[jetId] && (next.consumables[jetId] || 0) > 0) {
      next.consumables[jetId] -= 1;
      if (next.consumables[jetId] <= 0) {
        delete next.consumables[jetId];
        next.equippedJet = 'jet-1';
      }
    }
    next.equippedHelpers = prev.equippedHelpers.filter((id) => {
      if (prev.owned[id]) return true;
      if ((next.consumables[id] || 0) > 0) {
        next.consumables[id] -= 1;
        if (next.consumables[id] <= 0) {
          delete next.consumables[id];
          return false;
        }
        return true;
      }
      return false;
    });
    const used = Math.max(0, activeLinesRef.current - ((getItem(prev.equippedJet)?.fireLines || 1) + prev.fireLinesOwned));
    if (used > 0) next.fireLinesConsumable = Math.max(0, prev.fireLinesConsumable - used);
    return next;
  };

  const takePendingRewards = () => {
    const bag = pendingReward.current;
    pendingReward.current = { coins: 0, kills: 0 };
    return bag;
  };

  const winStage = () => {
    if (winningLock.current || overlayRef.current !== 'none' || !running.current) return;
    if (performance.now() < stageReadyAt.current) return;
    winningLock.current = true;
    running.current = false;
    overlayRef.current = 'win';
    setOverlay('win');
    setSave((s) => ({ ...s, crateMissiles: 0 }));
    missileRef.current = false;
    missileSourceRef.current = null;
    setMissileOn(false);
    const st = saveRef.current.stage;
    const reward = stageClearReward(st);
    const bag = takePendingRewards();
    setSave((p) => {
      const ns = Math.min(st + 1, TOTAL_STAGES);
      const withReward: SaveData = {
        ...p,
        coins: p.coins + reward + bag.coins,
        enemiesDestroyed: p.enemiesDestroyed + bag.kills,
        stage: ns,
        maxStage: Math.max(p.maxStage, ns),
      };
      return applyRoundConsume(withReward, true);
    });
    const set = saveRef.current.settings;
    sfxWin(set.volume, set.sfx);
    playWinFx(set.volume, set.sfx);
    pushToast(`فوز! +${formatCoins(reward)}`, 'gold');
  };

  const loseStage = () => {
    if (overlayRef.current !== 'none' || winningLock.current) return;
    running.current = false;
    overlayRef.current = 'lose';
    setOverlay('lose');
    setSave((s) => ({ ...s, crateMissiles: 0 }));
    missileRef.current = false;
    missileSourceRef.current = null;
    setMissileOn(false);
    const bag = takePendingRewards();
    setSave((p) => applyRoundConsume({
      ...p,
      coins: p.coins + bag.coins,
      enemiesDestroyed: p.enemiesDestroyed + bag.kills,
    }, false));
    const set = saveRef.current.settings;
    sfxLose(set.volume, set.sfx);
    playLoseFx(set.volume, set.sfx);
    pushToast('خسارة!', 'danger');
  };

  const applyDamageToPlayer = (dmg: number, ignoreIFrame = false) => {
    if (!ignoreIFrame && performance.now() < iFrameUntil.current) return;
    let rest = dmg;
    if (playerRef.current.sh > 0) {
      const use = Math.min(playerRef.current.sh, rest);
      playerRef.current.sh -= use;
      rest -= use;
    }
    playerRef.current.hp = Math.max(0, playerRef.current.hp - rest);
    iFrameUntil.current = performance.now() + 420;
    if (playerRef.current.hp <= 0) loseStage();
  };

  const startBattle = (stage = saveRef.current.stage) => {
    if (nukeTimer.current) {
      window.clearTimeout(nukeTimer.current);
      nukeTimer.current = null;
    }
    winningLock.current = false;
    nukeLock.current = false;
    pendingReward.current = { coins: 0, kills: 0 };
    stageReadyAt.current = performance.now() + 800;
    lastPaint.current = 0;
    iFrameUntil.current = performance.now() + 700;
    stopShotSong();
    stopResultFx();
    playLoop('battle', Math.max(0.12, Math.min(0.2, saveRef.current.settings.bgVol || 0.16)));
    const s = saveRef.current;
    battleHelpersRef.current = [...(s.equippedHelpers || [])].slice(0, s.helperCount || 6);
    helperAbsenceDrop.current = false;
    const j = getItem(s.equippedJet);
    const hs = s.equippedHelpers.map((id) => getItem(id)).filter(Boolean) as CatalogItem[];
    const hp = 160 + (j?.hpBonus || 0) + hs.reduce((a, h) => a + h.hpBonus, 0);
    const sh = (j?.shieldBonus || 0) + hs.reduce((a, h) => a + h.shieldBonus, 0);
    setSave((p) => ({ ...p, stage }));
    playerRef.current = { x: sizeRef.current.w / 2 - PW / 2, y: sizeRef.current.h - 230, hp, max: hp, sh, shm: sh };
    enemiesRef.current = [];
    bulletsRef.current = [];
    cratesRef.current = [];
    particlesRef.current = [];
    spawnedRef.current = 0;
    bossOutRef.current = false;
    setPlayerMaxHp(hp);
    setPlayerHp(hp);
    setShieldMax(sh);
    setShield(sh);
    setPlayerX(playerRef.current.x);
    setPlayerY(playerRef.current.y);
    setEnemies([]);
    setBullets([]);
    setCrates([]);
    setParticles([]);
    setSpawned(0);
    setBossOut(false);
    setOverlay('none');
    overlayRef.current = 'none';
    setMissileOn(false);
    setMissileItem(null);
    missileRef.current = false;
    setHelpersMerged(true);
    const lines = Math.max(1, (j?.fireLines || 1) + s.fireLinesOwned);
    setActiveLines(Math.min(lines, 24));
    nukeLock.current = false;
    running.current = true;
    setScreen('game');
  };

  useEffect(() => {
    if (screen !== 'game') return;
    let raf = 0;
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(34, t - lastFrame.current) || 16;
      lastFrame.current = t;
      fpsAcc.current.t += dt;
      fpsAcc.current.n += 1;
      if (fpsAcc.current.t > 400) {
        setFps(Math.round((fpsAcc.current.n * 1000) / fpsAcc.current.t));
        fpsAcc.current = { t: 0, n: 0 };
      }
      if (!running.current || overlayRef.current !== 'none' || winningLock.current) return;

      const W = sizeRef.current.w;
      const H = sizeRef.current.h;
      const st = saveRef.current.stage;
      const set = saveRef.current.settings;
      const j = getItem(saveRef.current.equippedJet);
      const hs = helpersMergedRef.current
        ? (saveRef.current.equippedHelpers.slice(0, saveRef.current.helperCount || 6).map((id) => getItem(id)).filter(Boolean) as CatalogItem[])
        : [];
      const power = (j?.power || 10) + hs.reduce((a, h) => a + h.power * 0.45, 0);
      const rate = Math.max(70, (j?.fireRate || 220) - saveRef.current.fireSpeedOwned * 8);
      const lines = Math.max(1, Math.min(28, activeLinesRef.current));
      const isVipJet = j?.category === 'vipJets';
      const vipBulletColor = j?.color || '#facc15';
      const modeInfo = stageModeInfo(st);
      const mode = (st - 1) % 65;

      if (pointer.current) {
        playerRef.current.x = clamp(pointer.current.x - PW / 2, 0, W - PW);
        playerRef.current.y = clamp(pointer.current.y - PH / 2, 50, H - PH - 88);
      }
      if (keys.current.ArrowLeft || keys.current.a || keys.current.A) playerRef.current.x -= 7;
      if (keys.current.ArrowRight || keys.current.d || keys.current.D) playerRef.current.x += 7;
      if (keys.current.ArrowUp || keys.current.w || keys.current.W) playerRef.current.y -= 7;
      if (keys.current.ArrowDown || keys.current.s || keys.current.S) playerRef.current.y += 7;
      playerRef.current.x = clamp(playerRef.current.x, 0, W - PW);
      playerRef.current.y = clamp(playerRef.current.y, 58, H - PH - 118);

      const need = stageEnemyCount(st);
      if (spawnedRef.current < need && enemiesRef.current.length < 8 && Math.random() < 0.03) {
        enemiesRef.current.push(createFodder(st, W));
        spawnedRef.current += 1;
      }
      if (!bossOutRef.current && spawnedRef.current >= need && enemiesRef.current.length === 0) {
        enemiesRef.current.push(createBoss(st, W));
        bossOutRef.current = true;
      }

      const liveHelpers = saveRef.current.equippedHelpers.slice(0, saveRef.current.helperCount || 6);
      if (liveHelpers.length === 0 && battleHelpersRef.current.length > 0 && !helperAbsenceDrop.current && !cratesRef.current.some((c) => c.kind === 'helper')) {
        helperAbsenceDrop.current = true;
        cratesRef.current.push({
          id: uid(),
          x: 24 + Math.random() * (W - 70),
          y: -24,
          kind: 'helper',
          vy: 1.5,
        });
      }
      if (liveHelpers.length > 0) helperAbsenceDrop.current = false;

      if (cratesRef.current.filter((c) => c.kind !== 'helper').length < 1 && Math.random() < 0.0018) {
        const kinds: Crate['kind'][] = ['hp', 'shield', 'missile'];
        const kind = kinds[crateKindSeq.current % 3];
        crateKindSeq.current += 1;
        cratesRef.current.push({
          id: uid(),
          x: 24 + Math.random() * (W - 70),
          y: -24,
          kind,
          vy: 1.45,
        });
      }

      enemiesRef.current = enemiesRef.current
        .map((e) => {
          let x = e.x + e.vx * (dt / 16);
          let y = e.y + e.speed * (dt / 16) * (e.isBoss ? 0.12 : 1);
          let vx = e.vx;
          if (e.isBoss) {
            if (x < 8 || x > W - e.w - 8) vx = -vx;
            x = clamp(x, 8, W - e.w - 8);
            y = clamp(y, 18, H * 0.3);
          }
          let fireCd = e.fireCd - dt;
          if (fireCd <= 0) {
            const fused = e.damage * (e.isBoss ? 2.4 : 1.8);
            bulletsRef.current.push({
              id: uid(),
              x: e.x + e.w / 2,
              y: e.y + e.h - 2,
              vy: 5.1 + st * 0.028,
              vx: (Math.random() - 0.5) * 0.35,
              dmg: fused,
              from: 'enemy',
              color: '#ef4444',
              w: e.isBoss ? 18 : 16,
              h: e.isBoss ? 36 : 32,
              kind: 'gun',
            });
            if (set.sfx) sfxEnemyShot(mode, set.volume * 0.4, true);
            fireCd = e.fireEvery;
          }
          return { ...e, x, y, vx, fireCd };
        })
        .filter((e) => {
          const p = playerRef.current;
          const hitPlayer =
            e.x + 12 < p.x + PW - 12 &&
            e.x + e.w - 12 > p.x + 12 &&
            e.y + 16 < p.y + PH - 10 &&
            e.y + e.h - 10 > p.y + 10;
          if (helpersMergedRef.current) {
            const helperIds = saveRef.current.equippedHelpers.slice(0, saveRef.current.helperCount || 6);
            let hitHelper = -1;
            helperIds.forEach((hid, i) => {
              const hx = p.x + (i % 2 === 0 ? -64 : 90) + Math.floor(i / 2) * (i % 2 === 0 ? -18 : 18);
              const hy = p.y + 16 + Math.floor(i / 2) * 34;
              if (e.x < hx + 58 && e.x + e.w > hx && e.y < hy + 58 && e.y + e.h > hy) hitHelper = i;
            });
            if (hitHelper >= 0) {
              const hid = helperIds[hitHelper];
              setSave((s) => {
                const next = { ...s, equippedHelpers: s.equippedHelpers.filter((id) => id !== hid), consumables: { ...s.consumables } };
                if (!s.owned[hid]) {
                  next.consumables[hid] = Math.max(0, (next.consumables[hid] || 0) - 1);
                  if (!next.consumables[hid]) delete next.consumables[hid];
                }
                return next;
              });
              boom(e.x + e.w / 2, e.y + e.h / 2, '#38bdf8');
              pendingReward.current.kills += 1;
              return false;
            }
          }
          if (hitPlayer) {
            const hadShield = p.sh > 0;
            applyDamageToPlayer(hadShield ? Math.max(8, Math.round(e.damage * 0.55)) : Math.max(14, Math.round(e.damage * 1.45)));
            boom(e.x + e.w / 2, e.y + e.h / 2, hadShield ? '#38bdf8' : '#fb7185');
            if (set.sfx) sfxExplode(mode, set.volume, true);
            pendingReward.current.kills += 1;
            pendingReward.current.coins += Math.round(e.reward * 0.4);
            return false;
          }
          if (!e.isBoss && e.y > H - 70) {
            applyDamageToPlayer(Math.max(8, e.damage), true);
            return false;
          }
          return e.y < H + 80;
        });

      const nowMs = performance.now();
      if ((set.autoFire || keys.current[' '] || keys.current.Space) && nowMs - lastShot.current > rate) {
        lastShot.current = nowMs;
        const originX = playerRef.current.x + PW / 2;
        const y = playerRef.current.y + 4;
        const totalDmg = 34 + power * 1.85 + (helpersMergedRef.current ? hs.reduce((a, h) => a + h.power * 0.55, 0) : 0);
        const per = totalDmg / Math.max(1, lines);
        for (let i = 0; i < lines; i++) {
          const spread = (i - (lines - 1) / 2) * 9;
          bulletsRef.current.push({
            id: uid(),
            x: originX + spread,
            y,
            vy: -11.2,
            vx: spread * 0.01,
            dmg: per,
            from: 'player',
            color: isVipJet ? vipBulletColor : '#facc15',
            w: isVipJet ? 15 : 12,
            h: isVipJet ? 32 : 28,
            kind: 'gun',
            vip: isVipJet,
          });
        }
        if (helpersMergedRef.current) {
          hs.forEach((h, idx) => {
            const side = idx % 2 === 0 ? -62 : 90;
            const row = Math.floor(idx / 2);
            bulletsRef.current.push({
              id: uid(),
              x: originX + side + (idx % 2 === 0 ? -8 : 8),
              y: playerRef.current.y + 18 + row * 34,
              vy: -10.6,
              vx: 0,
              dmg: 18 + h.power * 0.8,
              from: 'player',
              color: '#fde047',
              w: 10,
              h: 22,
              kind: 'gun',
            });
          });
        }
        startShotSong(Math.max(0.55, set.shotVol ?? set.volume ?? 0.85));
      }

      if (missileRef.current && missileItemRef.current && nowMs - lastMis.current > Math.max(80, missileItemRef.current.fireRate || 120)) {
        lastMis.current = nowMs;
        const mi = missileItemRef.current;
        const count = Math.max(2, Math.min(8, mi.missileBonus || 3));
        for (let i = 0; i < count; i++) {
          bulletsRef.current.push({
            id: uid(),
            x: playerRef.current.x + PW / 2 + (i - count / 2) * 12,
            y: playerRef.current.y,
            vy: -13,
            vx: (i - count / 2) * 0.55,
            dmg: 90 + mi.power * 2,
            from: 'player',
            color: missileSourceRef.current === 'crate' ? '#22c55e' : '#3b82f6',
            w: 16,
            h: 42,
            kind: 'missile',
          });
        }
      }

      const nextBullets: Bullet[] = [];
      for (const b of bulletsRef.current) {
        const nb = { ...b, x: b.x + b.vx * (dt / 16), y: b.y + b.vy * (dt / 16) };
        if (nb.y < -50 || nb.y > H + 50 || nb.x < -50 || nb.x > W + 50) continue;
        if (nb.from === 'player') {
          let hit = false;
          enemiesRef.current = enemiesRef.current.map((e) => {
            if (hit) return e;
            if (nb.x > e.x - 8 && nb.x < e.x + e.w + 8 && nb.y > e.y - 10 && nb.y < e.y + e.h + 6) {
              hit = true;
              const hp = e.hp - nb.dmg;
              if (hp <= 0) {
                boom(e.x + e.w / 2, e.y + e.h / 2, '#fdba74');
                if (set.sfx) {
                  sfxExplode(mode, set.volume, true);
                  playExplodeFx(set.volume, true);
                }
                pendingReward.current.coins += e.reward;
                pendingReward.current.kills += 1;
                return { ...e, hp: 0 };
              }
              return { ...e, hp };
            }
            return e;
          });
          enemiesRef.current = enemiesRef.current.filter((e) => e.hp > 0);
          if (!hit) nextBullets.push(nb);
        } else {
          const p = playerRef.current;
          if (nb.x > p.x + 10 && nb.x < p.x + PW - 10 && nb.y > p.y + 8 && nb.y < p.y + PH - 6) {
            applyDamageToPlayer(nb.dmg);
          } else nextBullets.push(nb);
        }
      }
      bulletsRef.current = nextBullets.slice(-90);

      if (
        !winningLock.current &&
        performance.now() >= stageReadyAt.current &&
        bossOutRef.current &&
        spawnedRef.current >= need &&
        enemiesRef.current.length === 0
      ) {
        winStage();
        return;
      }

      const nextCrates: Crate[] = [];
      for (const c of cratesRef.current) {
        const nc = { ...c, y: c.y + c.vy * (dt / 16) };
        if (nc.y > H + 40) continue;
        const p = playerRef.current;
        if (nc.x + 30 > p.x && nc.x < p.x + PW && nc.y + 30 > p.y && nc.y < p.y + PH) {
          if (c.kind === 'hp') playerRef.current.hp = Math.min(playerRef.current.max, playerRef.current.hp + 45);
          if (c.kind === 'shield') playerRef.current.sh = Math.min(playerRef.current.shm + 60, playerRef.current.sh + 40);
          if (c.kind === 'missile') {
            const originX = playerRef.current.x + PW / 2;
            const originY = playerRef.current.y - 6;
            const fissionColor = '#f43f5e';
            for (let i = 0; i < 5; i++) {
              const spread = (i - 2) * 26;
              bulletsRef.current.push({
                id: uid(),
                x: originX + spread,
                y: originY,
                vy: -13.5,
                vx: spread * 0.02,
                dmg: 150,
                from: 'player',
                color: fissionColor,
                w: 16,
                h: 42,
                kind: 'missile',
              });
            }
            boom(originX, originY, fissionColor);
          }
          if (c.kind === 'helper') {
            setSave((s) => {
              const restore = battleHelpersRef.current.filter((id) => s.owned[id] || (s.consumables[id] || 0) > 0);
              return { ...s, equippedHelpers: restore.length ? restore : s.equippedHelpers };
            });
            helperAbsenceDrop.current = true;
          }
          if (set.sfx) sfxPickup(set.volume, true);
        } else nextCrates.push(nc);
      }
      cratesRef.current = nextCrates;

      particlesRef.current = particlesRef.current
        .map((p) => ({ ...p, x: p.x + p.vx, y: p.y + p.vy, life: p.life - 0.045 }))
        .filter((p) => p.life > 0);

      if (t - lastPaint.current >= 50) {
        lastPaint.current = t;
        setPlayerX(playerRef.current.x);
        setPlayerY(playerRef.current.y);
        setPlayerHp(playerRef.current.hp);
        setShield(playerRef.current.sh);
        setEnemies(enemiesRef.current.slice(0, 20));
        setBullets(bulletsRef.current.slice(0, 80));
        setCrates(cratesRef.current.slice(0, 12));
        setParticles(particlesRef.current.slice(0, 28));
        setSpawned(spawnedRef.current);
        setBossOut(bossOutRef.current);
      }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [screen]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      keys.current[e.key] = true;
    };
    const up = (e: KeyboardEvent) => {
      keys.current[e.key] = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  const VIP_TITLE = 'عضو النخبة VIP';

  const revokeVip = useCallback(() => {
    setSave((s) => {
      if (!s.vip) return s;
      const granted = { ...(s.adminGranted || {}) };
      VIP_JET_IDS.forEach((id) => delete granted[id]);
      let equippedJet = s.equippedJet;
      if (VIP_JET_IDS.includes(equippedJet)) equippedJet = 'jet-1';
      const titles = (s.titles || []).filter((t) => t !== VIP_TITLE);
      const activeTitle = s.activeTitle === VIP_TITLE ? '' : s.activeTitle;
      return { ...s, vip: null, adminGranted: granted, equippedJet, titles, activeTitle };
    });
  }, []);

  useEffect(() => {
    const iv = window.setInterval(() => {
      const s = saveRef.current;
      if (s.vip?.active && s.vip.expireAt <= Date.now()) {
        if (screen === 'game') {
          running.current = false;
          setOverlay('none');
          stopShotSong();
          stopLoop('battle');
        }
        revokeVip();
        setScreen('home');
        setVipExpiredMsg(true);
      }
    }, 1000);
    return () => window.clearInterval(iv);
  }, [screen, revokeVip]);

  const redeemVip = async (code: string): Promise<{ ok: boolean; reason?: string }> => {
    const res = await redeemVipCode(code, saveRef.current.playerId);
    if (!res.ok || !res.expireAt) return { ok: false, reason: res.reason };
    setSave((s) => {
      const granted = { ...s.adminGranted };
      VIP_JET_IDS.forEach((id) => {
        granted[id] = true;
      });
      return {
        ...s,
        vip: { active: true, code: code.trim().toUpperCase(), expireAt: res.expireAt!, startedAt: Date.now(), label: res.label || '' },
        adminGranted: granted,
        titles: (s.titles || []).includes(VIP_TITLE) ? s.titles : [...(s.titles || []), VIP_TITLE],
        activeTitle: VIP_TITLE,
      };
    });
    pushToast('تم تفعيل اشتراك VIP بنجاح!', 'gold');
    return { ok: true };
  };

  const claimDaily = () => {
    const prev = saveRef.current;
    if (!canClaimDaily(prev)) return pushToast('التسجيل اليومي مرة واحدة كل يوم', 'info');
    setSave({ ...prev, coins: prev.coins + DAILY_REWARD, lastDailyAt: Date.now() });
    pushToast(`+${formatCoins(DAILY_REWARD)} عملة من التسجيل اليومي`, 'gold');
  };

  const buy = (id: string, mode: 'once' | 'owned', qty: number) => {
    const item = getItem(id);
    if (!item) return;
    if (item.category === 'vipJets' || item.id.startsWith('vip-')) return pushToast('هذه العناصر تُمنح فقط من الإدارة', 'info');
    const prev = saveRef.current;
    if (mode === 'owned') {
      if (prev.owned[id]) return;
      const cost = offers[id]?.permPrice ?? ownedPrice(item);
      if (prev.coins < cost) return pushToast('رصيد غير كافٍ', 'danger');
      const next: SaveData = { ...prev, coins: prev.coins - cost, owned: { ...prev.owned, [id]: true } };
      if (item.category === 'lines') next.fireLinesOwned += item.fireLines;
      if (item.category === 'craftJets') {
        next.consumables = { ...next.consumables, 'nuke-normal': (next.consumables['nuke-normal'] || 0) + 3, 'mis-1': (next.consumables['mis-1'] || 0) + 8 };
      }
      if (['jets', 'scaryJets', 'craftJets', 'vipJets'].includes(item.category as string)) next.equippedJet = id;
      if (item.category === 'helpers' && !next.equippedHelpers.includes(id)) next.equippedHelpers = [...next.equippedHelpers, id].slice(0, 6);
      setSave(next);
      return pushToast(`تملك دائم: ${item.name}`, 'gold');
    }
    const cost = (offers[id]?.price ?? item.price) * qty;
    if (prev.coins < cost) return pushToast('رصيد غير كافٍ', 'danger');
    if (item.category === 'lines') {
      setSave({ ...prev, coins: prev.coins - cost, fireLinesConsumable: prev.fireLinesConsumable + item.fireLines * qty });
    } else {
      const cat = item.category as string;
      const isJetOrHelp = ['jets', 'scaryJets', 'helpers', 'craftJets', 'vipJets'].includes(cat);
      const add = isJetOrHelp ? qty * 5 : qty;
      const cons = { ...prev.consumables, [id]: (prev.consumables[id] || 0) + add };
      if (cat === 'craftJets') {
        cons['nuke-normal'] = (cons['nuke-normal'] || 0) + 3 * qty;
        cons['mis-1'] = (cons['mis-1'] || 0) + 8 * qty;
      }
      const nextSave = { ...prev, coins: prev.coins - cost, consumables: cons };
      if (['jets', 'scaryJets', 'craftJets', 'vipJets'].includes(cat)) {
        nextSave.equippedJet = id;
      }
      if (cat === 'helpers' && !nextSave.equippedHelpers.includes(id)) {
        nextSave.equippedHelpers = [...nextSave.equippedHelpers, id].slice(0, 6);
      }
      setSave(nextSave);
    }
    sfxClick(prev.settings.volume, prev.settings.sfx);
    pushToast(`شراء ×${qty}: ${item.name}`, 'gold');
  };

  const useNuke = (id?: string) => {
    if (nukeLock.current || overlayRef.current !== 'none') return;
    const prev = saveRef.current;
    const chosen =
      id && getItem(id)
        ? id
        : NUKE_IDS.find((n) => prev.owned[n] || (prev.consumables[n] || 0) > 0) || 'nuke-normal';
    const item = getItem(chosen);
    const owned = !!prev.owned[chosen];
    const stock = prev.consumables[chosen] || 0;
    nukeLock.current = true;
    running.current = false;
    overlayRef.current = 'nuke';
    setOverlay('nuke');
    enemiesRef.current = [];
    bulletsRef.current = [];
    cratesRef.current = [];
    particlesRef.current = [];
    setEnemies([]);
    setBullets([]);
    setCrates([]);
    setParticles([]);
    sfxNuke(prev.settings.volume, prev.settings.sfx);
    playNukeFx(prev.settings.volume, prev.settings.sfx);
    setSave((s) => {
      const cons = { ...s.consumables };
      if (!owned && stock > 0) {
        cons[chosen] = Math.max(0, (cons[chosen] || 0) - 1);
        if (!cons[chosen]) delete cons[chosen];
      }
      const ns = Math.min(s.stage + 1, TOTAL_STAGES);
      const bonus = item && item.power >= 2 ? 90_000 : 35_000;
      return {
        ...s,
        consumables: cons,
        coins: s.coins + bonus + stageClearReward(s.stage),
        stage: ns,
        maxStage: Math.max(s.maxStage, ns),
        nukesUsed: s.nukesUsed + 1,
        wins: s.wins + 1,
      };
    });
    pushToast('تم تدمير كل شيء باستخدام قنبلة نووية', 'danger');
    if (nukeTimer.current) window.clearTimeout(nukeTimer.current);
    nukeTimer.current = window.setTimeout(() => {
      nukeTimer.current = null;
      nukeLock.current = false;
      winningLock.current = false;
      setOverlay('none');
      overlayRef.current = 'none';
      startBattle(saveRef.current.stage);
    }, 2400);
  };

  const useMissile = (id: string) => {
    const prev = saveRef.current;
    const item = getItem(id);
    if (!item) return;
    const owned = !!prev.owned[id];
    const stock = prev.consumables[id] || 0;
    if (!owned && stock <= 0) return pushToast('اشتر الصواريخ أولاً', 'danger');
    if (missileOn) return;
    if (!owned) {
      setSave((s) => {
        const cons = { ...s.consumables };
        cons[id] = Math.max(0, (cons[id] || 0) - 1);
        if (!cons[id]) delete cons[id];
        return { ...s, consumables: cons };
      });
    }
    setMissileItem(item);
    setMissileOn(true);
    missileSourceRef.current = 'shop';
    missileRef.current = true;
    missileItemRef.current = item;
    boom(playerRef.current.x + PW / 2, playerRef.current.y, '#3b82f6');
    pushToast('صواريخ المتجر الزرقاء مفعّلة', 'info');
  };

  const useFeature = (id: string) => {
    const prev = saveRef.current;
    const item = getItem(id);
    if (!item) return;
    const owned = !!prev.owned[id];
    const stock = prev.consumables[id] || 0;
    if (!owned && stock <= 0) return;
    if (!owned) {
      setSave((s) => {
        const cons = { ...s.consumables };
        cons[id] = Math.max(0, (cons[id] || 0) - 1);
        if (!cons[id]) delete cons[id];
        return { ...s, consumables: cons };
      });
    }
    if (item.hpBonus) playerRef.current.hp = Math.min(playerRef.current.max, playerRef.current.hp + 55 + item.hpBonus);
    if (item.shieldBonus) playerRef.current.sh += 45 + item.shieldBonus;
    if (item.fireLines) {
      activeLinesRef.current = Math.min(24, activeLinesRef.current + item.fireLines);
      setActiveLines(activeLinesRef.current);
    }
    if (item.fireRate) setSave((s) => ({ ...s, fireSpeedOwned: s.fireSpeedOwned + 1 }));
    if (item.power) {
      activeLinesRef.current = Math.min(28, activeLinesRef.current + Math.max(1, Math.floor(item.power / 40)));
      setActiveLines(activeLinesRef.current);
    }
    boom(playerRef.current.x + PW / 2, playerRef.current.y, item.color || '#fde68a');
    setPlayerHp(playerRef.current.hp);
    setShield(playerRef.current.sh);
    pushToast(`تم تفعيل ${item.name} بنجاح`, 'gold');
  };

  const consumableBtns = useMemo(() => {
    const ids = [
      ...NUKE_IDS,
      ...Object.keys(save.consumables),
      ...Object.keys(save.owned).filter((k) => k.startsWith('mis-') || k.startsWith('feat-') || k.startsWith('sh-') || k.startsWith('wpn-')),
    ];
    return Array.from(new Set(ids))
      .map((id) => {
        const it = getItem(id);
        if (!it) return null;
        if (!['nukes', 'missiles', 'features', 'shields', 'weapons'].includes(it.category)) return null;
        const owned = !!save.owned[id];
        const stock = save.consumables[id] || 0;
        if (!owned && stock <= 0) return null;
        return { id, label: it.name.split(' ').slice(0, 2).join(' '), stock, owned, img: it.img };
      })
      .filter(Boolean) as { id: string; label: string; stock: number; owned: boolean; img: string }[];
  }, [save]);

  const remainMs = dailyRemainingMs(save);
  void tick;
  void spawned;
  void bossOut;
  void FEATURES;

  const common = {
    save,
    onHome: () => setScreen('home'),
    onGo: (s: Screen) => setScreen(s),
    onSelectStage: (n: number) => {
      setPendingStage(n);
      setScreen('loadout');
    },
    canClaim: canClaimDaily(save),
    remainMs,
    onDaily: claimDaily,
  };

  return (
    <>
      {screen === 'welcome' && <WelcomeScreen onEnter={() => setScreen('home')} />}
      {screen === 'home' && (
        <HomeScreen
          save={save}
          canClaim={canClaimDaily(save)}
          remainMs={remainMs}
          giftAlert={Object.entries(save.adminGifts || {}).some(([k, g]) => !g.activated && !seenGiftIds.includes(k))}
          offerAlert={Object.keys(offers).some((id) => offers[id]?.active && !seenOfferIds.includes(id))}
          onStart={() => {
            setPendingStage(save.stage);
            setScreen('loadout');
          }}
          onDaily={claimDaily}
          onGo={(s) => {
            if (s === 'gifts') {
              const ids = Object.entries(save.adminGifts || {}).filter(([, g]) => !g.activated).map(([k]) => k);
              setSeenGiftIds(ids);
              localStorage.setItem('sky-seen-gifts', JSON.stringify(ids));
            }
            if (s === 'offers') {
              const ids = Object.keys(offers).filter((id) => offers[id]?.active);
              setSeenOfferIds(ids);
              localStorage.setItem('sky-seen-offers', JSON.stringify(ids));
            }
            setScreen(s);
          }}
        />
      )}
      {screen === 'loadout' && (
        <LoadoutScreen
          save={save}
          stage={pendingStage}
          onHome={() => setScreen('home')}
          onConfirm={(jetId, helperIds, helperCount) => {
            setSave((s) => ({ ...s, equippedJet: jetId, equippedHelpers: helperIds, helperCount: helperCount || helperIds.length || 1 }));
            window.setTimeout(() => startBattle(pendingStage), 30);
          }}
        />
      )}
      {screen === 'shop' && (
        <ShopScreen
          save={save}
          onHome={() => setScreen('home')}
          onBuy={buy}
          onEquipJet={(id) => setSave((s) => ({ ...s, equippedJet: id }))}
          onToggleHelper={(id) =>
            setSave((s) => ({
              ...s,
              equippedHelpers: s.equippedHelpers.includes(id) ? s.equippedHelpers.filter((x) => x !== id) : [...s.equippedHelpers, id].slice(0, 4),
            }))
          }
          offers={offers}
        />
      )}
      {screen === 'inventory' && (
        <InventoryScreen
          save={save}
          onHome={() => setScreen('home')}
          onEquipJet={(id) => setSave((s) => ({ ...s, equippedJet: id }))}
          onToggleHelper={(id) =>
            setSave((s) => ({
              ...s,
              equippedHelpers: s.equippedHelpers.includes(id) ? s.equippedHelpers.filter((x) => x !== id) : [...s.equippedHelpers, id].slice(0, 4),
            }))
          }
        />
      )}
      {screen === 'settings' && (
        <SettingsScreen
          save={save}
          onHome={() => setScreen('home')}
          onChange={(st: SettingsData) => {
            setSave((s) => ({ ...s, settings: st }));
            setTrackVolume('home', st.homeVol ?? 0.55);
            setTrackVolume('battle', st.bgVol ?? 0.28);
            setTrackVolume('shot', st.shotVol ?? st.volume ?? 0.7);
          }}
        />
      )}
      {screen === 'stages' && <StagesScreen {...common} />}
      {screen === 'hangar' && <HangarScreen {...common} />}
      {screen === 'helpers' && <HelpersScreen {...common} />}
      {screen === 'arsenal' && <ArsenalScreen {...common} />}
      {screen === 'missions' && <MissionsScreen {...common} />}
      {screen === 'stats' && <StatsScreen {...common} />}
      {screen === 'about' && <AboutScreen {...common} />}
      {screen === 'gifts' && (
        <GiftsScreen
          save={save}
          onHome={() => setScreen('home')}
          onActivate={(giftKey) => {
            setSave((s) => {
              const g = s.adminGifts[giftKey];
              if (!g || g.activated) return s;
              const now = Date.now();
              let expireAt = g.expireAt;
              let roundsLeft = g.roundsLeft;
              if (g.duration === 'hour1') expireAt = now + 60 * 60 * 1000;
              if (g.duration === 'day1') expireAt = now + 24 * 60 * 60 * 1000;
              if (g.duration === 'day2') expireAt = now + 48 * 60 * 60 * 1000;
              if (g.duration === 'round1') roundsLeft = 1;
              if (g.duration === 'round5') roundsLeft = 5;
              const gifts = { ...s.adminGifts };
              delete gifts[giftKey];
              const timed = { ...s.timedItems };
              const cons = { ...s.consumables };
              const owned = { ...s.owned };
              const titles = [...(s.titles || [])];
              const medals = [...(s.medals || [])];
              let helpers = [...s.equippedHelpers];
              let equippedJet = s.equippedJet;
              let coins = s.coins;
              let activeTitle = s.activeTitle;
              if (g.coins) coins += g.coins;
              if (g.title) {
                if (!titles.includes(g.title)) titles.push(g.title);
                activeTitle = g.title;
              }
              if (g.medal && !medals.includes(g.medal)) medals.push(g.medal);
              if (!g.coins && !g.title && !g.medal && g.itemId) {
                const cat = getItem(g.itemId)?.category;
                if (g.duration === 'perm' || (!expireAt && !roundsLeft)) owned[g.itemId] = true;
                else {
                  cons[g.itemId] = (cons[g.itemId] || 0) + Math.max(1, roundsLeft || 1);
                  timed[g.itemId] = { itemId: g.itemId, label: g.label, expireAt, roundsLeft };
                }
                if (cat === 'helpers' && !helpers.includes(g.itemId)) helpers = [...helpers, g.itemId].slice(0, 6);
                if (cat === 'jets' || cat === 'scaryJets' || cat === 'craftJets' || cat === 'vipJets') equippedJet = g.itemId;
              }
              return {
                ...s,
                coins,
                titles,
                medals,
                activeTitle,
                equippedJet,
                equippedHelpers: helpers,
                adminGifts: gifts,
                timedItems: timed,
                consumables: cons,
                owned,
                adminGranted: g.itemId && !g.coins ? { ...s.adminGranted, [g.itemId]: true } : s.adminGranted,
              };
            });
            pushToast('تم تفعيل هدية الإدارة', 'gold');
          }}
        />
      )}
      {screen === 'offers' && (
        <OffersScreen
          save={save}
          onHome={() => setScreen('home')}
          onBuy={(id, mode, qty) => buy(id, mode, qty)}
          onMarkBought={(id) => setSave((s) => ({ ...s, offerBought: { ...(s.offerBought || {}), [id]: true } }))}
        />
      )}
      {screen === 'famous' && <FamousScreen onHome={() => setScreen('home')} />}
      {screen === 'vip' && (
        <VipScreen save={save} onHome={() => setScreen('home')} onRedeem={(code) => redeemVip(code)} />
      )}
      {screen === 'profile' && (
        <ProfileScreen
          save={save}
          onHome={() => setScreen('home')}
          onRename={(name) => setSave((s) => ({ ...s, playerName: name }))}
        />
      )}
      {screen === 'admin' && (
        adminOk ? (
          <AdminPanel onHome={() => setScreen('home')} extra={<><AdminVipPanel /><AdminOffersPanel /><AdminFamousPanel /></>} />
        ) : (
          <AdminGate onHome={() => setScreen('home')} onOpen={() => setAdminOk(true)} />
        )
      )}
      {screen === 'contact' && <ContactScreen {...common} />}
      {screen === 'daily' && <DailyScreen {...common} />}
      {screen === 'intel' && <IntelScreen {...common} />}
      {screen === 'game' && (
        <GamePlay
          save={save}
          playerX={playerX}
          playerY={playerY}
          playerHp={playerHp}
          playerMaxHp={playerMaxHp}
          shield={shield}
          shieldMax={Math.max(shieldMax, shield)}
          enemies={enemies}
          bullets={bullets}
          crates={crates}
          particles={particles}
          overlay={overlay}
          fireLines={activeLines}
          fireSpeed={save.fireSpeedOwned}
          helpersMerged={helpersMerged}
          missileActive={missileOn}
          fps={fps}
          consumableBtns={consumableBtns}
          jetImg={jet?.img || '/images/sprite-player-1.jpg'}
          helperImgs={helpersMerged ? helpers.slice(0, save.helperCount || 6).map((h) => h.img || h.id) : []}
          helperVip={helpersMerged ? helpers.slice(0, save.helperCount || 6).map((h) => h.id.startsWith('vip-') || !!save.adminGranted?.[h.id]) : []}
          jetVip={save.equippedJet.startsWith('vip-') || !!save.adminGranted?.[save.equippedJet]}
          onHome={() => {
            running.current = false;
            setOverlay('none');
            stopShotSong();
            stopLoop('battle');
            setScreen('home');
          }}
          onPointer={(x, y) => {
            pointer.current = { x, y };
          }}
          onNuke={() => useNuke()}
          onMissile={() => {}}
          onToggleHelpers={() => setHelpersMerged((v) => !v)}
          onToggleAuto={() =>
            setSave((s) => ({ ...s, settings: { ...s.settings, autoFire: !s.settings.autoFire } }))
          }
          onUse={(id) => {
            const it = getItem(id);
            if (!it) return;
            if (it.category === 'nukes') useNuke(id);
            else if (it.category === 'missiles') useMissile(id);
            else useFeature(id);
          }}
          onLinesChange={(n) => {
            const v = clamp(n, 1, maxLinesPool);
            activeLinesRef.current = v;
            setActiveLines(v);
          }}
          onSpeedChange={(n) => {
            setSave((s) => ({ ...s, fireSpeedOwned: clamp(n, 0.6, 3) }));
          }}
          onVol={(v) => {
            setSave((s) => ({ ...s, settings: { ...s.settings, volume: clamp(v, 0, 1), shotVol: clamp(v, 0, 1) } }));
          }}
          onShotVol={(v) => {
            const nv = clamp(v, 0, 1);
            setTrackVolume('shot', nv);
            setSave((s) => ({ ...s, settings: { ...s.settings, shotVol: nv, volume: nv } }));
          }}
          onBgVol={(v) => {
            const nv = clamp(v, 0, 1);
            setTrackVolume('battle', Math.max(0.08, Math.min(0.35, nv || 0.18)));
            playLoop('battle', Math.max(0.08, Math.min(0.35, nv || 0.18)));
            setSave((s) => ({ ...s, settings: { ...s.settings, bgVol: nv } }));
          }}
          onContinue={() => {
            overlayRef.current = 'none';
            setOverlay('none');
            running.current = false;
            winningLock.current = false;
            nukeLock.current = false;
            const next = saveRef.current.stage;
            window.setTimeout(() => startBattle(next), 60);
          }}
        />
      )}

      <div className="pointer-events-none fixed inset-x-0 top-3 z-[90] mx-auto flex w-full max-w-md flex-col gap-2 px-4" dir="rtl">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`rounded-xl border px-4 py-2 text-center text-sm font-bold backdrop-blur ${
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

      {vipExpiredMsg && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4" dir="rtl">
          <div className="w-full max-w-sm rounded-3xl border border-amber-300/40 bg-gradient-to-b from-amber-500/10 to-[#0d0906] p-6 text-center">
            <p className="text-2xl font-black text-amber-200">انتهى اشتراك VIP</p>
            <p className="mt-2 text-sm text-zinc-300">انتهت مدة اشتراك VIP وتم سحب جميع المميزات الحصرية تلقائياً. يمكنك تفعيل كود جديد في أي وقت.</p>
            <button
              type="button"
              onClick={() => setVipExpiredMsg(false)}
              className="mt-4 w-full rounded-xl bg-amber-400 py-2.5 font-black text-black"
            >
              حسناً
            </button>
          </div>
        </div>
      )}
    </>
  );
}
