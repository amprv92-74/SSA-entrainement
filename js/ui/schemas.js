// Schémas des synthèses de cours. Chaque schéma se monte dans un <figure data-sch="id"> et renvoie une fonction de nettoyage.
// Les schémas dynamiques respectent le réglage « animations réduites » : pas de lecture automatique, tout reste manipulable à la main.
import { ISO } from './iso.js';
import { ILLUS } from './illus.js';
const svgNS = 'http://www.w3.org/2000/svg';
const $ = (el, s) => el.querySelector(s);

// ---------- 1 · Courbe de surcompensation : on place la séance suivante, on voit l'effet sur 4 séances ----------
// Niveau relatif au niveau de départ (0). Courbe pédagogique, sans échelle de temps.
const niv = t => t < -8 ? 0 : t < 0 ? -30 * (t + 8) / 8 : -30 * Math.exp(-t / 8) + 18 * Math.pow(t / 48, 3) * Math.exp(3 * (1 - t / 48));
const T0 = -14, T1 = 140, W = 320, H = 150, Y = v => 70 - v * 1.9, X = t => 8 + (t - T0) / (T1 - T0) * (W - 16);
function chemin(f, a, b, x, y, n = 90) { let d = ''; for (let i = 0; i <= n; i++) { const t = a + (b - a) * i / n; d += (i ? 'L' : 'M') + x(t).toFixed(1) + ' ' + y(f(t)).toFixed(1); } return d; }
function verdict(t) {
  const v = niv(t);
  if (v >= 10) return ['ok', 'Au bon moment', 'Tu recharges pendant la fenêtre : chaque séance repart d\'un peu plus haut. Tu progresses.'];
  if (t < 48) return ['ko', 'Trop tôt', 'Tu recharges avant d\'avoir récupéré : chaque séance part plus bas que la précédente. Tu travailles beaucoup et tu recules.'];
  return ['warn', 'Trop tard', 'Le bénéfice est retombé : chaque séance repart du même point. Tu ne progresses pas.'];
}
function courbe(fig, red) {
  const fen = []; for (let t = 0; t <= T1; t++) if (niv(t) >= 10) fen.push(t);
  const pts = [[-4, '1'], [3, '2'], [16, '3'], [48, '4'], [112, '5']];
  fig.innerHTML = `<figcaption>La courbe à cinq temps · place ta séance suivante</figcaption>
    <svg viewBox="0 0 ${W} ${H}" class="sch-svg ${red ? '' : 'trace'}" role="img" aria-label="Courbe de surcompensation : charge, fatigue, récupération, surcompensation, retour">
      <rect x="${X(fen[0])}" y="6" width="${X(fen[fen.length - 1]) - X(fen[0])}" height="${H - 20}" class="sch-fen"/>
      <text x="${(X(fen[0]) + X(fen[fen.length - 1])) / 2}" y="18" class="sch-t c">fenêtre</text>
      <line x1="8" x2="${W - 8}" y1="${Y(0)}" y2="${Y(0)}" class="sch-base"/><text x="${W - 10}" y="${Y(0) + 13}" class="sch-t e">niveau de départ</text>
      <path d="${chemin(niv, T0, T1, X, Y)}" class="sch-ligne"/>
      ${pts.map(([t, n]) => `<g class="sch-num"><circle cx="${X(t)}" cy="${Y(niv(t))}" r="8"/><text x="${X(t)}" y="${Y(niv(t)) + 3.5}">${n}</text></g>`).join('')}
      <line class="sch-cur" y1="6" y2="${H - 14}"/><circle class="sch-pt" r="6"/>
      <text x="${X(0)}" y="${H - 2}" class="sch-t c">séance</text><text x="${W - 10}" y="${H - 2}" class="sch-t e">temps →</text>
    </svg>
    <p class="sch-leg">1 Charge · 2 Fatigue · 3 Récupération · 4 Surcompensation · 5 Retour</p>
    <label class="sch-lab">Quand fais-tu la séance suivante ?<input type="range" min="4" max="${T1}" value="12" aria-label="Moment de la séance suivante"></label>
    <div class="sch-row"><span>plus tôt</span><span>plus tard</span></div>
    <p class="sch-verdict" aria-live="polite"></p>
    <svg viewBox="0 0 ${W} 90" class="sch-svg" role="img" aria-label="Effet sur quatre séances répétées"><line x1="8" x2="${W - 8}" y1="45" y2="45" class="sch-base"/><path class="sch-rep"/></svg>
    <p class="sch-leg">Ce que donnent 4 séances placées à ce moment-là. Schéma non à l'échelle.</p>`;
  const inp = $(fig, 'input'), cur = $(fig, '.sch-cur'), pt = $(fig, '.sch-pt'), out = $(fig, '.sch-verdict'), rep = $(fig, '.sch-rep');
  const maj = () => {
    const t = +inp.value, [cl, tit, txt] = verdict(t);
    cur.setAttribute('x1', X(t)); cur.setAttribute('x2', X(t)); pt.setAttribute('cx', X(t)); pt.setAttribute('cy', Y(niv(t)));
    fig.dataset.v = cl; out.innerHTML = `<b>${tit}.</b> ${txt}`;
    // 4 cycles de même largeur, chacun repart du niveau atteint au moment de la recharge
    let d = '', o = 0; const L = (W - 16) / 4, k = 1.1;
    for (let c = 0; c < 4; c++) { d += chemin(u => o + niv(u), 0, t, u => 8 + c * L + u / t * L, v => 45 - v * k, 30).replace(c ? /^M/ : /^$/, 'L'); o += niv(t); }
    rep.setAttribute('d', d);
  };
  inp.addEventListener('input', maj); maj();
  return () => {};
}

