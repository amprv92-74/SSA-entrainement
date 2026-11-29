// Outil « Le carburant du surveillant » : compose ton petit-déjeuner (kcal + jauge sur 5) et calcule ta dépense (MET).
// Données : tableau des portions types (ordres de grandeur Ciqual) et ateliers du circuit BC6-M13. Base de calcul 70 kg pour tous.
import { esc } from './qcm.js';

const D = {"portions": [{"cat": "Pains et céréales", "items": [{"nom": "Baguette", "portion": "1 tartine (1/6 de baguette, 40 g)", "kcal": 110, "g": 23, "p": 3.5}, {"nom": "Pain complet", "portion": "1 tranche (40 g)", "kcal": 95, "g": 17, "p": 3.5}, {"nom": "Pain de mie", "portion": "1 tranche (25 g)", "kcal": 70, "g": 12, "p": 2}, {"nom": "Biscotte", "portion": "1 biscotte (8 g)", "kcal": 30, "g": 6, "p": 1}, {"nom": "Céréales type pétales de maïs", "portion": "1 bol (40 g)", "kcal": 150, "g": 33, "p": 3}, {"nom": "Céréales chocolatées ou fourrées", "portion": "1 bol (40 g)", "kcal": 170, "g": 30, "p": 3}, {"nom": "Muesli", "portion": "1 bol (50 g)", "kcal": 180, "g": 33, "p": 5}, {"nom": "Flocons d'avoine", "portion": "4 c. à soupe (40 g)", "kcal": 150, "g": 24, "p": 5}, {"nom": "Barre de céréales", "portion": "1 barre (25 g)", "kcal": 100, "g": 17, "p": 1.5}]}, {"cat": "Viennoiseries", "items": [{"nom": "Croissant", "portion": "1 (55 g)", "kcal": 230, "g": 25, "p": 4.5}, {"nom": "Pain au chocolat", "portion": "1 (65 g)", "kcal": 280, "g": 30, "p": 5}, {"nom": "Brioche", "portion": "2 tranches (40 g)", "kcal": 150, "g": 20, "p": 3}]}, {"cat": "À tartiner et à sucrer", "items": [{"nom": "Beurre", "portion": "1 noisette (10 g)", "kcal": 75, "g": 0, "p": 0}, {"nom": "Confiture", "portion": "1 c. à soupe (20 g)", "kcal": 50, "g": 12, "p": 0}, {"nom": "Pâte à tartiner chocolat-noisette", "portion": "1 c. à soupe (20 g)", "kcal": 110, "g": 11, "p": 1}, {"nom": "Miel", "portion": "1 c. à café (10 g)", "kcal": 30, "g": 8, "p": 0}, {"nom": "Sucre", "portion": "1 morceau ou 1 c. à café (5 g)", "kcal": 20, "g": 5, "p": 0}, {"nom": "Chocolat en poudre", "portion": "2 c. à soupe (15 g)", "kcal": 60, "g": 12, "p": 1}]}, {"cat": "Produits laitiers, œufs, jambon", "items": [{"nom": "Lait demi-écrémé", "portion": "1 bol (250 ml)", "kcal": 115, "g": 12, "p": 8}, {"nom": "Yaourt nature", "portion": "1 pot (125 g)", "kcal": 70, "g": 6, "p": 5}, {"nom": "Fromage blanc", "portion": "1 portion (100 g)", "kcal": 75, "g": 4, "p": 7}, {"nom": "Fromage", "portion": "1 portion (30 g)", "kcal": 110, "g": 0, "p": 7}, {"nom": "Œuf", "portion": "1 œuf (50 g)", "kcal": 75, "g": 0, "p": 6.5}, {"nom": "Jambon blanc", "portion": "1 tranche (40 g)", "kcal": 45, "g": 0, "p": 8}]}, {"cat": "Fruits et boissons", "items": [{"nom": "Banane", "portion": "1 moyenne", "kcal": 110, "g": 25, "p": 1}, {"nom": "Pomme", "portion": "1 moyenne", "kcal": 80, "g": 18, "p": 0}, {"nom": "Orange", "portion": "1 moyenne", "kcal": 60, "g": 12, "p": 1}, {"nom": "Jus d'orange", "portion": "1 verre (200 ml)", "kcal": 90, "g": 18, "p": 1}, {"nom": "Soda sucré", "portion": "1 canette (33 cl)", "kcal": 140, "g": 35, "p": 0}, {"nom": "Boisson énergisante", "portion": "1 canette (25 cl)", "kcal": 115, "g": 28, "p": 0}, {"nom": "Café, thé, eau (sans sucre)", "portion": "1 tasse ou 1 verre", "kcal": 0, "g": 0, "p": 0}]}], "ateliers": [{"nom": "Squat gobelet", "zone": "Membres inférieurs", "met": 6}, {"nom": "Tirage horizontal", "zone": "Rhomboïdes (entre les omoplates)", "met": 4}, {"nom": "Planche", "zone": "Ceinture abdominale", "met": 4}, {"nom": "Kettlebell swing", "zone": "Membres inférieurs, fessiers, dos", "met": 8}, {"nom": "Écarté d'élastique", "zone": "Deltoïdes postérieurs, trapèze moyen", "met": 4}, {"nom": "Rotations assises (russian twist)", "zone": "Abdominaux obliques", "met": 5}, {"nom": "Fentes alternées", "zone": "Membres inférieurs", "met": 5}, {"nom": "Rowing un bras", "zone": "Grand dorsal", "met": 4}, {"nom": "Mountain climbers", "zone": "Ceinture abdominale", "met": 8, "remplacant": true}, {"nom": "Y-T-W allongé", "zone": "Épaules, haut du dos", "met": 3, "remplacant": true}, {"nom": "Chaise contre le mur", "zone": "Cuisses", "met": 4, "remplacant": true}, {"nom": "Squat et lancer du medecine-ball", "zone": "Membres inférieurs, épaules", "met": 7, "remplacant": true}]};
const POIDS = 70;
// Règles de la jauge du réservoir (5 points + malus)
const FECULENTS = ['Baguette', 'Pain complet', 'Pain de mie', 'Biscotte', 'Céréales type pétales de maïs', 'Céréales chocolatées ou fourrées', 'Muesli', "Flocons d'avoine"];
const PROTEINES = ['Lait demi-écrémé', 'Yaourt nature', 'Fromage blanc', 'Fromage', 'Œuf', 'Jambon blanc'];
const FRUITS = ['Banane', 'Pomme', 'Orange'];
const BOISSONS_SUCREES = ['Soda sucré', 'Boisson énergisante'];
const TRES_SUCRES = ['Croissant', 'Pain au chocolat', 'Brioche', 'Pâte à tartiner chocolat-noisette', 'Céréales chocolatées ou fourrées', 'Barre de céréales'];
const MOMENTS = [['jeun', "À jeun, ou moins de 30 min avant l'effort", 0], ['court', '30 min à 1 h avant', 0], ['bon', '1 à 4 h avant', 1], ['long', 'Plus de 4 h avant', 0]];
const ZONES = [[5, 'Plein complet', 'Tu pars avec tout ce qu’il faut.', 'ok'], [3, 'Plein partiel', 'Ajoute ce qui manque : souvent un laitage, un fruit ou de l’eau.', 'warn'], [0, 'Réserve', 'Tu risques de manquer d’énergie avant la fin de la matinée.', 'ko']];

