// Moteur 3D : rendu voxel pixelisé, caméra orthographique isométrique, rendu à la demande, libération des ressources.
// Three.js (vendor/three.min.js, 590 Ko) n'est chargé qu'à la première scène 3D : l'accueil reste léger.
// Le fichier est préchargé par le service worker, donc disponible hors ligne.
let chargement = null;
export function chargerThree() {
  if (window.THREE) return Promise.resolve();
  return chargement || (chargement = new Promise(ok => {
    const sc = document.createElement('script'); sc.src = 'vendor/three.min.js';
    sc.onload = ok; sc.onerror = () => { chargement = null; ok(); }; // en cas d'échec : alternative en liste
    document.head.appendChild(sc);
  }));
}
export function webglDispo() {
  try { const c = document.createElement('canvas'); return !!(window.THREE && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; }
}

export function creerMonde(stage, canvas, { reduire = false, pixel = 0.5, cadre = [22, 17] } = {}) {
  const T = window.THREE;
  const renderer = new T.WebGLRenderer({ canvas, antialias: false, alpha: true });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene();
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
  cam.position.set(30, 26, 30); cam.lookAt(0, 0, 0);
  scene.add(new T.HemisphereLight(0xdfe8ff, 0x1a2540, 0.75));
  const sun = new T.DirectionalLight(0xfff1d6, 0.85); sun.position.set(14, 26, 8); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 70 });
  scene.add(sun);

  // Une seule géométrie et un matériau par couleur, partagés par tous les voxels
  const GEO = new T.BoxGeometry(1, 1, 1), MATS = {};
  const mat = (c, o) => { const k = c + (o || ''); return MATS[k] || (MATS[k] = new T.MeshLambertMaterial({ color: c, transparent: !!o, opacity: o || 1 })); };
  const pivot = new T.Group(); scene.add(pivot);
  function box(parent, x, y, z, w, h, d, c, o) {
    const m = new T.Mesh(GEO, mat(c, o)); m.scale.set(w, h, d); m.position.set(x + w / 2, y + h / 2, z + d / 2);
    m.castShadow = !o; m.receiveShadow = true; parent.add(m); return m;
  }
  const helpers = [];
  function render() { helpers.forEach(h => h.update()); renderer.render(scene, cam); }
  function contour(obj, couleur) { const h = new T.BoxHelper(obj, couleur); scene.add(h); helpers.push(h); render(); return h; }
  function retirer(h) { if (!h) return; scene.remove(h); h.geometry.dispose(); h.material.dispose(); helpers.splice(helpers.indexOf(h), 1); render(); }

  function resize() {
    const r = stage.getBoundingClientRect(); const w = Math.max(1, r.width), h = Math.max(1, r.height);
    renderer.setPixelRatio(1); renderer.setSize(Math.round(w * pixel), Math.round(h * pixel), false);
    // Cadrage automatique : tout le diorama (≈ largeur × hauteur visibles) tient dans l'écran, quel que soit son format
    const a = w / h, fh = Math.max(cadre[1], cadre[0] / a), fw = fh * a;
    cam.left = -fw / 2; cam.right = fw / 2; cam.top = fh / 2 + 0.6; cam.bottom = -fh / 2 + 0.6;
    cam.updateProjectionMatrix(); render();
  }
  const ro = new ResizeObserver(resize); ro.observe(stage);

  // Animation courte, interrompue proprement ; aucune boucle permanente
  function anime(duree, f, fin) {
    if (reduire) { f(1); render(); fin && fin(); return; }
    const t0 = performance.now();
    (function step(t) { if (detruit) return; const k = Math.min(1, (t - t0) / duree); f(k); render(); if (k < 1 && !detruit) requestAnimationFrame(step); else fin && fin(); })(t0);
  }
  let tourne = false;
  function quartDeTour() {
    if (tourne) return; tourne = true; const a = pivot.rotation.y;
    anime(450, k => { pivot.rotation.y = a + (Math.PI / 2) * (1 - Math.pow(1 - k, 3)); }, () => { tourne = false; });
  }
  function rebond(o) { const y0 = o.position.y; anime(500, k => { o.position.y = y0 + Math.sin(k * Math.PI) * 0.6; }, () => { o.position.y = y0; render(); }); }

  const ray = new T.Raycaster(), ptr = new T.Vector2();
  function viser(cx, cy, cibles) {
    const r = canvas.getBoundingClientRect(); ptr.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, cam); const hits = ray.intersectObjects(cibles, true); if (!hits.length) return null;
    let o = hits[0].object; while (o && !o.userData.id) o = o.parent; return o;
  }
  let detruit = false;
  function detruire() {
    detruit = true; ro.disconnect();
    scene.traverse(o => { if (o.isMesh && o.geometry !== GEO) o.geometry.dispose(); });
    GEO.dispose(); Object.values(MATS).forEach(m => m.dispose()); helpers.forEach(h => { h.geometry.dispose(); h.material.dispose(); });
    renderer.dispose(); renderer.forceContextLoss && renderer.forceContextLoss();
  }
  resize();
  return { T, scene, pivot, box, render, contour, retirer, quartDeTour, rebond, viser, detruire };
}