// ---------- 2 · Délais repères : choisir une séance, voir combien de temps attendre ----------
const DELAIS = [['Endurance facile', 12, 24, 'Peu de dégâts, réserves peu entamées.'], ['Endurance soutenue et longue', 24, 48, 'Les réserves de sucre sont bien entamées.'],
  ['Sprints, efforts courts et intenses', 48, 72, 'Le système nerveux et les fibres rapides mettent du temps à revenir.'], ['Charges lourdes en musculation', 48, 72, 'Microlésions et fatigue nerveuse sur le groupe sollicité.'],
  ['Gainage, mobilité, technique', 12, 24, 'Charge faible : peut même servir de récupération active.'], ['Séance inhabituelle, beaucoup de freinage', 72, 96, 'C\'est ce type d\'effort qui abîme le plus les fibres.']];
function delais(fig) {
  fig.innerHTML = `<figcaption>Combien de temps attendre avant de refaire la même séance ?</figcaption>
    <div class="sch-chips">${DELAIS.map((d, i) => `<button type="button" data-i="${i}">${d[0]}</button>`).join('')}</div>
    <div class="sch-axe"><div class="sch-plage"></div>${[0, 24, 48, 72, 96].map(h => `<span style="left:${h / 96 * 100}%">${h === 96 ? '96 h' : h + ' h'}</span>`).join('')}</div>
    <p class="sch-verdict" aria-live="polite"></p><p class="sch-leg">Des repères, pas une loi : compte en heures, pas en sensations.</p>`;
  const pl = $(fig, '.sch-plage'), out = $(fig, '.sch-verdict');
  const choisir = i => {
    const [lib, a, b, pq] = DELAIS[i];
    fig.querySelectorAll('[data-i]').forEach(x => x.classList.toggle('on', +x.dataset.i === i));
    pl.style.left = a / 96 * 100 + '%'; pl.style.width = (b - a) / 96 * 100 + '%'; pl.classList.toggle('ouvert', b === 96);
    out.innerHTML = `<b>${b === 96 ? '72 h et parfois plus' : a + ' à ' + b + ' h'}</b> après « ${lib.toLowerCase()} ». ${pq}`;
  };
  fig.querySelectorAll('[data-i]').forEach(x => x.addEventListener('click', () => choisir(+x.dataset.i))); choisir(0);
  return () => {};
}

// ---------- 3 · Horloges de récupération : le temps passe, chaque système se recharge à son rythme ----------
const HORL = [['Phosphocréatine', 3, 5, '3 à 5 min'], ['Lactate éliminé', 30, 60, '30 min à 1 h'], ['Glycogène (sucre stocké)', 1440, 2880, '24 à 48 h'],
  ['Fibres musculaires', 1440, 4320, '1 à 3 jours'], ['Cœur et vaisseaux', 20160, 40320, 'plusieurs semaines']];
