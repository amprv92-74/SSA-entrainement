// Service worker : met l'application en cache pour l'usage hors ligne.
// À chaque ajout de questions, augmenter VERSION pour que les téléphones récupèrent la mise à jour.
const VERSION = 'ssa-1.8.3';
const FICHIERS = ['./', 'index.html', 'css/app.css', 'vendor/three.min.js', 'manifest.webmanifest', 'icon.svg',
  'js/main.js', 'js/core/store.js', 'js/core/data.js', 'js/core/suivi.js', 'js/pedagogy/engine.js', 'js/questions/qcm.js', 'js/questions/reperage3d.js', 'js/questions/outil-carburant.js',
  'js/3d/engine.js', 'js/3d/scenes/bassin.js', 'js/ui/icons.js', 'js/ui/pixel.js', 'js/ui/schemas.js', 'js/ui/iso.js', 'js/ui/illus.js', 'js/ui/plongee.js', 'data/modules.json',
  'data/questions/examen.json', 'data/questions/bassin-danger.json', 'data/questions/bc6-surcompensation.json',
  'data/questions/bc6-filieres-suite.json', 'data/questions/bc6-filieres-stretching.json', 'data/questions/bc6-circuit-training.json', 'data/questions/bc6-gainage.json',
  'data/questions/bc6-revision.json', 'data/questions/bc6-carburant.json',
  'data/questions/bc6-positionnement.json', 'data/questions/bc2-qui-suis-je.json', 'data/questions/bc2-la-saison.json', 'jeux/la-saison.html', 'jeux/echauffement-intensite.html', 'jeux/mon-echauffement.html', 'jeux/calcule-ton-intensite.html', 'data/questions/bc6-calcule-intensite.json', 'data/questions/bc6-echauffement-intensite.json', 'data/questions/bc6-corps-eau.json', 'data/questions/bc6-stretching-chaines.json', 'data/questions/bc6-etirements.json', 'data/questions/bc6-step.json', 'data/questions/bc6-filieres-ceinture.json', 'data/questions/bc6-gainage-schema.json', 'data/questions/bc6-histoire.json', 'data/questions/bc2-sauna-hammam.json', 'data/questions/bc6-litteratie.json', 'data/questions/bc6-analyse-pratique.json', 'data/questions/bc6-filieres-94.json',
  'data/questions/anat-atlas-s1.json', 'data/questions/anat-atlas-s2.json', 'data/questions/anat-atlas-s3.json', 'data/cours/anatomie-atlas.json', 'data/fiches/circuit-training.json',
  'data/syntheses/75.json', 'data/syntheses/93.json', 'data/syntheses/94.json', 'data/syntheses/cours.json',
  'img/bassin-territoires.webp', 'img/bassin-territoires-800.webp', 'img/bassin-voxel.png', 'img/logo-sport-solutions.png',
  'fonts/bebas-neue-latin-400-normal.woff2', 'fonts/syne-latin-600-normal.woff2', 'fonts/syne-latin-700-normal.woff2', 'fonts/syne-latin-800-normal.woff2',
  'fonts/dm-sans-latin-400-normal.woff2', 'fonts/dm-sans-latin-400-italic.woff2', 'fonts/dm-sans-latin-500-normal.woff2', 'fonts/dm-sans-latin-700-normal.woff2',
  'fonts/opendyslexic-latin-400-normal.woff2', 'fonts/opendyslexic-latin-700-normal.woff2'];
// Installation : fichiers rechargés depuis le serveur (cache: 'reload'), jamais depuis le cache du navigateur
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
// Activation : supprime tous les anciens caches, prend la main sur les pages ouvertes et les recharge,
// pour qu'aucune ancienne version ne reste affichée (même celles qui n'avaient pas le bandeau de mise à jour)
// L'atlas 3D a son propre cache, gardé d'une version à l'autre (ses modèles pèsent 33 Mo) : il n'est jamais préchargé
const ATLAS = 'ssa-atlas-1';
self.addEventListener('activate', e => {
  let miseAJour = false; // vrai seulement s'il existait une version précédente (pas à la toute première installation)
  const pret = caches.keys().then(k => { const vieux = k.filter(x => x !== VERSION && x !== ATLAS); miseAJour = vieux.length > 0; return Promise.all(vieux.map(x => caches.delete(x))); }).then(() => self.clients.claim());
  e.waitUntil(pret);
  // Après l'activation (sans la bloquer) : chaque page ouverte est prévenue et décide elle-même
  // (rechargement immédiat, ou bandeau si une activité est en cours). Une page d'une ancienne version
  // ne répond pas : elle est rechargée d'office, pour qu'aucune ancienne version ne reste affichée.
  pret.then(() => miseAJour ? self.clients.matchAll({ type: 'window' }) : []).then(cs => cs.forEach(c => {
    if (c.url.includes('/atlas/')) return;
    const canal = new MessageChannel(); let repondu = false;
    canal.port1.onmessage = () => { repondu = true; };
    c.postMessage({ type: 'maj' }, [canal.port2]);
    setTimeout(() => { if (!repondu) c.navigate(c.url).catch(() => {}); }, 3000);
  }));
});
// Réseau d'abord pour tous les fichiers de l'application (revalidés auprès du serveur), cache seulement hors connexion
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin !== location.origin) { e.respondWith(caches.match(e.request).then(r => r || fetch(e.request))); return; }
  if (u.pathname.includes('/atlas/')) {
    const garder = r => { if (r.ok) { const c = r.clone(); caches.open(ATLAS).then(x => x.put(e.request, c)); } return r; };
    // Modèles 3D (.bin.gz, 33 Mo) : cache d'abord, téléchargés une seule fois. Reste de l'atlas (pages, index des
    // structures atlas.json) : réseau d'abord, pour suivre les mises à jour de l'atlas.
    if (u.pathname.endsWith('.bin.gz')) e.respondWith(caches.match(e.request, { cacheName: ATLAS }).then(r => r || fetch(e.request).then(garder)));
    else e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(garder).catch(() => caches.match(e.request, { cacheName: ATLAS })));
    return;
  }
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const c = r.clone(); caches.open(VERSION).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
