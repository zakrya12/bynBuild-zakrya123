export type Screen =
  | 'welcome'
  | 'home'
  | 'game'
  | 'shop'
  | 'inventory'
  | 'settings'
  | 'stages'
  | 'hangar'
  | 'helpers'
  | 'arsenal'
  | 'missions'
  | 'stats'
  | 'about'
  | 'daily'
  | 'intel'
  | 'loadout'
  | 'contact'
  | 'profile'
  | 'admin'
  | 'gifts'
  | 'offers'
  | 'famous'
  | 'vip';

export type ShopCategory =
  | 'jets'
  | 'scaryJets'
  | 'craftJets'
  | 'vipJets'
  | 'helpers'
  | 'nukes'
  | 'missiles'
  | 'lines'
  | 'weapons'
  | 'features'
  | 'shields';

export type CrateKind = 'hp' | 'shield' | 'missile' | 'helper';

export type Enemy = {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  maxHp: number;
  speed: number;
  vx: number;
  damage: number;
  fireCd: number;
  fireEvery: number;
  img: string;
  isBoss: boolean;
  reward: number;
};

export type Bullet = {
  id: string;
  x: number;
  y: number;
  vy: number;
  vx: number;
  dmg: number;
  from: 'player' | 'enemy';
  color: string;
  w: number;
  h: number;
  kind: 'gun' | 'missile';
  vip?: boolean;
};

export type Crate = {
  id: string;
  x: number;
  y: number;
  kind: CrateKind;
  vy: number;
};

export type Particle = {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
};

export type CatalogItem = {
  id: string;
  name: string;
  desc: string;
  category: ShopCategory;
  price: number;
  img: string;
  power: number;
  fireLines: number;
  fireRate: number;
  hpBonus: number;
  shieldBonus: number;
  missileBonus: number;
  color: string;
  rarity: string;
  permPrice?: number;
};

export type SettingsData = {
  sfx: boolean;
  music: boolean;
  volume: number;
  shotVol: number;
  bgVol: number;
  homeVol: number;
  language: 'ar' | 'en';
  shake: boolean;
  particles: boolean;
  damageNumbers: boolean;
  autoFire: boolean;
  lowPerf: boolean;
  showFps: boolean;
  leftHanded: boolean;
  bigButtons: boolean;
  nightMode: boolean;
  hitFlash: boolean;
};

export type SaveData = {
  coins: number;
  stage: number;
  maxStage: number;
  lastDailyAt: number | null;
  initialized: boolean;
  consumables: Record<string, number>;
  owned: Record<string, boolean>;
  equippedJet: string;
  equippedHelpers: string[];
  equippedWeapon: string | null;
  fireLinesOwned: number;
  fireLinesConsumable: number;
  fireSpeedOwned: number;
  settings: SettingsData;
  missionsClaimed: Record<string, boolean>;
  wins: number;
  losses: number;
  nukesUsed: number;
  enemiesDestroyed: number;
  playerId: string;
  playerName: string;
  appliedGrants: string[];
  timedItems: Record<string, { expireAt?: number; roundsLeft?: number; label: string; itemId: string }>;
  adminGranted: Record<string, boolean>;
  crateMissiles: number;
  titles: string[];
  medals: string[];
  activeTitle: string;
  adminGifts: Record<string, AdminGift>;
  helperCount: number;
  offerBought: Record<string, boolean>;
  vip: VipState | null;
};

export type VipState = {
  active: boolean;
  code: string;
  expireAt: number;
  startedAt: number;
  label: string;
};

export type AdminGift = {
  itemId: string;
  label: string;
  expireAt?: number;
  roundsLeft?: number;
  duration?: string;
  activated: boolean;
  startedAt?: number;
  coins?: number;
  title?: string;
  medal?: string;
};

export type Toast = {
  id: number;
  text: string;
  tone: 'gold' | 'danger' | 'info';
};

export type OverlayKind = 'none' | 'win' | 'lose' | 'nuke';