const duree = m => m < 60 ? Math.round(m) + ' min' : m < 1440 ? Math.round(m / 60) + ' h' : m < 10080 ? Math.round(m / 1440) + ' jour' + (m >= 2880 ? 's' : '') : Math.round(m / 10080) + ' semaine' + (m >= 20160 ? 's' : '');
function horloges(fig, red) {
  fig.innerHTML = `<figcaption>Les horloges de récupération</figcaption>
    <label class="sch-lab">Temps écoulé depuis l'effort : <b class="sch-t-out"></b><input type="range" min="0" max="1000" value="0" aria-label="Temps écoulé depuis l'effort"></label>
    <button type="button" class="sch-btn">▶ Faire passer le temps</button>
    <div class="sch-horl">${HORL.map(h => `<div><span>${h[0]}<small>${h[3]}</small></span><i><b></b></i><em></em></div>`).join('')}</div>
    <p class="sch-leg">Tu peux être récupéré pour la technique et pas pour un nouvel effort lourd.</p>`;
  const inp = $(fig, 'input'), lignes = [...fig.querySelectorAll('.sch-horl > div')], btn = $(fig, '.sch-btn'), tOut = $(fig, '.sch-t-out');
  const minutes = () => Math.pow(10, +inp.value / 1000 * Math.log10(60480)); // 1 min → 6 semaines, échelle logarithmique
  const maj = () => {
    const m = minutes(); tOut.textContent = duree(m);
    HORL.forEach(([, a, b], i) => { const p = Math.min(1, m / b), l = lignes[i]; l.querySelector('b').style.width = p * 100 + '%';
      l.querySelector('em').textContent = m >= b ? 'rechargé' : m >= a ? 'presque' : 'en cours'; l.className = m >= b ? 'ok' : m >= a ? 'warn' : ''; });
  };
  let raf = 0;
  btn.addEventListener('click', () => {
    if (red) { inp.value = 1000; return maj(); }
    cancelAnimationFrame(raf); const t0 = performance.now(), v0 = +inp.value >= 1000 ? 0 : +inp.value;
    const pas = now => { inp.value = Math.min(1000, v0 + (now - t0) / 6); maj(); if (+inp.value < 1000) raf = requestAnimationFrame(pas); };
    raf = requestAnimationFrame(pas);
  });
  inp.addEventListener('input', () => { cancelAnimationFrame(raf); maj(); }); maj();
  return () => cancelAnimationFrame(raf);
}

// ---------- 4 · Les trois filières : la durée de l'effort change la part de chacune ----------
const FIL = [['Anaérobie alactique', 'fa'], ['Anaérobie lactique', 'fl'], ['Aérobie', 'fo']];
function parts(t) { // parts indicatives, toujours toutes présentes (chevauchement)
  const A = Math.exp(-Math.pow(t / 9, 1.6)), L = Math.exp(-Math.pow((Math.log(t) - Math.log(40)) / 0.85, 2)), O = 1 / (1 + Math.exp(-(Math.log(t) - Math.log(95)) / 0.45));
  const b = .06, s = A + L + O + 3 * b; return [A + b, L + b, O + b].map(x => x / s);
}
const EX_FIL = ['Le plongeon, le départ, les premiers mètres de nage rapide.', 'La nage d\'approche rapide, la fin d\'un 100 m à fond : les bras « brûlent ».', 'La surveillance, la nage longue, la récupération entre deux interventions.'];
const sec = s => s < 60 ? Math.round(s) + ' s' : (s / 60).toFixed(s < 600 ? 1 : 0).replace('.0', '').replace('.', ',') + ' min';
function filieres(fig, red) {
  fig.innerHTML = `<figcaption>Les trois filières travaillent toujours ensemble</figcaption>
    <label class="sch-lab">Durée de l'effort : <b class="sch-t-out"></b><input type="range" min="0" max="1000" value="120" aria-label="Durée de l'effort"></label>
    <button type="button" class="sch-btn">▶ Lancer un effort qui dure</button>
    <div class="sch-fil">${FIL.map(([n, c]) => `<div class="${c}"><span>${n}</span><i><b></b></i></div>`).join('')}</div>
    <p class="sch-verdict" aria-live="polite"></p><p class="sch-leg">Parts indicatives, schéma non à l'échelle.</p>`;
  const inp = $(fig, 'input'), out = $(fig, '.sch-verdict'), tOut = $(fig, '.sch-t-out'), lignes = [...fig.querySelectorAll('.sch-fil > div')], btn = $(fig, '.sch-btn');
  const t = () => 2 * Math.pow(300, +inp.value / 1000); // 2 s → 10 min
  const maj = () => {
    const p = parts(t()), dom = p.indexOf(Math.max(...p)); tOut.textContent = sec(t());
    lignes.forEach((l, i) => { l.querySelector('b').style.width = p[i] * 100 + '%'; l.classList.toggle('dom', i === dom); });
    out.innerHTML = `<b>Dominante : ${FIL[dom][0].toLowerCase()}.</b> ${EX_FIL[dom]}`;
  };
  let raf = 0;
  btn.addEventListener('click', () => {
    if (red) { inp.value = 1000; return maj(); }
    cancelAnimationFrame(raf); const t0 = performance.now();
    const pas = now => { inp.value = Math.min(1000, (now - t0) / 7); maj(); if (+inp.value < 1000) raf = requestAnimationFrame(pas); };
    raf = requestAnimationFrame(pas);
  });
  inp.addEventListener('input', () => { cancelAnimationFrame(raf); maj(); }); maj();
  return () => cancelAnimationFrame(raf);
}