const CSS = `.oc-tabs{display:flex;gap:8px}.oc-cat{margin:14px 0 6px;font-size:.8rem;color:var(--gold);text-transform:uppercase;letter-spacing:.06em}
.oc-row{display:flex;align-items:center;gap:10px;background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:8px 10px;margin-bottom:6px}
.oc-row .grow{flex:1;min-width:0}.oc-row b{display:block;font-weight:600}.oc-row small{color:var(--muted)}
.oc-n{display:flex;align-items:center;gap:6px}.oc-n button{width:36px;height:36px;border-radius:50%;border:1px solid var(--line);background:var(--surface-2);font-size:1.2rem;cursor:pointer}
.oc-n span{min-width:1.4em;text-align:center;font-weight:700}
.oc-tot{position:sticky;top:0;z-index:2;background:var(--surface-2);border:1px solid var(--line);border-radius:12px;padding:12px 14px;display:flex;gap:16px;flex-wrap:wrap;justify-content:space-between}
.oc-tot div{display:flex;flex-direction:column}.oc-tot b{font-size:1.4rem}.oc-tot small{color:var(--muted)}
.oc-j{border-radius:12px;padding:14px;border:1px solid var(--line);background:var(--surface)}
.oc-j ul{list-style:none;padding:0;margin:8px 0}.oc-j li{padding:3px 0}.oc-score{font-size:2rem;font-weight:700}
.oc-ok{color:var(--ok)}.oc-warn{color:var(--warn)}.oc-ko{color:var(--ko)}
.oc-q label{display:flex;gap:8px;align-items:center;margin:6px 0}.oc-q select{font:inherit;padding:8px;border-radius:8px;background:var(--surface-2);color:var(--fg);border:1px solid var(--line);max-width:100%}`;

