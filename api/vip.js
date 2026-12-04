// Serverless proxy for the VIP code system.
// Runs server-side on Vercel so the browser never talks to the third-party
// storage directly (avoids CORS / regional network issues on the client).
const NPOINT_TOKEN = '841bcd336322826ba767';
const NPOINT_READ = `https://api.npoint.io/${NPOINT_TOKEN}`;
const NPOINT_WRITE = `https://www.npoint.io/documents/${NPOINT_TOKEN}`;

const DURATIONS = {
  min1: 60 * 1000,
  min2: 2 * 60 * 1000,
  hour1: 60 * 60 * 1000,
  day1: 24 * 60 * 60 * 1000,
  week1: 7 * 24 * 60 * 60 * 1000,
  month1: 30 * 24 * 60 * 60 * 1000,
};
const LABELS = {
  min1: 'دقيقة واحدة',
  min2: 'دقيقتان',
  hour1: 'ساعة واحدة',
  day1: 'يوم واحد',
  week1: 'أسبوع واحد',
  month1: 'شهر واحد',
};

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function readStore() {
  for (let i = 0; i < 4; i++) {
    try {
      const r = await fetch(NPOINT_READ, { cache: 'no-store' });
      if (r.status === 429) {
        await sleep(500);
        continue;
      }
      if (!r.ok) continue;
      const data = await r.json();
      if (data && typeof data === 'object' && data.vipCodes) return data;
      return { vipCodes: {} };
    } catch {
      /* retry */
    }
  }
  return { vipCodes: {} };
}

async function writeStore(store) {
  for (let i = 0; i < 4; i++) {
    try {
      const r = await fetch(NPOINT_WRITE, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: JSON.stringify(store) }),
      });
      if (r.status === 429) {
        await sleep(500);
        continue;
      }
      if (r.ok) return true;
    } catch {
      /* retry */
    }
  }
  return false;
}

function genCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < 8; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return `VIP-${s.slice(0, 4)}-${s.slice(4)}`;
}

function normalizeCode(raw) {
  const compact = String(raw || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!compact) return '';
  const body = compact.startsWith('VIP') ? compact.slice(3) : compact;
  if (body.length === 8) return `VIP-${body.slice(0, 4)}-${body.slice(4)}`;
  return `VIP-${body}`;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') {
      const store = await readStore();
      const codes = Object.values(store.vipCodes || {}).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      return res.status(200).json({ codes });
    }

    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
      const action = body.action;

      if (action === 'generate') {
        const duration = DURATIONS[body.duration] ? body.duration : 'hour1';
        const store = await readStore();
        store.vipCodes = store.vipCodes || {};
        const record = {
          code: genCode(),
          durationMs: DURATIONS[duration],
          label: LABELS[duration],
          createdAt: Date.now(),
          used: false,
        };
        let tries = 0;
        while (store.vipCodes[record.code] && tries < 5) {
          record.code = genCode();
          tries += 1;
        }
        store.vipCodes[record.code] = record;
        const ok = await writeStore(store);
        if (!ok) return res.status(502).json({ error: 'write_failed' });
        return res.status(200).json({ record });
      }

      if (action === 'redeem') {
        const code = normalizeCode(body.code);
        const playerId = String(body.playerId || '').trim();
        if (!code) return res.status(200).json({ ok: false, reason: 'empty' });
        const store = await readStore();
        store.vipCodes = store.vipCodes || {};
        const rec = store.vipCodes[code];
        if (!rec) return res.status(200).json({ ok: false, reason: 'not_found' });
        if (rec.used) return res.status(200).json({ ok: false, reason: 'used' });
        const expireAt = Date.now() + rec.durationMs;
        rec.used = true;
        rec.usedBy = playerId;
        rec.usedAt = Date.now();
        rec.expireAt = expireAt;
        store.vipCodes[code] = rec;
        const ok = await writeStore(store);
        if (!ok) return res.status(200).json({ ok: false, reason: 'network' });
        return res.status(200).json({ ok: true, expireAt, label: rec.label });
      }

      if (action === 'delete') {
        const code = normalizeCode(body.code);
        const store = await readStore();
        if (store.vipCodes && store.vipCodes[code]) {
          delete store.vipCodes[code];
          const ok = await writeStore(store);
          return res.status(200).json({ ok });
        }
        return res.status(200).json({ ok: false });
      }

      return res.status(400).json({ error: 'unknown_action' });
    }

    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'method_not_allowed' });
  } catch (e) {
    return res.status(500).json({ error: String((e && e.message) || e) });
  }
}
