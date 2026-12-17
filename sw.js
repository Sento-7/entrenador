/* Entrenador — service worker v32.
   Carcasa (HTML/JS/CSS): red primero con no-store, timeout con abort de 3 s
   y respaldo en caché; la caché queda como respaldo offline. */
const CACHE = 'entrenador-v52';
const FILES = ['index.html', 'styles.css', 'app.js', 'manifest.webmanifest', 'icon.svg', 'icon-192.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.allSettled(FILES.map((f) =>
        fetch(new Request(f, { cache: 'no-store' }))
          .then((r) => { if (r.ok) return c.put(f, r); throw new Error('HTTP ' + r.status); })
      )))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function shellFetch(req, event) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3000);
  return fetch(req, { cache: 'no-store', signal: controller.signal })
    .then((res) => {
      clearTimeout(timer);
      if (res && res.ok) {
        const copy = res.clone();
        event.waitUntil(caches.open(CACHE).then((c) => c.put(req, copy)));
        return res;
      }
      throw new Error('HTTP ' + (res && res.status));
    })
    .catch((err) => {
      clearTimeout(timer);
      throw err;
    });
}

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const isShell = url.origin === location.origin &&
    (e.request.mode === 'navigate' || /\.(html|js|css)$/.test(url.pathname));
  if (isShell) {
    e.respondWith(
      shellFetch(e.request, e).catch(() =>
        caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || caches.match('index.html'))
      )
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then((hit) =>
      hit || fetch(e.request).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copy)));
        }
        return res;
      }).catch(() => caches.match('index.html'))
    )
  );
});
