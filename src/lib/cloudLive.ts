export type GrantDuration = 'perm' | 'round1' | 'round5' | 'hour1' | 'day1' | 'day2';

export type CloudGrant = {
  gid: string;
  coins?: number;
  itemId?: string;
  owned?: boolean;
  duration?: GrantDuration;
  expireAt?: number;
  roundsLeft?: number;
  title?: string;
  medal?: string;
  ts: number;
};

export type CloudUser = {
  id: string;
  name: string;
  coins: number;
  stage: number;
  wins: number;
  losses: number;
  updatedAt: number;
  lastSeen: number;
  grants: CloudGrant[];
  titles?: string[];
  medals?: string[];
  activeTitle?: string;
  jets?: string[];
  helpers?: string[];
  features?: string[];
  combatPower?: number;
};

export type CloudOffer = {
  itemId: string;
  name: string;
  price: number;
  permPrice: number;
  oldPrice: number;
  oldPermPrice: number;
  active: boolean;
  stock?: number;
};

export type FamousUser = {
  id: string;
  name: string;
  playerId: string;
  image: string;
  publishedAt: number;
};

export type VipDuration = 'min1' | 'min2' | 'hour1' | 'day1' | 'week1' | 'month1';

export type VipCodeRecord = {
  code: string;
  durationMs: number;
  label: string;
  createdAt: number;
  used: boolean;
  usedBy?: string;
  usedAt?: number;
  expireAt?: number;
};

export const VIP_DURATIONS: { value: VipDuration; label: string; ms: number }[] = [
  { value: 'min1', label: 'دقيقة واحدة', ms: 60 * 1000 },
  { value: 'min2', label: 'دقيقتان', ms: 2 * 60 * 1000 },
  { value: 'hour1', label: 'ساعة واحدة', ms: 60 * 60 * 1000 },
  { value: 'day1', label: 'يوم واحد', ms: 24 * 60 * 60 * 1000 },
  { value: 'week1', label: 'أسبوع واحد', ms: 7 * 24 * 60 * 60 * 1000 },
  { value: 'month1', label: 'شهر واحد', ms: 30 * 24 * 60 * 60 * 1000 },
];

type UsersDB = { users: Record<string, CloudUser>; pending: Record<string, CloudGrant[]> };
type OffersDB = { offers: Record<string, CloudOffer> };
type FamousDB = { famous: FamousUser[]; vipCodes?: Record<string, VipCodeRecord> };

const USERS = '019fc34f-6e67-7acf-8ff8-0d247423ab96';
const OFFERS = '019fc34f-6fa1-7620-a056-d0033ef6e154';
const FAMOUS = '019fc34f-7147-7f1e-8f68-3009ba09ca12';
const API = 'https://jsonblob.com/api/jsonBlob';

function url(id: string) {
  return `${API}/${id}`;
}

export function normalizeId(raw: string): string {
  const compact = (raw || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!compact) return '';
  const body = compact.startsWith('SW') ? compact.slice(2) : compact;
  return `SW-${body}`;
}

export function durationMeta(d: GrantDuration): { expireAt?: number; roundsLeft?: number; label: string; owned: boolean } {
  const now = Date.now();
  if (d === 'perm') return { owned: true, label: 'دائم' };
  if (d === 'round1') return { owned: false, roundsLeft: 1, label: 'جولة واحدة' };
  if (d === 'round5') return { owned: false, roundsLeft: 5, label: '5 جولات' };
  if (d === 'hour1') return { owned: false, expireAt: now + 60 * 60 * 1000, label: 'ساعة واحدة' };
  if (d === 'day1') return { owned: false, expireAt: now + 24 * 60 * 60 * 1000, label: 'يوم واحد' };
  return { owned: false, expireAt: now + 2 * 24 * 60 * 60 * 1000, label: 'يومان' };
}

export function formatExpire(expireAt?: number, roundsLeft?: number): string {
  if (typeof roundsLeft === 'number') return `${roundsLeft} جولة متبقية`;
  if (!expireAt) return 'دائم';
  const ms = expireAt - Date.now();
  if (ms <= 0) return 'منتهية';
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  if (h >= 24) return `${Math.floor(h / 24)}ي ${h % 24}س`;
  if (h > 0) return `${h}س ${m}د`;
  return `${m}د`;
}