// ---------- 5 · Échelle des trois sensations, avec un minuteur de tenue ----------
function sensations(fig, red) {
  fig.innerHTML = `<figcaption>L'échelle des trois sensations</figcaption>
    <div class="sch-muscle"><i></i></div>
    <label class="sch-lab">Ce que tu ressens dans la position<input type="range" min="0" max="100" value="30" aria-label="Sensation dans la position"></label>
    <div class="sch-row"><span>étirement</span><span>tension</span><span>douleur</span></div>
    <p class="sch-verdict" aria-live="polite"></p>
    <button type="button" class="sch-btn">▶ Tenir la position 30 s</button><p class="sch-leg sch-chrono">Entre lentement, 20 à 40 s par position, sans à-coups.</p>`;
  const inp = $(fig, 'input'), out = $(fig, '.sch-verdict'), m = $(fig, '.sch-muscle i'), btn = $(fig, '.sch-btn'), ch = $(fig, '.sch-chrono');
  const maj = () => {
    const v = +inp.value, z = v < 55 ? ['ok', 'Étirement : je reste.', 'Tu peux parler normalement, la sensation est supportable.'] : v < 80 ? ['warn', 'Tension : je relâche d\'un cran.', 'Reviens un peu en arrière dans la position.'] : ['ko', 'Douleur : j\'arrête.', 'Si tu ne peux pas parler normalement, tu es allé trop loin.'];
    fig.dataset.v = z[0]; m.style.width = 40 + v * .6 + '%'; out.innerHTML = `<b>${z[1]}</b> ${z[2]}`;
  };
  let tm = 0;
  btn.addEventListener('click', () => {
    clearInterval(tm); let r = 30; ch.textContent = `Tiens… ${r} s`;
    tm = setInterval(() => { r--; ch.textContent = r > 0 ? `Tiens… ${r} s` : 'Relâche doucement. Position suivante.'; if (r <= 0) clearInterval(tm); }, red ? 1000 : 1000);
  });
  inp.addEventListener('input', maj); maj();
  return () => clearInterval(tm);
}