export function renderOutilCarburant(main, quitter) {
  const etat = { onglet: 'dej', q: {}, eau: false, moment: 'bon', passages: {}, duree: 40, forfaits: true };
  if (!document.getElementById('oc-css')) { const s = document.createElement('style'); s.id = 'oc-css'; s.textContent = CSS; document.head.appendChild(s); }
  const tous = D.portions.flatMap(c => c.items);
  const qte = n => etat.q[n] || 0;
  const totalDej = () => tous.reduce((a, i) => { const k = qte(i.nom); return { kcal: a.kcal + k * i.kcal, g: a.g + k * i.g, p: a.p + k * i.p }; }, { kcal: 0, g: 0, p: 0 });
  const a = l => l.some(n => qte(n) > 0);
  function jauge() {
    const pts = [
      ['Un féculent (pain, céréales, flocons)', a(FECULENTS)],
      ['Une protéine (lait, yaourt, œuf, jambon…)', a(PROTEINES)],
      ['Un fruit entier (le jus ne compte pas)', a(FRUITS)],
      ["De l'eau bue avant de partir", etat.eau],
      ["Le bon moment (1 à 4 h avant l'effort)", MOMENTS.find(m => m[0] === etat.moment)[2] === 1]];
    const sucres = TRES_SUCRES.reduce((s, n) => s + qte(n), 0);
    const malus = a(BOISSONS_SUCREES) || sucres > 2;
    const score = Math.max(0, pts.filter(x => x[1]).length - (malus ? 1 : 0));
    return { pts, malus, score, zone: ZONES.find(z => score >= z[0]) };
  }
  function depense() {
    const h = etat.duree / 3600;
    const at = D.ateliers.reduce((s, x) => s + (etat.passages[x.nom] || 0) * x.met * POIDS * h, 0);
    return { at, total: at + (etat.forfaits ? 140 : 0) };
  }
  function vueDej() {
    const t = totalDej(), j = jauge();
    return `<div class="oc-tot" aria-live="polite"><div><b>${Math.round(t.kcal / 10) * 10}</b><small>kcal</small></div><div><b>${Math.round(t.g)}</b><small>g de glucides</small></div><div><b>${Math.round(t.p)}</b><small>g de protéines</small></div><div><b class="oc-${j.zone[3]}">${j.score}/5</b><small>jauge</small></div></div>
      ${D.portions.map(c => `<div class="oc-cat">${esc(c.cat)}</div>${c.items.map(i => `<div class="oc-row"><div class="grow"><b>${esc(i.nom)}</b><small>${esc(i.portion)} · ${i.kcal} kcal</small></div>
        <div class="oc-n"><button type="button" data-m="${esc(i.nom)}" aria-label="Retirer ${esc(i.nom)}">−</button><span>${qte(i.nom)}</span><button type="button" data-p="${esc(i.nom)}" aria-label="Ajouter ${esc(i.nom)}">+</button></div></div>`).join('')}`).join('')}
      <div class="oc-q oc-j"><b>Et aussi</b>
        <label><input type="checkbox" id="oc-eau" ${etat.eau ? 'checked' : ''}> J'ai bu un grand verre d'eau avant de partir</label>
        <label for="oc-mom">Je l'ai pris :</label><select id="oc-mom">${MOMENTS.map(m => `<option value="${m[0]}" ${m[0] === etat.moment ? 'selected' : ''}>${esc(m[1])}</option>`).join('')}</select></div>
      <div class="oc-j"><b>Ma jauge du réservoir</b><div class="oc-score oc-${j.zone[3]}">${j.score}/5 · ${esc(j.zone[1])}</div><p>${esc(j.zone[2])}</p>
        <ul>${j.pts.map(p => `<li>${p[1] ? '✓' : '○'} ${esc(p[0])}</li>`).join('')}${j.malus ? '<li class="oc-ko">−1 soda, boisson énergisante ou plus de 2 produits très sucrés ou gras</li>' : ''}</ul>
        <p class="note">La jauge ne juge pas la personne : elle dit si le réservoir est prêt pour l'effort. Les kcal sont des ordres de grandeur.</p></div>
      <button type="button" class="btn sec" data-a="raz">Recommencer</button>`;
  }
  function vueDep() {
    const d = depense(), t = totalDej();
    return `<div class="oc-tot" aria-live="polite"><div><b>${Math.round(d.total)}</b><small>kcal dépensées</small></div><div><b>${Math.round(t.kcal / 10) * 10}</b><small>kcal du petit-déj</small></div></div>
      <p class="note">kcal = MET × poids × durée (h). Base de calcul : ${POIDS} kg pour tous. Le MET dit combien de fois l'activité dépense plus que le repos assis.</p>
      <div class="oc-q oc-j"><label for="oc-du">Durée d'un passage :</label><select id="oc-du">${[30, 40, 45, 60].map(s => `<option value="${s}" ${s === etat.duree ? 'selected' : ''}>${s} s</option>`).join('')}</select>
        <label><input type="checkbox" id="oc-fo" ${etat.forfaits ? 'checked' : ''}> Ajouter l'échauffement, les changements, les récupérations et le retour au calme (≈ 140 kcal)</label></div>
      ${D.ateliers.map(x => `<div class="oc-row"><div class="grow"><b>${esc(x.nom)}${x.remplacant ? ' <small>(remplaçant)</small>' : ''}</b><small>${esc(x.zone)} · MET ${x.met} · ≈ ${(x.met * POIDS * etat.duree / 3600).toFixed(1).replace('.', ',')} kcal par passage</small></div>
        <div class="oc-n"><button type="button" data-dm="${esc(x.nom)}" aria-label="Retirer un passage">−</button><span>${etat.passages[x.nom] || 0}</span><button type="button" data-dp="${esc(x.nom)}" aria-label="Ajouter un passage">+</button></div></div>`).join('')}
      <div class="oc-j"><b>Ce qu'on en retient</b><p>Le circuit brûle moins qu'on ne le croit. Le petit-déjeuner n'est pas une dette à « brûler » : c'est le carburant de toute la matinée. Ce qui compte, c'est sa qualité et le moment où on le prend.</p></div>`;
  }
  function rendu() {
    main.innerHTML = `<div class="scr"><div class="act-top"><button type="button" class="round" data-a="quitter" aria-label="Quitter l'outil">‹</button><span class="act-titre">Le carburant du surveillant</span></div>
      <div class="pills" role="tablist"><button type="button" role="tab" class="pill ${etat.onglet === 'dej' ? 'on' : ''}" aria-selected="${etat.onglet === 'dej'}" data-tab="dej">Compose ton petit-déj</button><button type="button" role="tab" class="pill ${etat.onglet === 'dep' ? 'on' : ''}" aria-selected="${etat.onglet === 'dep'}" data-tab="dep">Calcule ta dépense</button></div>
      ${etat.onglet === 'dej' ? vueDej() : vueDep()}</div>`;
  }
  function clic(e) {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.a === 'quitter') return quitter();
    if (d.tab) etat.onglet = d.tab;
    else if (d.p) etat.q[d.p] = qte(d.p) + 1;
    else if (d.m) etat.q[d.m] = Math.max(0, qte(d.m) - 1);
    else if (d.dp) etat.passages[d.dp] = (etat.passages[d.dp] || 0) + 1;
    else if (d.dm) etat.passages[d.dm] = Math.max(0, (etat.passages[d.dm] || 0) - 1);
    else if (d.a === 'raz') { etat.q = {}; etat.eau = false; etat.moment = 'bon'; }
    else return;
    const y = window.scrollY; rendu(); window.scrollTo(0, y);
  }
  function change(e) {
    const t = e.target;
    if (t.id === 'oc-eau') etat.eau = t.checked;
    else if (t.id === 'oc-mom') etat.moment = t.value;
    else if (t.id === 'oc-du') etat.duree = +t.value;
    else if (t.id === 'oc-fo') etat.forfaits = t.checked;
    else return;
    const y = window.scrollY; rendu(); window.scrollTo(0, y);
  }
  rendu();
  // Écouteurs posés après le clic d'ouverture (sinon il remonte jusqu'ici)
  const t = setTimeout(() => { main.addEventListener('click', clic); main.addEventListener('change', change); }, 0);
  return () => { clearTimeout(t); main.removeEventListener('click', clic); main.removeEventListener('change', change); };
}