function mergeGrants(a: CloudGrant[] = [], b: CloudGrant[] = []): CloudGrant[] {
  const map = new Map<string, CloudGrant>();
  [...a, ...b].forEach((g) => {
    if (g?.gid) map.set(g.gid, g);
  });
  return Array.from(map.values()).sort((x, y) => (x.ts || 0) - (y.ts || 0));
}

function lsKey(id: string) {
  return `sky-live-${id}`;
}

function mergeFamousLists(a: FamousUser[] = [], b: FamousUser[] = []): FamousUser[] {
  const map = new Map<string, FamousUser>();
  [...a, ...b].forEach((u) => {
    const key = u.id || u.playerId;
    if (!key) return;
    const prev = map.get(key);
    if (!prev || (u.publishedAt || 0) >= (prev.publishedAt || 0)) map.set(key, u);
    if (u.playerId) {
      const p = map.get(u.playerId);
      if (!p || (u.publishedAt || 0) >= (p.publishedAt || 0)) map.set(u.playerId, u);
    }
  });
  const uniq = new Map<string, FamousUser>();
  Array.from(map.values()).forEach((u) => uniq.set(u.id || u.playerId, u));
  return Array.from(uniq.values()).sort((x, y) => (y.publishedAt || 0) - (x.publishedAt || 0));
}

function readBackup<T>(id: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(lsKey(id));
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeBackup(id: string, data: unknown) {
  try {
    localStorage.setItem(lsKey(id), JSON.stringify(data));
  } catch {
    /* ignore */
  }
}

async function getJson<T>(id: string, fallback: T): Promise<T> {
  for (let i = 0; i < 5; i++) {
    try {
      const res = await fetch(`${url(id)}?t=${Date.now()}`, { cache: 'no-store', mode: 'cors' });
      if (!res.ok) continue;
      const data = (await res.json()) as T;
      if (data && typeof data === 'object') {
        writeBackup(id, data);
        return data;
      }
    } catch {
      /* retry */
    }
  }
  return readBackup(id, fallback);
}

async function putJson(id: string, data: unknown): Promise<boolean> {
  writeBackup(id, data);
  for (let i = 0; i < 5; i++) {
    try {
      const res = await fetch(url(id), {
        method: 'PUT',
        mode: 'cors',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'Cache-Control': 'no-cache' },
        body: JSON.stringify(data),
      });
      if (res.ok || res.status === 200 || res.status === 201) return true;
    } catch {
      /* retry */
    }
  }
  return false;
}

