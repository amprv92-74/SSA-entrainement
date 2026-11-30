// Format « reperage_3d » : trouver les éléments à risque dans une scène. Alternative accessible : liste des éléments.
import { creerMonde, webglDispo, chargerThree } from '../3d/engine.js';
export { chargerThree };
import { SCENES } from '../3d/scenes/bassin.js';
import { esc, defsHTML } from './qcm.js';

export function renderReperage(q, stage, sheet, { reduire, onFin }) {
  const ids = Object.keys(q.cibles), risques = ids.filter(i => q.cibles[i].risque);
  const etat = Object.fromEntries(risques.map(i => [i, { trouve: false, erreursAvant: 0, indice: false }]));
  let erreurs = 0, trouves = 0, indiceDonne = null, monde = null, tmp = null, objets = {};
  stage.innerHTML = `<canvas aria-hidden="true"></canvas>
    <div class="hud"><span class="count" aria-live="polite">0 / ${risques.length}</span></div>
    <div class="tools"><button type="button" class="round" data-t="rot" aria-label="Tourner la scène d'un quart de tour">⟳</button>
    <button type="button" class="round" data-t="liste" aria-label="Choisir dans la liste des éléments">☰</button>
    <button type="button" class="round" data-t="indice" aria-label="Afficher un indice">?</button></div>
    <div class="liste" hidden></div>`;
  sheet.innerHTML = `<div class="grab"></div>
    <div class="q-head"><span class="chip">${esc(q.etiquette)}</span><span class="chip ghost">${esc(q.notion)}</span></div>
    <h2 class="q-enonce">${esc(q.enonce)}</h2>
    <div class="fb-zone" aria-live="polite"><p class="q-aide">${esc(q.consigne)}</p></div>
    <div class="q-actions"><div class="dots" aria-hidden="true">${risques.map(() => '<i></i>').join('')}</div><span style="flex:1"></span>
    <button type="button" class="btn pri" data-act="fin" disabled>Correction</button></div>`;
  const fbz = sheet.querySelector('.fb-zone'), count = stage.querySelector('.count'), fin = sheet.querySelector('[data-act=fin]');
  const liste = stage.querySelector('.liste');

  if (webglDispo()) {
    monde = creerMonde(stage, stage.querySelector('canvas'), { reduire });
    objets = SCENES[q.scene](monde); monde.render();
    stage.querySelector('canvas').addEventListener('pointerup', e => { const o = monde.viser(e.clientX, e.clientY, Object.values(objets)); if (o) choisir(o.userData.id); });
  } else {
    stage.querySelector('canvas').remove(); liste.hidden = false; liste.classList.add('seule');
    stage.querySelector('[data-t=rot]').hidden = true;
  }
  // Liste des éléments : même logique que le toucher, utilisable au clavier
  liste.innerHTML = `<p>Éléments de la scène</p>` + ids.map(i => `<button type="button" data-id="${i}">${esc(q.cibles[i].label)}</button>`).join('');
  liste.addEventListener('click', e => { const b = e.target.closest('button[data-id]'); if (b) { choisir(b.dataset.id); if (monde) liste.hidden = true; } });
  stage.querySelector('[data-t=rot]').addEventListener('click', () => monde && monde.quartDeTour());
  stage.querySelector('[data-t=liste]').addEventListener('click', () => { liste.hidden = !liste.hidden; if (!liste.hidden) liste.querySelector('button').focus(); });
  stage.querySelector('[data-t=indice]').addEventListener('click', () => {
    const r = risques.find(i => !etat[i].trouve); if (!r) return;
    etat[r].indice = true; indiceDonne = r;
    fbz.innerHTML = `<div class="fb no"><span class="ico">i</span><span><b>Indice.</b> ${esc(q.cibles[r].indice)}</span></div>`;
  });

  function choisir(id) {
    const c = q.cibles[id]; if (!c) return;
    if (c.risque) {
      if (etat[id].trouve) { fbz.innerHTML = `<div class="fb ok"><span class="ico">✓</span><span><b>Déjà trouvé.</b> ${esc(c.label)}.</span></div>`; return; }
      etat[id].trouve = true; etat[id].erreursAvant = erreurs; trouves++;
      if (monde) { monde.retirer(tmp); tmp = null; monde.contour(objets[id], 0x7CF2A0); monde.rebond(objets[id]); }
      liste.querySelector(`[data-id="${id}"]`).classList.add('trouve');
      count.textContent = `${trouves} / ${risques.length}`;
      sheet.querySelectorAll('.dots i')[trouves - 1].classList.add('on');
      fbz.innerHTML = `<div class="fb ok"><span class="ico">✓</span><span><b>${esc(c.label)}.</b> ${esc(c.pourquoi)}</span></div>`;
      if (trouves === risques.length) { fin.disabled = false; fbz.insertAdjacentHTML('beforeend', `<p class="q-aide">Les ${risques.length} situations sont trouvées.</p>`); fin.focus(); }
    } else {
      erreurs++;
      if (monde) { monde.retirer(tmp); tmp = monde.contour(objets[id], 0xE9C46A); }
      fbz.innerHTML = `<div class="fb no nudge"><span class="ico">i</span><span><b>${esc(c.label)}.</b> ${esc(c.pourquoi)} Pas de risque ici, cherche ailleurs.</span></div>`;
    }
  }
  fin.addEventListener('click', () => {
    // Un point par risque trouvé sans indice ; un demi-point avec indice
    const notions = {};
    for (const r of risques) { const n = q.cibles[r].notion; const pts = etat[r].indice ? 0.5 : 1; notions[n] = { pts, n: 1 }; }
    const pts = Object.values(notions).reduce((a, b) => a + b.pts, 0);
    const res = { q, ok: pts === risques.length, pts, total: risques.length, notions, erreurs,
      detail: risques.map(r => ({ label: q.cibles[r].label, pourquoi: q.cibles[r].pourquoi, indice: etat[r].indice })),
      extra: `${q.explication ? `<p class="expl">${esc(q.explication)}</p>` : ''}${defsHTML(q.definitions)}` };
    if (monde) monde.detruire(); monde = null;
    onFin(res);
  });
  return () => { if (monde) monde.detruire(); };
}
