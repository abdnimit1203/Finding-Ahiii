// Offline play. The network comes first, so a new version shows up at once; the saved copy is used without internet.
const CACHE = 'finding-ahi';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const {request} = e;
  if (request.method !== 'GET' || !request.url.startsWith(self.location.origin)) return;
  if (request.destination === 'audio') {
    e.respondWith(music(request));
    return;
  }
  // A voice never changes: new words get a new file
  if (request.url.includes('/voice/')) {
    e.respondWith(caches.match(request).then((hit) => hit || fetch(request).then((res) => {
      if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(request, copy))); }
      return res;
    })));
    return;
  }
  e.respondWith(fetch(request).then((res) => {
    if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(request, copy))); }
    return res;
  }).catch(() => caches.match(request, {ignoreSearch: true})));
});
/** Players ask for parts of a song; the whole file is kept and parts are cut from it */
async function music(request) {
  const cache = await caches.open(CACHE);
  let full = await cache.match(request.url);
  if (!full) {
    try {
      const res = await fetch(request.url);
      if (!res.ok || res.status !== 200) return res;
      await cache.put(request.url, res.clone());
      full = res;
    } catch { return Response.error(); }
  }
  const range = /bytes=(\d+)-(\d*)/.exec(request.headers.get('range') || '');
  if (!range) return full;
  const data = await full.arrayBuffer();
  const from = Number(range[1]);
  const to = range[2] ? Math.min(Number(range[2]), data.byteLength - 1) : data.byteLength - 1;
  return new Response(data.slice(from, to + 1), {status: 206, headers: {'Content-Type': 'audio/mpeg', 'Content-Range': `bytes ${from}-${to}/${data.byteLength}`, 'Content-Length': String(to - from + 1), 'Accept-Ranges': 'bytes'}});
}
