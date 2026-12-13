/* Entrenador — service worker v28.
   Carcasa (HTML/JS/CSS): red primero con timeout de 3 s y copia fresca
   (no-store) para que las actualizaciones lleguen al momento; la caché
   queda como respaldo offline. Precaché tolerante a fallos (allSettled). */
const CACHE = 'entrenador-v29';
const FILES = ['./', 'index.html', 'styles.css', 'app.js', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png'];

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

function shellFetch(req) {
  const timeout = new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 3000));
  return Promise.race([fetch(req, { cache: 'no-store' }), timeout]).then((res) => {
    if (res && res.ok) {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy));
    }
    return res;
  });
}

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const isShell = url.origin === location.origin &&
    (e.request.mode === 'navigate' || /\.(html|js|css)$/.test(url.pathname));
  if (isShell) {
    e.respondWith(
      shellFetch(e.request).catch(() =>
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
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      }).catch(() => caches.match('index.html'))
    )
  );
});
