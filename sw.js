// Service worker do Gerenciador de Campeonatos.
// Páginas e arquivos do site: rede primeiro (atualização vale na hora), cópia salva como reserva para abrir sem internet.
// Fontes do Google: usa a cópia salva e atualiza em segundo plano.
const C = 'gc-v2';
const ARQUIVOS = ['./', 'index.html', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'escudo.webp'];
const FONTES = ['https://fonts.googleapis.com', 'https://fonts.gstatic.com'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(C).then(c => c.addAll(ARQUIVOS)).catch(() => {}));
});

self.addEventListener('activate', e => e.waitUntil(
  caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('gc-') && k !== C).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);

  if (FONTES.includes(u.origin)) {
    e.respondWith(caches.open(C).then(c => c.match(req).then(salvo => {
      const rede = fetch(req).then(r => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; }).catch(() => salvo);
      return salvo || rede;
    })));
    return;
  }

  if (u.origin !== location.origin) return;
  e.respondWith(
    fetch(req).then(r => {
      if (r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(req, cp)); }
      return r;
    }).catch(() => caches.match(req, { ignoreSearch: req.mode === 'navigate' })
      .then(m => m || (req.mode === 'navigate' ? caches.match('index.html') : undefined))
      .then(m => m || Response.error()))
  );
});