// ---------- 6 · Le circuit du jour : 6 ateliers, 4 tours, en rotation ----------
const ATELIERS = [['Kettlebell swing', 'Force'], ['La flèche debout', 'Force, gainage'], ['Vitesse avec ballon', 'Vitesse'], ['Coordination droite / gauche', 'Coordination'], ['Corde à sauter', 'Endurance'], ['Tirage horizontal et vertical', 'Force']];
// Deux circuits réels : groupe 75 (18/11, lactique, 6 ateliers, 4 tours) et groupe 93 (02/12, aérobie général, 5 ateliers, 3 tours en 40/20)
const CIRCUITS = {
  lactique: { ateliers: ATELIERS, tours: 4, cap: 'Le circuit du jour · 6 ateliers, 4 tours', fin: 'Après le 4e tour : retour au calme en stretching.' },
  aerobie: { ateliers: [['Squat', 'Quadriceps, fessiers'], ['Pompes', 'Pectoraux, triceps'], ['Pont fessier', 'Fessiers, ischios'], ['Mountain climber', 'Gainage en mouvement'], ['Dips', 'Triceps, épaules']], tours: 3,
    cap: 'Le circuit du jour · 5 ateliers, 3 tours en 40/20', fin: '40 s d\'effort, 20 s pour changer, 2 min entre les tours, RPE 6 à 7.' }
};
const circuitDe = cfg => function (fig, red) {
  const A = cfg.ateliers, n = A.length, T = cfg.tours;
  fig.innerHTML = `<figcaption>${cfg.cap}</figcaption>
    <div class="sch-ronde">${A.map(([nom, c], i) => `<div class="st" style="--a:${i * 360 / n - 90}deg"><b>${i + 1}</b><span>${nom}<small>${c}</small></span></div>`).join('')}
      <div class="sch-centre"><b class="tour">Tour 1 / ${T}</b><small class="etat">Prêt</small></div></div>
    <div class="sch-actions"><button type="button" class="sch-btn" data-a="go">▶ Faire tourner</button><button type="button" class="sch-btn sec" data-a="pas">Atelier suivant</button></div>
    <p class="sch-leg">Rotation accélérée pour la démonstration. ${cfg.fin}</p>`;
  const st = [...fig.querySelectorAll('.st')], tour = $(fig, '.tour'), etat = $(fig, '.etat'), go = $(fig, '[data-a="go"]');
  let i = -1, t = 1, tm = 0;
  const avancer = () => {
    i++; if (i === n) { i = 0; t++; }
    if (t > T) { clearInterval(tm); tm = 0; st.forEach(x => x.classList.remove('on')); tour.textContent = 'Retour au calme'; etat.textContent = 'Stretching'; i = -1; t = 1; go.textContent = '▶ Recommencer'; return; }
    st.forEach((x, k) => x.classList.toggle('on', k === i)); tour.textContent = `Tour ${t} / ${T}`; etat.textContent = A[i][0];
  };
  go.addEventListener('click', () => {
    if (tm) { clearInterval(tm); tm = 0; go.textContent = '▶ Reprendre'; return; }
    if (red) return avancer();
    go.textContent = '❚❚ Pause'; avancer(); tm = setInterval(avancer, 900);
  });
  $(fig, '[data-a="pas"]').addEventListener('click', () => { clearInterval(tm); tm = 0; go.textContent = '▶ Faire tourner'; avancer(); });
  return () => clearInterval(tm);
};
const circuit = circuitDe(CIRCUITS.lactique), circuitAerobie = circuitDe(CIRCUITS.aerobie);