let chain: Promise<void> = Promise.resolve();
function enqueue<T>(fn: () => Promise<T>): Promise<T> {
  const run = chain.then(fn, fn);
  chain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function findKey(users: Record<string, CloudUser>, pending: Record<string, CloudGrant[]>, nid: string): string {
  const compact = nid.replace(/[^A-Z0-9]/g, '');
  const keys = Array.from(new Set([...Object.keys(users || {}), ...Object.keys(pending || {})]));
  return keys.find((k) => k === nid) || keys.find((k) => k.replace(/[^A-Z0-9]/g, '') === compact) || nid;
}

export async function syncUser(user: Omit<CloudUser, 'grants'>): Promise<CloudUser> {
  const nid = normalizeId(user.id);
  let merged: CloudUser = { ...user, id: nid, grants: [], updatedAt: Date.now(), lastSeen: Date.now() };
  await enqueue(async () => {
    for (let attempt = 0; attempt < 5; attempt++) {
      const db = await getJson<UsersDB>(USERS, { users: {}, pending: {} });
      db.users = db.users || {};
      db.pending = db.pending || {};
      const key = findKey(db.users, db.pending, nid);
      const prev = db.users[key];
      const pending = db.pending[key] || db.pending[nid] || [];
      merged = {
        ...prev,
        ...user,
        id: nid,
        updatedAt: Date.now(),
        lastSeen: Date.now(),
        grants: mergeGrants(prev?.grants || [], pending).slice(-80),
        titles: user.titles || prev?.titles || [],
        medals: user.medals || prev?.medals || [],
        activeTitle: user.activeTitle || prev?.activeTitle || '',
        jets: user.jets || prev?.jets || [],
        helpers: user.helpers || prev?.helpers || [],
        features: user.features || prev?.features || [],
        combatPower: user.combatPower ?? prev?.combatPower ?? 0,
      };
      db.users[nid] = merged;
      if (key !== nid) delete db.users[key];
      delete db.pending[nid];
      delete db.pending[key];
      if (await putJson(USERS, db)) return;
    }
  });
  return merged;
}

export async function fetchUsers(): Promise<CloudUser[]> {
  const db = await getJson<UsersDB>(USERS, { users: {}, pending: {} });
  return Object.values(db.users || {}).sort((a, b) => (b.lastSeen || 0) - (a.lastSeen || 0));
}

export async function fetchUser(id: string): Promise<CloudUser | null> {
  const nid = normalizeId(id);
  if (!nid) return null;
  const db = await getJson<UsersDB>(USERS, { users: {}, pending: {} });
  const key = findKey(db.users || {}, db.pending || {}, nid);
  if (db.users?.[key]) return { ...db.users[key], id: db.users[key].id || key };
  if (db.users?.[nid]) return db.users[nid];
  const pending = db.pending?.[key] || db.pending?.[nid];
  if (pending?.length) {
    return {
      id: nid,
      name: 'بانتظار دخول اللاعب',
      coins: 0,
      stage: 1,
      wins: 0,
      losses: 0,
      updatedAt: Date.now(),
      lastSeen: 0,
      grants: pending,
    };
  }
  return null;
}

export async function grantToUser(
  id: string,
  grant: { coins?: number; itemId?: string; owned?: boolean; duration?: GrantDuration; title?: string; medal?: string },
): Promise<boolean> {
  const nid = normalizeId(id);
  if (!nid) return false;
  const duration: GrantDuration = grant.duration || (grant.owned ? 'perm' : grant.itemId ? 'round5' : 'perm');
  const meta = durationMeta(duration);
  const full: CloudGrant = {
    gid: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    ts: Date.now(),
    coins: grant.coins,
    itemId: grant.itemId,
    owned: meta.owned,
    duration,
    expireAt: meta.expireAt,
    roundsLeft: meta.roundsLeft,
    title: grant.title?.trim() || undefined,
    medal: grant.medal?.trim() || undefined,
  };
  let ok = false;
  await enqueue(async () => {
    for (let attempt = 0; attempt < 5; attempt++) {
      const db = await getJson<UsersDB>(USERS, { users: {}, pending: {} });
      db.users = db.users || {};
      db.pending = db.pending || {};
      const key = findKey(db.users, db.pending, nid);
      const existing = db.users[key] || db.users[nid];
      if (existing) {
        existing.id = nid;
        existing.grants = mergeGrants(existing.grants || [], [full]);
        existing.updatedAt = Date.now();
        db.users[nid] = existing;
        if (key !== nid) delete db.users[key];
      } else {
        db.users[nid] = {
          id: nid,
          name: nid,
          coins: 0,
          stage: 1,
          wins: 0,
          losses: 0,
          updatedAt: Date.now(),
          lastSeen: 0,
          grants: [full],
        };
      }
      ok = await putJson(USERS, db);
      if (ok) return;
    }
  });
  return ok;
}

export function makePlayerId(): string {
  const part = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `SW-${part}`;
}

export async function fetchOffers(): Promise<Record<string, CloudOffer>> {
  const db = await getJson<OffersDB>(OFFERS, { offers: {} });
  return db.offers || {};
}

export async function saveOffer(offer: CloudOffer): Promise<boolean> {
  let ok = false;
  await enqueue(async () => {
    const db = await getJson<OffersDB>(OFFERS, { offers: {} });
    db.offers = db.offers || {};
    db.offers[offer.itemId] = { ...offer, active: true };
    ok = await putJson(OFFERS, db);
  });
  return ok;
}

export async function clearOffer(itemId: string): Promise<boolean> {
  let ok = false;
  await enqueue(async () => {
    const db = await getJson<OffersDB>(OFFERS, { offers: {} });
    if (db.offers) delete db.offers[itemId];
    ok = await putJson(OFFERS, db);
  });
  return ok;
}

export async function fetchFamous(): Promise<FamousUser[]> {
  const db = await getJson<FamousDB>(FAMOUS, { famous: [] });
  return [...(db.famous || [])].sort((a, b) => (b.publishedAt || 0) - (a.publishedAt || 0));
}

export async function publishFamous(entry: Omit<FamousUser, 'id' | 'publishedAt'> & { id?: string }): Promise<boolean> {
  let ok = false;
  await enqueue(async () => {
    const db = await getJson<FamousDB>(FAMOUS, { famous: [] });
    const item: FamousUser = {
      id: entry.id || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      name: (entry.name || '').trim() || 'لاعب',
      playerId: normalizeId(entry.playerId),
      image: entry.image,
      publishedAt: Date.now(),
    };
    const list = [...(db.famous || [])];
    const idx = list.findIndex((x) => x.playerId && x.playerId === item.playerId);
    if (idx >= 0) list[idx] = { ...list[idx], ...item, id: list[idx].id || item.id };
    else list.unshift(item);
    db.famous = list;
    ok = await putJson(FAMOUS, db);
  });
  return ok;
}

export async function deleteFamous(id: string): Promise<boolean> {
  let ok = false;
  await enqueue(async () => {
    const db = await getJson<FamousDB>(FAMOUS, { famous: [] });
    db.famous = (db.famous || []).filter((x) => x.id !== id && x.playerId !== id);
    ok = await putJson(FAMOUS, db);
  });
  return ok;
}

export async function consumeOffer(itemId: string, qty = 1): Promise<boolean> {
  let ok = false;
  await enqueue(async () => {
    const db = await getJson<OffersDB>(OFFERS, { offers: {} });
    const offer = db.offers?.[itemId];
    if (!offer || !offer.active) return;
    if (typeof offer.stock === 'number') {
      offer.stock = Math.max(0, offer.stock - qty);
      if (offer.stock <= 0) delete db.offers![itemId];
      else db.offers![itemId] = offer;
    }
    ok = await putJson(OFFERS, db);
  });
  return ok;
}

export function normalizeVipCode(raw: string): string {
  const compact = (raw || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!compact) return '';
  const body = compact.startsWith('VIP') ? compact.slice(3) : compact;
  if (body.length === 8) return `VIP-${body.slice(0, 4)}-${body.slice(4)}`;
  return `VIP-${body}`;
}

async function vipApi<T>(payload: Record<string, unknown> | null): Promise<T | null> {
  for (let i = 0; i < 3; i++) {
    try {
      const res = payload
        ? await fetch('/api/vip', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          })
        : await fetch('/api/vip', { cache: 'no-store' });
      if (!res.ok) continue;
      return (await res.json()) as T;
    } catch {
      /* retry */
    }
  }
  return null;
}

export async function generateVipCode(duration: VipDuration): Promise<VipCodeRecord | null> {
  const data = await vipApi<{ record?: VipCodeRecord }>({ action: 'generate', duration });
  return data?.record || null;
}

export async function fetchVipCodes(): Promise<VipCodeRecord[]> {
  const data = await vipApi<{ codes?: VipCodeRecord[] }>(null);
  return data?.codes || [];
}

export async function deleteVipCode(code: string): Promise<boolean> {
  const data = await vipApi<{ ok?: boolean }>({ action: 'delete', code });
  return !!data?.ok;
}

export async function redeemVipCode(
  rawCode: string,
  playerId: string,
): Promise<{ ok: boolean; expireAt?: number; label?: string; reason?: 'empty' | 'not_found' | 'used' | 'network' }> {
  const code = normalizeVipCode(rawCode);
  if (!code) return { ok: false, reason: 'empty' };
  const data = await vipApi<{ ok: boolean; expireAt?: number; label?: string; reason?: 'not_found' | 'used' }>({
    action: 'redeem',
    code,
    playerId,
  });
  if (!data) return { ok: false, reason: 'network' };
  return data;
}
