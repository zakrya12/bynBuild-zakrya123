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

type Registry = {
  map: Record<string, string>;
  pending: Record<string, CloudGrant[]>;
};

const REGISTRY = '019fc37b-4de3-7fdd-b826-79fef557656d';
const OFFERS = '019fc34f-6fa1-7620-a056-d0033ef6e154';
const FAMOUS = '019fc34f-7147-7f1e-8f68-3009ba09ca12';
const API = 'https://jsonblob.com/api/jsonBlob';

function url(id: string) {
  return `${API}/${id}`;
}

export function normalizeId(raw: string): string {
  const compact = (raw || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!compact) return '';
  if (compact.startsWith('SW')) return `SW-${compact.slice(2)}`;
  return `SW-${compact}`;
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

function ls(key: string) {
  return `sky-g-${key}`;
}

function readLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(ls(key));
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLS(key: string, data: unknown) {
  try {
    localStorage.setItem(ls(key), JSON.stringify(data));
    localStorage.setItem('sky-g-bump', String(Date.now()));
  } catch {
    /* ignore */
  }
}

async function getJson<T>(id: string, fallback: T): Promise<T> {
  for (let i = 0; i < 3; i++) {
    try {
      const res = await fetch(url(id), { cache: 'no-store', mode: 'cors' });
      if (!res.ok) continue;
      const data = (await res.json()) as T;
      if (data) {
        writeLS(id, data);
        return data;
      }
    } catch {
      /* retry */
    }
  }
  return readLS(id, fallback);
}

async function putJson(id: string, data: unknown): Promise<boolean> {
  writeLS(id, data);
  for (let i = 0; i < 3; i++) {
    try {
      const res = await fetch(url(id), {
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

async function createBlob(data: unknown): Promise<string | null> {
  try {
    const res = await fetch(API, {
      method: 'POST',
      mode: 'cors',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(data),
    });
    const loc = res.headers.get('location') || res.headers.get('X-jsonblob-id') || '';
    const id = loc.split('/').pop() || '';
    return id || null;
  } catch {
    return null;
  }
}

function mergeGrants(a: CloudGrant[] = [], b: CloudGrant[] = []): CloudGrant[] {
  const map = new Map<string, CloudGrant>();
  [...a, ...b].forEach((g) => {
    if (g?.gid) map.set(g.gid, g);
  });
  return Array.from(map.values()).sort((x, y) => (x.ts || 0) - (y.ts || 0));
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

async function getRegistry(): Promise<Registry> {
  const db = await getJson<Registry>(REGISTRY, { map: {}, pending: {} });
  return { map: db.map || {}, pending: db.pending || {} };
}

async function saveRegistry(db: Registry): Promise<boolean> {
  return putJson(REGISTRY, db);
}

async function ensureUserBlob(nid: string, reg: Registry): Promise<string | null> {
  if (reg.map[nid]) return reg.map[nid];
  const id = await createBlob({
    id: nid,
    name: nid,
    coins: 0,
    stage: 1,
    wins: 0,
    losses: 0,
    updatedAt: Date.now(),
    lastSeen: 0,
    grants: [],
  } satisfies CloudUser);
  if (!id) return null;
  reg.map[nid] = id;
  await saveRegistry(reg);
  return id;
}

export async function syncUser(user: Omit<CloudUser, 'grants'>): Promise<CloudUser> {
  const nid = normalizeId(user.id);
  let merged: CloudUser = { ...user, id: nid, grants: [], updatedAt: Date.now(), lastSeen: Date.now() };
  await enqueue(async () => {
    const reg = await getRegistry();
    let blobId = reg.map[nid];
    if (!blobId) {
      blobId = (await ensureUserBlob(nid, reg)) || '';
    }
    if (!blobId) return;
    const prev = await getJson<CloudUser>(blobId, merged);
    const pending = reg.pending[nid] || [];
    merged = {
      ...prev,
      ...user,
      id: nid,
      updatedAt: Date.now(),
      lastSeen: Date.now(),
      grants: mergeGrants(prev.grants || [], pending),
      titles: user.titles || prev.titles || [],
      medals: user.medals || prev.medals || [],
      activeTitle: user.activeTitle || prev.activeTitle || '',
      jets: user.jets || prev.jets || [],
      helpers: user.helpers || prev.helpers || [],
      features: user.features || prev.features || [],
      combatPower: user.combatPower ?? prev.combatPower ?? 0,
    };
    await putJson(blobId, merged);
    if (reg.pending[nid]) {
      delete reg.pending[nid];
      await saveRegistry(reg);
    }
  });
  return merged;
}

export async function fetchUsers(): Promise<CloudUser[]> {
  const reg = await getRegistry();
  const ids = Object.entries(reg.map);
  const users: CloudUser[] = [];
  await Promise.all(
    ids.slice(0, 80).map(async ([nid, blobId]) => {
      const u = await getJson<CloudUser | null>(blobId, null);
      if (u && u.id) users.push({ ...u, id: nid });
    }),
  );
  return users.sort((a, b) => (b.lastSeen || 0) - (a.lastSeen || 0));
}

export async function fetchUser(id: string): Promise<CloudUser | null> {
  const nid = normalizeId(id);
  if (!nid) return null;
  const reg = await getRegistry();
  const key =
    Object.keys(reg.map).find((k) => k === nid || k.replace(/[^A-Z0-9]/g, '') === nid.replace(/[^A-Z0-9]/g, '')) || nid;
  if (reg.map[key]) {
    const u = await getJson<CloudUser | null>(reg.map[key], null);
    if (u) return { ...u, id: key };
  }
  if (reg.pending[key]?.length || reg.pending[nid]?.length) {
    return {
      id: key || nid,
      name: 'بانتظار دخول اللاعب',
      coins: 0,
      stage: 1,
      wins: 0,
      losses: 0,
      updatedAt: Date.now(),
      lastSeen: 0,
      grants: reg.pending[key] || reg.pending[nid] || [],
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
    const reg = await getRegistry();
    const key =
      Object.keys(reg.map).find((k) => k === nid || k.replace(/[^A-Z0-9]/g, '') === nid.replace(/[^A-Z0-9]/g, '')) || nid;
    if (reg.map[key]) {
      const u = (await getJson<CloudUser | null>(reg.map[key], null)) || {
        id: key,
        name: key,
        coins: 0,
        stage: 1,
        wins: 0,
        losses: 0,
        updatedAt: Date.now(),
        lastSeen: 0,
        grants: [],
      };
      u.grants = mergeGrants(u.grants || [], [full]);
      u.updatedAt = Date.now();
      await putJson(reg.map[key], u);
    } else {
      reg.pending[nid] = mergeGrants(reg.pending[nid] || [], [full]);
      await saveRegistry(reg);
    }
  });
  return true;
}

export function makePlayerId(): string {
  const part = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `SW-${part}`;
}

export async function fetchOffers(): Promise<Record<string, CloudOffer>> {
  const db = await getJson<{ offers?: Record<string, CloudOffer> }>(OFFERS, { offers: {} });
  return db.offers || {};
}

export async function saveOffer(offer: CloudOffer): Promise<boolean> {
  let ok = false;
  await enqueue(async () => {
    const db = await getJson<{ offers?: Record<string, CloudOffer> }>(OFFERS, { offers: {} });
    db.offers = db.offers || {};
    db.offers[offer.itemId] = { ...offer, active: true };
    ok = await putJson(OFFERS, db);
  });
  return ok;
}

export async function clearOffer(itemId: string): Promise<boolean> {
  await enqueue(async () => {
    const db = await getJson<{ offers?: Record<string, CloudOffer> }>(OFFERS, { offers: {} });
    if (db.offers) delete db.offers[itemId];
    await putJson(OFFERS, db);
  });
  return true;
}

export async function fetchFamous(): Promise<FamousUser[]> {
  const db = await getJson<{ famous?: FamousUser[] }>(FAMOUS, { famous: [] });
  return [...(db.famous || [])].sort((a, b) => (b.publishedAt || 0) - (a.publishedAt || 0));
}

export async function publishFamous(entry: Omit<FamousUser, 'id' | 'publishedAt'> & { id?: string }): Promise<boolean> {
  let ok = false;
  await enqueue(async () => {
    const db = await getJson<{ famous?: FamousUser[] }>(FAMOUS, { famous: [] });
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
    ok = await putJson(FAMOUS, db);
  });
  return ok;
}

export async function deleteFamous(id: string): Promise<boolean> {
  let ok = false;
  await enqueue(async () => {
    const db = await getJson<{ famous?: FamousUser[] }>(FAMOUS, { famous: [] });
    db.famous = (db.famous || []).filter((x) => x.id !== id);
    ok = await putJson(FAMOUS, db);
  });
  return ok;
}

export async function consumeOffer(itemId: string, qty = 1): Promise<boolean> {
  let ok = false;
  await enqueue(async () => {
    const db = await getJson<{ offers?: Record<string, CloudOffer> }>(OFFERS, { offers: {} });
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