// ---------- 7 · Les curseurs : durée d'effort et récupération décident de la filière ----------
// jour : le réglage réel de la séance (curseur de départ et message « c'est le réglage du circuit du jour »)
const EFF = [5, 10, 15, 20, 30, 40, 60, 90, 120, 180, 300];
const curseursDe = jour => function (fig) {
  fig.innerHTML = `<figcaption>Tes réglages décident de la filière</figcaption>
    <label class="sch-lab">Durée d'effort par atelier : <b class="sch-t-out"></b><input type="range" min="0" max="${EFF.length - 1}" value="${EFF.indexOf(jour.e)}" aria-label="Durée d'effort par atelier"></label>
    <div class="sch-chips" role="group" aria-label="Récupération"><button type="button" data-r="c" class="on">Récupération courte</button><button type="button" data-r="l">Récupération longue, complète</button></div>
    ${jour.intensite ? `<div class="sch-chips" role="group" aria-label="Intensité"><button type="button" data-i="m" class="on">Intensité modérée (RPE 6-7)</button><button type="button" data-i="x">Intensité maximale</button></div>` : ''}
    <div class="sch-jauge"><span class="fa">Alactique</span><span class="fl">Lactique</span><span class="fo">Aérobie</span><i></i></div>
    <p class="sch-verdict" aria-live="polite"></p>`;
  const inp = $(fig, 'input'), out = $(fig, '.sch-verdict'), tOut = $(fig, '.sch-t-out'), cur = $(fig, '.sch-jauge i');
  let rec = 'c', int = 'm';
  const maj = () => {
    const e = EFF[+inp.value]; tOut.textContent = sec(e);
    let pos, txt;
    if (e <= 15) { pos = 16; txt = rec === 'l' ? '<b>Anaérobie alactique.</b> Efforts très courts et récupération longue : tu travailles la vitesse. Place ces ateliers en début de circuit.' : '<b>Attention.</b> La vitesse demande une récupération complète : avec une récupération courte, la fatigue l\'annule.'; }
    else if (e <= 90 && jour.intensite && int === 'm' && rec === 'c') { pos = 72; txt = '<b>Aérobie général.</b> Ateliers enchaînés à intensité modérée, sans vraie pause : le cœur reste haut tout le circuit, tu travailles l\'endurance.' + (e === jour.e ? ' <b>C\'est le réglage du circuit du jour (40/20).</b>' : ''); }
    else if (e <= 90) { pos = 50; txt = rec === 'c' ? '<b>Anaérobie lactique.</b> Efforts de 30 s à 1 min 30 à forte intensité et récupération courte' + (jour.lactique ? ' : c\'est le réglage du circuit du jour.' : '.') : '<b>Filière lactique</b> pendant l\'effort, mais la récupération longue te fait repartir frais à chaque atelier.'; }
    else { pos = 84; txt = '<b>Aérobie.</b> Efforts longs et modérés : tu travailles l\'endurance.'; }
    cur.style.left = pos + '%'; out.innerHTML = txt;
  };
  fig.querySelectorAll('[data-r]').forEach(b => b.addEventListener('click', () => { rec = b.dataset.r; fig.querySelectorAll('[data-r]').forEach(x => x.classList.toggle('on', x === b)); maj(); }));
  fig.querySelectorAll('[data-i]').forEach(b => b.addEventListener('click', () => { int = b.dataset.i; fig.querySelectorAll('[data-i]').forEach(x => x.classList.toggle('on', x === b)); maj(); }));
  inp.addEventListener('input', maj); maj();
  return () => {};
};
const curseurs = curseursDe({ e: 40, lactique: true }), curseursAerobie = curseursDe({ e: 40, intensite: true });

// ---------- 8 · Une semaine construite (statique) ----------
const SEM = [['Lun', 'd', 'Dure en bassin'], ['Mar', 'm', 'Muscu haut du corps, gainage'], ['Mer', 'f', 'Endurance facile ou repos'], ['Jeu', 'f', 'Technique, mobilité'],
  ['Ven', 'd', 'Dure en bassin'], ['Sam', 'f', 'Léger ou repos'], ['Dim', 'r', 'Repos complet']];
function semaine(fig) {
  fig.innerHTML = `<figcaption>Une semaine construite : deux séances dures, loin l'une de l'autre</figcaption>
    <div class="sch-sem">${SEM.map(([j, c, l]) => `<div class="${c}"><b>${j}</b><span>${l}</span></div>`).join('')}</div>
    <p class="sch-leg"><i class="d"></i>dure <i class="m"></i>moyenne <i class="f"></i>facile <i class="r"></i>repos · Quatre jours entre les deux séances dures. Un modèle de travail, pas un programme imposé.</p>`;
  return () => {};
}

// ---------- 9 · Avant, après ou à part : le même étirement ne fait pas le même effet selon le moment ----------
const MOM = [
  ['Avant la nage', 'Préparer l\'articulation et le geste, monter en amplitude sans fatiguer.', 'Mobilisation articulaire, puis étirement dynamique. 5 à 8 min au total.', 'Les maintiens statiques longs : au-delà d\'une trentaine de secondes, ils baissent un moment la force et la vitesse.'],
  ['Après la nage', 'Revenir à la longueur de repos, accompagner la descente en régime.', 'Statique passif léger : 15 à 20 s par position, sans chercher le maximum.', 'Chercher l\'amplitude maximale sur un muscle fatigué et déjà micro-lésé.'],
  ['Séance dédiée', 'Gagner réellement de l\'amplitude : c\'est le seul moment où le gain se construit.', 'Tous les types, y compris les plus exigeants. 20 à 30 min, 2 à 3 fois par semaine.', 'La placer juste avant ou juste après une séance intense.']];
