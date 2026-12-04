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

type UsersDB = { users: Record<string, CloudUser>; pending: Record<string, CloudGrant[]> };
type OffersDB = { offers: Record<string, CloudOffer> };
type FamousDB = { famous: FamousUser[] };

const USERS_BLOB = '019fc34f-6e67-7acf-8ff8-0d247423ab96';
const OFFERS_BLOB = '019fc34f-6fa1-7620-a056-d0033ef6e154';
const FAMOUS_BLOB = '019fc34f-7147-7f1e-8f68-3009ba09ca12';

function blobUrl(id: string): string {
  return `https://jsonblob.com/api/jsonBlob/${id}`;
}

export function normalizeId(raw: string): string {
  return (raw || '').trim().toUpperCase().replace(/\s+/g, '');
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

const cache: Record<string, unknown> = {};
const LS = (id: string) => `sky-cloud-${id}`;

function readLocal<T>(id: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(LS(id));
    if (!raw) return (cache[id] as T) || fallback;
    const data = JSON.parse(raw) as T;
    cache[id] = data;
    return data;
  } catch {
    return (cache[id] as T) || fallback;
  }
}

function writeLocal(id: string, data: unknown) {
  cache[id] = data;
  try {
    localStorage.setItem(LS(id), JSON.stringify(data));
  } catch {
    /* ignore quota */
  }
  try {
    localStorage.setItem('sky-cloud-bump', String(Date.now()));
  } catch {
    /* ignore */
  }
}

async function getJson<T>(id: string, fallback: T): Promise<T> {
  for (let i = 0; i < 3; i++) {
    try {
      const res = await fetch(blobUrl(id), { cache: 'no-store', mode: 'cors' });
      if (!res.ok) continue;
      const data = (await res.json()) as T;
      if (data) {
        writeLocal(id, data);
        return data;
      }
    } catch {
      /* retry */
    }
  }
  return readLocal(id, fallback);
}

