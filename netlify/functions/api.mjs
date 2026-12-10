import { getStore } from "@netlify/blobs";
export default async (req) => {
  const CORS = {'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET,POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type'};
  const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  const url = new URL(req.url);
  const path = url.pathname.replace('/.netlify/functions/api', '');
  if (path === '/health' || path === '/api/health') return json({ ok: true });
  const store = getStore('fuyeji');
  if ((path === '/index' || path === '/api/index') && req.method === 'GET') {
    const db = await store.get('index', { type: 'json' });
    return json(db || {});
  }
  if ((path === '/index' || path === '/api/index') && req.method === 'POST') {
    try {
      const { token, payload } = await req.json();
      if (!token || !payload) return json({ ok: false }, 400);
      const db = (await store.get('index', { type: 'json' })) || {};
      db[token] = payload;
      await store.setJSON('index', db);
      return json({ ok: true });
    } catch (e) { return json({ ok: false }, 400); }
  }
  return new Response('not found', { status: 404, headers: CORS });
};
export const config = { path: ["/api/health", "/api/index"] };
