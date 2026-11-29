// Rendu des formats texte : « qcm » (une bonne réponse) et « multi » (une ou plusieurs)
import { estJuste, CERTITUDES } from '../pedagogy/engine.js';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export { esc };

export function defsHTML(defs) {
  if (!defs || !defs.length) return '';
  return `<div class="defs">${defs.map(([t, d]) => `<p><b>${esc(t)}</b> : ${esc(d)}</p>`).join('')}</div>`;
}

// mode « lecon » : correction immédiate, indice et deuxième essai. mode « examen » : réponse enregistrée sans correction.
export function renderTexte(q, el, { mode, onFin, reponseExamen }) {
  const multi = q.format === 'multi';
  let choix = new Set(reponseExamen || []), essai = 1, cert = null, faux = new Set();
  const lettre = i => String.fromCharCode(65 + i);
  el.innerHTML = `
    <div class="q-head"><span class="chip">${esc(q.etiquette && q.etiquette !== q.enonce ? q.etiquette : (multi ? 'Plusieurs réponses possibles' : 'QCM'))}</span><span class="chip ghost">${esc(q.notion)}</span></div>
    <h2 class="q-enonce">${esc(q.enonce)}</h2>
    ${multi ? '<p class="q-aide">Coche toutes les affirmations justes.</p>' : ''}
    <div class="opts" role="${multi ? 'group' : 'radiogroup'}"></div>
    ${mode === 'lecon' ? `<div class="cert" aria-label="Ta certitude"><span>Ta certitude :</span>${CERTITUDES.map((c, i) => `<button type="button" data-c="${i}">${c}</button>`).join('')}</div>` : ''}
    <div class="fb-zone" aria-live="polite"></div>
    <div class="q-actions"><button type="button" class="btn pri" data-act="valider" ${mode === 'lecon' ? 'disabled' : ''}>${mode === 'lecon' ? 'Valider' : 'Question suivante'}</button></div>`;
  const opts = el.querySelector('.opts'), fbz = el.querySelector('.fb-zone'), btn = el.querySelector('[data-act]');
  q.choix.forEach((c, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'opt'; b.dataset.i = i;
    b.setAttribute('role', multi ? 'checkbox' : 'radio');
    b.innerHTML = `<span class="k">${lettre(i)}</span><span class="t">${esc(c)}</span>`;
    b.addEventListener('click', () => {
      if (el.dataset.fini) return;
      if (multi) choix.has(i) ? choix.delete(i) : choix.add(i); else choix = new Set([i]);
      maj(); if (mode === 'examen') onFin({ choix: [...choix], provisoire: true });
    });
    opts.appendChild(b);
  });
  function maj() {
    opts.querySelectorAll('.opt').forEach(b => { const on = choix.has(+b.dataset.i); b.classList.toggle('sel', on); b.setAttribute('aria-checked', on); });
    if (mode === 'lecon') btn.disabled = choix.size === 0;
  }
  el.querySelectorAll('.cert button').forEach(b => b.addEventListener('click', () => {
    cert = +b.dataset.c; el.querySelectorAll('.cert button').forEach(x => x.classList.toggle('on', x === b));
  }));
  maj();

  btn.addEventListener('click', () => {
    if (mode === 'examen') { onFin({ choix: [...choix] }); return; }
    if (btn.dataset.act === 'suivant') { onFin(resultat); return; }
    const ok = estJuste(q, choix);
    if (!ok && essai === 1) {
      // Premier essai faux : on marque les choix faux, on donne un indice, deuxième essai
      essai = 2;
      [...choix].filter(i => !q.reponse.includes(i)).forEach(i => faux.add(i));
      opts.querySelectorAll('.opt').forEach(b => b.classList.toggle('faux', faux.has(+b.dataset.i)));
      const indice = q.indice || (multi ? 'Reprends chaque affirmation une par une : est-elle vraie dans tous les cas ?' : 'Élimine d\'abord les réponses impossibles, puis relis l\'énoncé.');
      fbz.innerHTML = `<div class="fb no"><span class="ico">i</span><span><b>Pas tout à fait.</b> ${esc(indice)} Tu as un deuxième essai.</span></div>`;
      return;
    }
    // Correction
    el.dataset.fini = '1';
    opts.querySelectorAll('.opt').forEach(b => { const i = +b.dataset.i; b.classList.remove('sel', 'faux');
      if (q.reponse.includes(i)) b.classList.add('ok'); else if (choix.has(i)) b.classList.add('ko'); b.disabled = true; });
    const pts = ok ? (essai === 1 ? 1 : 0.5) : 0;
    resultat = { q, ok, essai, pts, cert, choix: [...choix], notions: { [q.notion]: { pts, n: 1 } }, remediation: q.remediation };
    const titre = ok ? (essai === 1 ? 'Bonne réponse.' : 'Bonne réponse au deuxième essai.') : 'Ce n\'est pas ça.';
    const bonne = ok ? '' : ` La bonne réponse : ${q.reponse.map(lettre).join(', ')}.`;
    const hasard = ok && cert === 2 ? ' Tu as répondu au hasard : relis l\'explication pour t\'en souvenir.' : '';
    fbz.innerHTML = `<div class="fb ${ok ? 'ok' : 'ko'}"><span class="ico">${ok ? '✓' : '✕'}</span><span><b>${titre}</b>${bonne}${hasard}</span></div>
      ${q.explication ? `<p class="expl">${esc(q.explication)}</p>` : ''}${defsHTML(q.definitions)}`;
    btn.textContent = 'Continuer'; btn.dataset.act = 'suivant'; btn.disabled = false; btn.focus();
  });
  let resultat = null;
}
