export * from './cloudSync';
// LEGACY_DISABLED
type _CloudLegacyDisabled = never;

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
};

export type FamousUser = {
  id: string;
  name: string;
  playerId: string;
  image: string;
  publishedAt: number;
};

type CloudDB = {
  users: Record<string, CloudUser>;
  pending: Record<string, CloudGrant[]>;
  offers?: Record<string, CloudOffer>;
  famous?: FamousUser[];
};

const DEFAULT_BLOB = '019fc2de-4803-758a-94b2-a3676e792f2c';
const BLOB_KEY = 'sky-war-blob-id-v2';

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

function blobId(): string {
  try {
    return localStorage.getItem(BLOB_KEY) || DEFAULT_BLOB;
  } catch {
    return DEFAULT_BLOB;
  }
}

function setBlobId(id: string) {
  try {
    localStorage.setItem(BLOB_KEY, id);
  } catch {
    /* ignore */
  }
}

function url(id = blobId()): string {
  return `https://jsonblob.com/api/jsonBlob/${id}`;
}

async function getDB(): Promise<CloudDB> {
  try {
    const res = await fetch(url(), { cache: 'no-store' });
    if (res.ok) {
      const data = (await res.json()) as CloudDB;
      return { users: data?.users || {}, pending: data?.pending || {}, offers: data?.offers || {}, famous: data?.famous || [] };
    }
    if (res.status === 404 || res.status === 410) {
      const created = await fetch('https://jsonblob.com/api/jsonBlob', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ users: {}, pending: {}, offers: {}, famous: [] }),
      });
      const loc = created.headers.get('location') || '';
      const id = loc.split('/').pop();
      if (id) setBlobId(id);
      return { users: {}, pending: {}, offers: {}, famous: [] };
    }
  } catch {
    /* ignore */
  }
  return { users: {}, pending: {}, offers: {}, famous: [] };
}

async function putDB(db: CloudDB): Promise<void> {
  try {
    const latest = await getDB();
    const merged: CloudDB = {
      users: { ...latest.users, ...db.users },
      pending: { ...latest.pending, ...db.pending },
      offers: { ...(latest.offers || {}), ...(db.offers || {}) },
      famous: db.famous && db.famous.length ? db.famous : latest.famous || [],
    };
    if (db.users) {
      for (const [id, u] of Object.entries(db.users)) {
        const prev = latest.users?.[id];
        merged.users[id] = prev
          ? { ...prev, ...u, grants: [...(prev.grants || []).filter((g) => !(u.grants || []).some((x) => x.gid === g.gid)), ...(u.grants || [])] }
          : u;
      }
    }
    await fetch(url(), {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(merged),
    });
  } catch {
    /* ignore */
  }
}

export async function syncUser(user: Omit<CloudUser, 'grants'>): Promise<CloudUser> {
  const nid = normalizeId(user.id);
  const db = await getDB();
  const prev = db.users[nid];
  const pending = db.pending?.[nid] || [];
  const merged: CloudUser = {
    id: nid,
    name: user.name,
    coins: user.coins,
    stage: user.stage,
    wins: user.wins,
    losses: user.losses,
    updatedAt: Date.now(),
    lastSeen: Date.now(),
    grants: [...(prev?.grants || []), ...pending],
    titles: user.titles || prev?.titles || [],
    medals: user.medals || prev?.medals || [],
    activeTitle: user.activeTitle || prev?.activeTitle || '',
    jets: user.jets || prev?.jets || [],
    helpers: user.helpers || prev?.helpers || [],
    features: user.features || prev?.features || [],
    combatPower: user.combatPower ?? prev?.combatPower ?? 0,
  };
  db.users[nid] = merged;
  if (db.pending) delete db.pending[nid];
  await putDB(db);
  return merged;
}

export async function fetchUsers(): Promise<CloudUser[]> {
  const db = await getDB();
  return Object.values(db.users || {}).sort((a, b) => (b.lastSeen || 0) - (a.lastSeen || 0));
}

export async function fetchUser(id: string): Promise<CloudUser | null> {
  const nid = normalizeId(id).replace(/^SW-?/, 'SW-');
  if (!nid) return null;
  const db = await getDB();
  const users = Object.values(db.users || {});
  const exact = db.users[nid] || db.users[normalizeId(id)] || users.find((u) => normalizeId(u.id) === nid || normalizeId(u.id) === normalizeId(id));
  if (exact) return exact;
  const compact = nid.replace(/[^A-Z0-9]/g, '');
  const loose = users.find((u) => {
    const uid = normalizeId(u.id);
    const uc = uid.replace(/[^A-Z0-9]/g, '');
    return uid === nid || uc === compact || uid.includes(nid) || nid.includes(uid) || uc.includes(compact) || compact.includes(uc);
  });
  if (loose) return loose;
  if (db.pending?.[nid]?.length) {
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
    gid: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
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
  const db = await getDB();
  if (!db.pending) db.pending = {};
  const user = db.users[nid];
  if (user) {
    user.grants = [...(user.grants || []), full];
    user.updatedAt = Date.now();
    db.users[nid] = user;
  } else {
    db.pending[nid] = [...(db.pending[nid] || []), full];
  }
  await putDB(db);
  return true;
}

export function makePlayerId(): string {
  const part = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `SW-${part}`;
}

export async function fetchOffers(): Promise<Record<string, CloudOffer>> {
  const db = await getDB();
  return db.offers || {};
}

export async function saveOffer(offer: CloudOffer): Promise<boolean> {
  const db = await getDB();
  db.offers = { ...(db.offers || {}), [offer.itemId]: { ...offer, active: true } };
  await putDB({ users: db.users, pending: db.pending || {}, offers: db.offers });
  return true;
}

export async function clearOffer(itemId: string): Promise<boolean> {
  const db = await getDB();
  if (!db.offers?.[itemId]) return false;
  delete db.offers[itemId];
  await putDB(db);
  return true;
}

export async function fetchFamous(): Promise<FamousUser[]> {
  const db = await getDB();
  return [...(db.famous || [])].sort((a, b) => (b.publishedAt || 0) - (a.publishedAt || 0));
}

export async function publishFamous(entry: Omit<FamousUser, 'id' | 'publishedAt'> & { id?: string }): Promise<boolean> {
  const db = await getDB();
  const list = [...(db.famous || [])];
  const item: FamousUser = {
    id: entry.id || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    name: entry.name.trim(),
    playerId: normalizeId(entry.playerId),
    image: entry.image,
    publishedAt: Date.now(),
  };
  const idx = list.findIndex((x) => x.playerId === item.playerId);
  if (idx >= 0) list[idx] = item;
  else list.unshift(item);
  db.famous = list.slice(0, 60);
  await putDB(db);
  return true;
}
