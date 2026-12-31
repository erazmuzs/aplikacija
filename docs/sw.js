// Omogoča delo brez interneta. Z internetom vedno najprej poskusi dobiti najnovejšo različico.
const CACHE = 'kalorije-app';
const FILES = ['./', 'manifest.webmanifest', 'baloo-latin.woff2', 'baloo-ext.woff2', 'icon-192.png', 'icon-512.png', 'icon-maskable.png'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  const cached = caches.open(CACHE).then(c => c.match(key));
  const network = fetch(e.request.url, {cache: 'no-cache'}).then(async r => {
    if (!r.ok || r.redirected) throw new Error('slab odgovor');
    await (await caches.open(CACHE)).put(key, r.clone());
    return r;
  });
  e.waitUntil(network.catch(() => {}));
  // Slab signal: po 2,5 sekunde pokaži shranjeno različico, nova se medtem naloži za naslednjič.
  const slow = new Promise(ok => setTimeout(ok, 2500)).then(() => cached).then(r => r || network);
  e.respondWith(Promise.race([network, slow]).catch(() => cached).then(r => r || Response.error()));
});
