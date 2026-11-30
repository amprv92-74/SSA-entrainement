// Transition d'accueil : la caméra avance vers le plot choisi, plonge dans le couloir,
// l'image passe du rendu photo au pixel art en blocs (voxel), puis on arrive sur le territoire.
// Tout est dessiné dans un seul canvas plein écran. Un toucher pendant l'animation la termine.
const DUREE = 2400;
const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => ease((t - a) / (b - a));

export function plonger(img, plot, arrivee) {
  const W = innerWidth, H = innerHeight, iw = img.naturalWidth, ih = img.naturalHeight;
  if (!iw) { arrivee(); return; }
  const cv = document.createElement('canvas'); cv.className = 'plongee'; cv.width = W; cv.height = H; cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  const ctx = cv.getContext('2d'), sc = document.createElement('canvas'), sx = sc.getContext('2d', { willReadFrequently: true });
  const s0 = Math.max(W / iw, H / ih), bMax = Math.max(12, Math.round(W / 26));
  // Bulles en blocs : position de départ et vitesse au hasard
  const bulles = Array.from({ length: 26 }, () => ({ x: Math.random(), y: 1 + Math.random() * .6, v: .25 + Math.random() * .5, s: .4 + Math.random() * .6 }));
  let t0 = 0, raf = 0, arrive = false, fin = false;

  function vue(t) {
    // 0 → 0,45 : on avance vers le plot · 0,45 → 0,8 : on plonge dans le couloir, derrière le plot
    const k1 = seg(t, 0, .45), k2 = seg(t, .45, .8);
    const z = lerp(lerp(1, 1.9, k1), 5, k2);
    const cx = plot.x * iw, cy = lerp(lerp(ih / 2, plot.y * ih, k1), (plot.y - .14) * ih, k2);
    const sw = W / (s0 * z), sh = H / (s0 * z);
    return [Math.min(Math.max(cx - sw / 2, 0), iw - sw), Math.min(Math.max(cy - sh / 2, 0), ih - sh), sw, sh];
  }
  function image(t) {
    const [x, y, w, h] = vue(t), b = t < .15 ? 1 : Math.round(lerp(1, bMax, seg(t, .15, .62)));
    if (b <= 1) { ctx.imageSmoothingEnabled = true; ctx.drawImage(img, x, y, w, h, 0, 0, W, H); return b; }
    const cw = Math.ceil(W / b), ch = Math.ceil(H / b); sc.width = cw; sc.height = ch;
    sx.imageSmoothingEnabled = true; sx.drawImage(img, x, y, w, h, 0, 0, cw, ch);
    if (b >= 4) { // couleurs réduites, comme une palette de blocs
      const d = sx.getImageData(0, 0, cw, ch), p = d.data;
      for (let i = 0; i < p.length; i += 4) { p[i] = Math.round(p[i] / 42) * 42; p[i + 1] = Math.round(p[i + 1] / 42) * 42; p[i + 2] = Math.round(p[i + 2] / 42) * 42; }
      sx.putImageData(d, 0, 0);
    }
    ctx.imageSmoothingEnabled = false; ctx.drawImage(sc, 0, 0, cw * b, ch * b);
    if (b >= 6) { // relief des blocs : arête claire en haut, sombre à droite
      const e = Math.max(1, Math.round(b / 7));
      ctx.fillStyle = 'rgba(255,255,255,.13)'; for (let r = 0; r < ch; r++) ctx.fillRect(0, r * b, W, e);
      ctx.fillStyle = 'rgba(4,15,38,.16)'; for (let c = 1; c <= cw; c++) ctx.fillRect(c * b - e, 0, e, H);
    }
    return b;
  }
  function eau(t, b, now) {
    // La surface monte du bas vers le haut : on passe sous l'eau
    const k = seg(t, .55, .82); if (k <= 0) return;
    const pas = Math.max(b, 8), niveau = lerp(H * 1.05, -H * .15, k);
    const g = ctx.createLinearGradient(0, niveau, 0, H); g.addColorStop(0, 'rgba(45,196,178,.55)'); g.addColorStop(1, 'rgba(10,52,150,.88)');
    ctx.fillStyle = g;
    for (let x = 0; x < W; x += pas) {
      const v = Math.round(Math.sin(x / 47 + now / 220) * 1.5) * pas;
      ctx.fillRect(x, niveau + v, pas, H - niveau - v + pas);
    }
    // Bulles carrées qui remontent
    ctx.fillStyle = 'rgba(255,255,255,.7)';
    bulles.forEach(u => { const y = (u.y - u.v * (t - .55) * 2.2) * H, s = Math.round(pas * u.s); if (y > niveau) ctx.fillRect(Math.round(u.x * W / pas) * pas, Math.round(y / pas) * pas, s, s); });
  }
  function frame(now) {
    if (!t0) t0 = now;
    const t = fin ? 1 : Math.min(1, (now - t0) / DUREE);
    ctx.clearRect(0, 0, W, H);
    const b = image(t); eau(t, b, now);
    if (t >= .82 && !arrive) { arrive = true; arrivee(); }
    cv.style.opacity = t < .08 ? t / .08 : t > .84 ? Math.max(0, 1 - (t - .84) / .16) : 1;
    if (t < 1) raf = requestAnimationFrame(frame); else cv.remove();
  }
  cv.addEventListener('click', () => { fin = true; });
  raf = requestAnimationFrame(frame);
}