async function putJson(id: string, data: unknown): Promise<boolean> {
  writeLocal(id, data);
  for (let i = 0; i < 3; i++) {
    try {
      const res = await fetch(blobUrl(id), {
        method: 'PUT',
        mode: 'cors',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) return true;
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

export async function syncUser(user: Omit<CloudUser, 'grants'>): Promise<CloudUser> {
  const nid = normalizeId(user.id);
  let merged: CloudUser = {
    ...user,
    id: nid,
    grants: [],
    updatedAt: Date.now(),
    lastSeen: Date.now(),
  };
  await enqueue(async () => {
    const db = await getJson<UsersDB>(USERS_BLOB, { users: {}, pending: {} });
    const prev = db.users[nid];
    const pending = db.pending[nid] || [];
    merged = {
      ...prev,
      ...user,
      id: nid,
      updatedAt: Date.now(),
      lastSeen: Date.now(),
      grants: mergeGrants(prev?.grants || [], pending),
      titles: user.titles || prev?.titles || [],
      medals: user.medals || prev?.medals || [],
      activeTitle: user.activeTitle || prev?.activeTitle || '',
      jets: user.jets || prev?.jets || [],
      helpers: user.helpers || prev?.helpers || [],
      features: user.features || prev?.features || [],
      combatPower: user.combatPower ?? prev?.combatPower ?? 0,
    };
    db.users[nid] = merged;
    delete db.pending[nid];
    await putJson(USERS_BLOB, db);
  });
  return merged;
}

export async function fetchUsers(): Promise<CloudUser[]> {
  const db = await getJson<UsersDB>(USERS_BLOB, { users: {}, pending: {} });
  return Object.values(db.users || {}).sort((a, b) => (b.lastSeen || 0) - (a.lastSeen || 0));
}

export async function fetchUser(id: string): Promise<CloudUser | null> {
  const nid = normalizeId(id).replace(/^SW-?/, 'SW-');
  if (!nid) return null;
  const db = await getJson<UsersDB>(USERS_BLOB, { users: {}, pending: {} });
  const users = Object.values(db.users || {});
  const exact =
    db.users[nid] ||
    db.users[normalizeId(id)] ||
    users.find((u) => normalizeId(u.id) === nid || normalizeId(u.id) === normalizeId(id));
  if (exact) return exact;
  const compact = nid.replace(/[^A-Z0-9]/g, '');
  const loose = users.find((u) => {
    const uid = normalizeId(u.id);
    const uc = uid.replace(/[^A-Z0-9]/g, '');
    return uid === nid || uc === compact || uid.includes(nid) || nid.includes(uid) || uc.includes(compact) || compact.includes(uc);
  });
  if (loose) return loose;
  if (db.pending[nid]?.length) {
    return {
      id: nid,
      name: 'بانتظار دخول اللاعب',
      coins: 0,
      stage: 1,
      wins: 0,
      losses: 0,
      updatedAt: Date.now(),
      lastSeen: 0,
      grants: db.pending[nid],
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
  await enqueue(async () => {
    const db = await getJson<UsersDB>(USERS_BLOB, { users: {}, pending: {} });
    if (db.users[nid]) {
      db.users[nid] = {
        ...db.users[nid],
        grants: mergeGrants(db.users[nid].grants || [], [full]),
        updatedAt: Date.now(),
      };
    } else {
      db.pending[nid] = mergeGrants(db.pending[nid] || [], [full]);
    }
    await putJson(USERS_BLOB, db);
  });
  return true;
}

export function makePlayerId(): string {
  const part = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `SW-${part}`;
}

export async function fetchOffers(): Promise<Record<string, CloudOffer>> {
  const db = await getJson<OffersDB>(OFFERS_BLOB, { offers: {} });
  return db.offers || {};
}

export async function saveOffer(offer: CloudOffer): Promise<boolean> {
  let ok = false;
  await enqueue(async () => {
    const db = await getJson<OffersDB>(OFFERS_BLOB, { offers: {} });
    db.offers = db.offers || {};
    db.offers[offer.itemId] = { ...offer, active: true };
    ok = await putJson(OFFERS_BLOB, db);
  });
  return ok;
}

export async function clearOffer(itemId: string): Promise<boolean> {
  await enqueue(async () => {
    const db = await getJson<OffersDB>(OFFERS_BLOB, { offers: {} });
    if (db.offers) delete db.offers[itemId];
    await putJson(OFFERS_BLOB, db);
  });
  return true;
}

export async function fetchFamous(): Promise<FamousUser[]> {
  const db = await getJson<FamousDB>(FAMOUS_BLOB, { famous: [] });
  return [...(db.famous || [])].sort((a, b) => (b.publishedAt || 0) - (a.publishedAt || 0));
}

export async function publishFamous(entry: Omit<FamousUser, 'id' | 'publishedAt'> & { id?: string }): Promise<boolean> {
  let ok = false;
  await enqueue(async () => {
    const db = await getJson<FamousDB>(FAMOUS_BLOB, { famous: [] });
    const list = [...(db.famous || [])];
    const item: FamousUser = {
      id: entry.id || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      name: (entry.name || '').trim() || 'لاعب',
      playerId: normalizeId(entry.playerId),
      image: entry.image,
      publishedAt: Date.now(),
    };
    const idx = list.findIndex((x) => x.playerId && x.playerId === item.playerId);
    if (idx >= 0) list[idx] = { ...list[idx], ...item };
    else list.unshift(item);
    db.famous = list;
    ok = await putJson(FAMOUS_BLOB, db);
  });
  return ok;
}

export async function deleteFamous(id: string): Promise<boolean> {
  let ok = false;
  await enqueue(async () => {
    const db = await getJson<FamousDB>(FAMOUS_BLOB, { famous: [] });
    db.famous = (db.famous || []).filter((x) => x.id !== id);
    ok = await putJson(FAMOUS_BLOB, db);
  });
  return ok;
}

export async function consumeOffer(itemId: string, qty = 1): Promise<boolean> {
  let ok = false;
  await enqueue(async () => {
    const db = await getJson<OffersDB>(OFFERS_BLOB, { offers: {} });
    const offer = db.offers?.[itemId];
    if (!offer || !offer.active) return;
    if (typeof offer.stock === 'number') {
      offer.stock = Math.max(0, offer.stock - qty);
      if (offer.stock <= 0) {
        offer.active = false;
        delete db.offers[itemId];
      } else {
        db.offers[itemId] = offer;
      }
    }
    ok = await putJson(OFFERS_BLOB, db);
  });
  return ok;
}
