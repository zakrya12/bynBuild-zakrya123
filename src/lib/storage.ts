import type { SaveData, SettingsData } from './types';
import { makePlayerId } from './cloudLive';
import { VIP_EXCLUSIVE_IDS } from './catalog';

export const STORAGE_KEY = 'sky-war-save-v7';
export const STARTING_COINS = 5_000_000;
export const DAILY_REWARD = 1_000_000;
export const DAILY_COOLDOWN_MS = 24 * 60 * 60 * 1000;

export const defaultSettings = (): SettingsData => ({
  sfx: true,
  music: true,
  volume: 0.7,
  shotVol: 0.7,
  bgVol: 0.28,
  homeVol: 0.55,
  language: 'ar',
  shake: true,
  particles: true,
  damageNumbers: true,
  autoFire: true,
  lowPerf: false,
  showFps: false,
  leftHanded: false,
  bigButtons: false,
  nightMode: true,
  hitFlash: true,
});

const defaultSave = (): SaveData => ({
  coins: STARTING_COINS,
  stage: 1,
  maxStage: 1,
  lastDailyAt: null,
  initialized: true,
  consumables: {},
  owned: { 'jet-1': true, 'help-1': true },
  equippedJet: 'jet-1',
  equippedHelpers: ['help-1'],
  equippedWeapon: null,
  fireLinesOwned: 0,
  fireLinesConsumable: 0,
  fireSpeedOwned: 1,
  settings: defaultSettings(),
  missionsClaimed: {},
  wins: 0,
  losses: 0,
  nukesUsed: 0,
  enemiesDestroyed: 0,
  playerId: makePlayerId(),
  playerName: 'طيار الحكومة',
  appliedGrants: [],
  timedItems: {},
  adminGranted: {},
  crateMissiles: 0,
  titles: [],
  medals: [],
  activeTitle: '',
  adminGifts: {},
  helperCount: 6,
  offerBought: {},
  vip: null,
});

export const VIP_JET_IDS = VIP_EXCLUSIVE_IDS;

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(`${STORAGE_KEY}-bak`);
    if (!raw) {
      const fresh = defaultSave();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      return fresh;
    }
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const base = defaultSave();
    const vipStillActive = !!(parsed.vip && parsed.vip.active && parsed.vip.expireAt > Date.now());
    const adminGranted = { ...(parsed.adminGranted || {}) };
    let equippedJet = parsed.equippedJet || base.equippedJet;
    if (!vipStillActive) {
      VIP_JET_IDS.forEach((id) => delete adminGranted[id]);
      if (VIP_JET_IDS.includes(equippedJet)) equippedJet = 'jet-1';
    }
    return {
      ...base,
      ...parsed,
      coins: typeof parsed.coins === 'number' ? parsed.coins : STARTING_COINS,
      consumables: parsed.consumables ?? {},
      owned: { 'jet-1': true, 'help-1': true, ...(parsed.owned ?? {}) },
      equippedHelpers: parsed.equippedHelpers && parsed.equippedHelpers.length ? parsed.equippedHelpers : ['help-1'],
      settings: { ...base.settings, ...(parsed.settings ?? {}) },
      missionsClaimed: parsed.missionsClaimed ?? {},
      playerId: parsed.playerId || makePlayerId(),
      playerName: parsed.playerName || 'طيار الحكومة',
      appliedGrants: parsed.appliedGrants || [],
      timedItems: parsed.timedItems || {},
      adminGranted,
      equippedJet,
      crateMissiles: typeof parsed.crateMissiles === 'number' ? parsed.crateMissiles : 0,
      titles: parsed.titles || [],
      medals: parsed.medals || [],
      activeTitle: parsed.activeTitle || '',
      adminGifts: parsed.adminGifts || {},
      helperCount: typeof parsed.helperCount === 'number' ? parsed.helperCount : 6,
      offerBought: parsed.offerBought || {},
      vip: parsed.vip && parsed.vip.active && parsed.vip.expireAt > Date.now() ? parsed.vip : null,
      initialized: true,
    };
  } catch {
    return defaultSave();
  }
}

export function persistSave(save: SaveData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    localStorage.setItem(`${STORAGE_KEY}-bak`, JSON.stringify(save));
  } catch {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    } catch {
      /* ignore */
    }
  }
}

function dayStamp(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

export function canClaimDaily(save: SaveData): boolean {
  if (!save.lastDailyAt) return true;
  return dayStamp(save.lastDailyAt) !== dayStamp(Date.now());
}

export function dailyRemainingMs(save: SaveData): number {
  if (!save.lastDailyAt) return 0;
  if (canClaimDaily(save)) return 0;
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime();
  return Math.max(0, next - Date.now());
}
