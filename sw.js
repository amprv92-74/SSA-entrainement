// Service worker : met l'application en cache pour l'usage hors ligne.
// À chaque ajout de questions, augmenter VERSION pour que les téléphones récupèrent la mise à jour.
const VERSION = 'ssa-0.10.3';
const FICHIERS = ['./', 'index.html', 'css/app.css', 'vendor/three.min.js', 'manifest.webmanifest', 'icon.svg',
  'js/main.js', 'js/core/store.js', 'js/core/data.js', 'js/core/suivi.js', 'js/pedagogy/engine.js', 'js/questions/qcm.js', 'js/questions/reperage3d.js', 'js/questions/outil-carburant.js',
  'js/3d/engine.js', 'js/3d/scenes/bassin.js', 'js/ui/icons.js', 'js/ui/pixel.js', 'js/ui/schemas.js', 'js/ui/plongee.js', 'data/modules.json',
  'data/questions/examen.json', 'data/questions/bassin-danger.json', 'data/questions/bc6-surcompensation.json',
  'data/questions/bc6-filieres-suite.json', 'data/questions/bc6-filieres-stretching.json', 'data/questions/bc6-circuit-training.json',
  'data/questions/bc6-revision.json', 'data/questions/bc6-carburant.json',
  'data/syntheses/75.json', 'data/syntheses/93.json', 'data/syntheses/94.json',
  'img/bassin-territoires.webp', 'img/bassin-territoires-800.webp', 'img/bassin-voxel.png', 'img/logo-sport-solutions.png',
  'fonts/bebas-neue-latin-400-normal.woff2', 'fonts/syne-latin-600-normal.woff2', 'fonts/syne-latin-700-normal.woff2', 'fonts/syne-latin-800-normal.woff2',
  'fonts/dm-sans-latin-400-normal.woff2', 'fonts/dm-sans-latin-400-italic.woff2', 'fonts/dm-sans-latin-500-normal.woff2', 'fonts/dm-sans-latin-700-normal.woff2',
  'fonts/opendyslexic-latin-400-normal.woff2', 'fonts/opendyslexic-latin-700-normal.woff2'];
// Installation : fichiers rechargés depuis le serveur (cache: 'reload'), jamais depuis le cache du navigateur
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
// Activation : supprime tous les anciens caches, prend la main sur les pages ouvertes et les recharge,
// pour qu'aucune ancienne version ne reste affichée (même celles qui n'avaient pas le bandeau de mise à jour)
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== VERSION).map(x => caches.delete(x))))
  .then(() => self.clients.claim())
  .then(() => self.clients.matchAll({ type: 'window' }))
  .then(cs => Promise.all(cs.map(c => c.navigate(c.url).catch(() => {}))))));
// Réseau d'abord pour tous les fichiers de l'application (revalidés auprès du serveur), cache seulement hors connexion
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin !== location.origin) { e.respondWith(caches.match(e.request).then(r => r || fetch(e.request))); return; }
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const c = r.clone(); caches.open(VERSION).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