function moments(fig) {
  fig.innerHTML = `<figcaption>Quel étirement, à quel moment ?</figcaption>
    <div class="sch-chips">${MOM.map((m, i) => `<button type="button" data-i="${i}">${m[0]}</button>`).join('')}</div>
    <dl class="sch-mom"><div><dt>Objectif</dt><dd></dd></div><div><dt>Ce qu'on fait</dt><dd></dd></div><div class="ko"><dt>À éviter</dt><dd></dd></div></dl>
    <p class="sch-leg">Avant, on bouge pour préparer. Après, on relâche pour revenir. C'est dans une séance à part qu'on gagne.</p>`;
  const dd = [...fig.querySelectorAll('.sch-mom dd')];
  const choisir = i => {
    fig.querySelectorAll('[data-i]').forEach(x => x.classList.toggle('on', +x.dataset.i === i));
    MOM[i].slice(1).forEach((t, k) => { dd[k].textContent = t; });
  };
  fig.querySelectorAll('[data-i]').forEach(x => x.addEventListener('click', () => choisir(+x.dataset.i))); choisir(0);
  return () => {};
}

// ---------- 10 · Le bulletin de paie : chaque ligne de cotisation finance un droit ----------
const BUL = [
  ['Assurance maladie', 'Médecin, médicaments, hôpital. Plus de part salariale depuis 2018 : l\'employeur seul finance cette ligne.'],
  ['Vieillesse et retraite complémentaire', 'Ta retraite de demain. Agirc et Arrco ont fusionné en 2019.'],
  ['Accident du travail', 'Prise en charge à 100 % si l\'accident a lieu au travail, à condition que l\'employeur le déclare.'],
  ['Assurance chômage', 'Une indemnisation si tu perds ton emploi. Plus de part salariale depuis 2018. Pôle emploi s\'appelle France Travail depuis 2024.'],
  ['Prévoyance et mutuelle', 'Un capital ou une rente en cas de décès ou d\'invalidité. Mutuelle collective obligatoire pour tout salarié depuis 2016.'],
  ['Formation professionnelle', 'Ton CPF (compte personnel de formation), crédité en euros, plafonné à 5 000 €.']];
function bulletin(fig) {
  fig.innerHTML = `<figcaption>Touche une ligne du bulletin : quel droit finance-t-elle ?</figcaption>
    <div class="sch-bul">
      <div class="tete"><span>Salaire brut</span><em>le vrai salaire, celui du contrat</em></div>
      ${BUL.map((b, i) => `<button type="button" data-i="${i}"><span>${b[0]}</span><em>cotisation</em></button>`).join('')}
      <div class="pied"><span>Net à payer</span><em>ce qui arrive sur ton compte</em></div>
    </div>
    <p class="sch-verdict" aria-live="polite"></p>
    <p class="sch-leg">Bulletin simplifié, sans montants. Le bulletin clarifié indique aussi le « total versé par l'employeur » : ton brut plus ses cotisations patronales.</p>`;
  const out = $(fig, '.sch-verdict');
  const choisir = i => {
    fig.querySelectorAll('[data-i]').forEach(x => x.classList.toggle('on', +x.dataset.i === i));
    out.innerHTML = `<b>${BUL[i][0]}.</b> ${BUL[i][1]}`;
  };
  fig.querySelectorAll('[data-i]').forEach(x => x.addEventListener('click', () => choisir(+x.dataset.i))); choisir(0);
  return () => {};
}

const SCHEMAS = { courbe, delais, horloges, filieres, sensations, circuit, curseurs, semaine, moments, bulletin, 'circuit-aerobie': circuitAerobie, 'curseurs-aerobie': curseursAerobie, ...ISO, ...ILLUS };
// Liste lisible des schémas dynamiques (pour l'aide)
export const DYNAMIQUES = ['courbe', 'delais', 'horloges', 'filieres', 'sensations', 'circuit', 'curseurs', 'moments', 'bulletin', 'circuit-aerobie', 'curseurs-aerobie'];
export function monterSchemas(racine, reduit) {
  const fins = [...racine.querySelectorAll('[data-sch]')].map(f => (SCHEMAS[f.dataset.sch] || (() => () => {}))(f, reduit));
  return () => fins.forEach(f => f());
}
