// Application SSA : navigation, écrans, sessions. Contenus dans data/, moteur dans pedagogy/, rendus dans questions/ et 3d/.
import { getModules, getFichier, toutesQuestions, getSyntheses, getCoursAnatomie, getFiche } from './core/data.js';
import { plonger } from './ui/plongee.js';
import { store } from './core/store.js';
import { tirageLecon, tirageExamen, bilan, statut, STATUTS, melange, estJuste } from './pedagogy/engine.js';
import { renderTexte, esc, defsHTML } from './questions/qcm.js';
import { renderReperage, chargerThree } from './questions/reperage3d.js';
import { voxelSVG, ICO } from './ui/icons.js';
import { suivi, suivreTemps } from './core/suivi.js';

const app = document.getElementById('app');
const main = document.getElementById('main');
let M = null, themeCourant = 'prepa', session = null, nettoyer = null, retourVers = 'modules';

const reduire = () => store.reglages().mouvement === 'reduites' || matchMedia('(prefers-reduced-motion: reduce)').matches;
function appliquerReglages() {
  document.documentElement.dataset.texte = store.reglages().texte;
  document.documentElement.dataset.mouvement = reduire() ? 'reduit' : 'normal';
  const dys = store.reglages().dys === 'oui';
  document.documentElement.dataset.dys = dys ? 'oui' : 'non';
  const b = document.querySelector('.dys-btn'); if (b) { b.setAttribute('aria-pressed', dys); b.querySelector('span').textContent = dys ? 'Lecture adaptée : oui' : 'Lecture adaptée'; }
}
const pastille = s => `<span class="st ${STATUTS[s].cls}">${STATUTS[s].ico} ${STATUTS[s].lib}</span>`;
const diff = n => `<span class="diff" aria-label="Difficulté ${n} sur 3">${'●'.repeat(n)}${'○'.repeat(3 - n)}</span>`;

// ---------- Navigation ----------
const ECRANS = { accueil: ecranAccueil, modules: ecranModules, progression: ecranProgression, reglages: ecranReglages };
function nav(actif) {
  document.querySelectorAll('.nav a').forEach(a => a.classList.toggle('on', a.dataset.r === actif));
}
async function router() {
  if (nettoyer) { nettoyer(); nettoyer = null; }
  if (session && session.timer) clearInterval(session.timer);
  session = null;
  const r = (location.hash || '#accueil').slice(1);
  const mco = r.match(/^cours(?:\/([\w-]+))?$/);
  if (mco) { nav('modules'); app.dataset.terr = ''; app.classList.remove('en-activite'); await ecranCours(mco[1]); main.scrollTop = 0; window.scrollTo(0, 0); return; }
  const mc = r.match(/^circuit(?:\/(\w+))?(?:\/(\d))?$/);
  if (mc) { nav('modules'); app.dataset.terr = ''; app.classList.remove('en-activite'); await ecranCircuit(mc[1], mc[2]); main.scrollTop = 0; window.scrollTo(0, 0); return; }
  const mv = r.match(/^fiche\/([\w-]+)\/vierge(?:\/(\w+))?$/);
  if (mv) { nav('modules'); app.dataset.terr = ''; app.classList.remove('en-activite'); await ecranFicheVierge(mv[1], mv[2]); main.scrollTop = 0; window.scrollTo(0, 0); return; }
  const mf = r.match(/^fiche\/([\w-]+)(?:\/([\w-]+))?$/);
  if (mf) { nav('modules'); app.dataset.terr = ''; app.classList.remove('en-activite'); await ecranFiche(mf[1], mf[2]); main.scrollTop = 0; window.scrollTo(0, 0); return; }
  const ma = r.match(/^anatomie\/(s\d)$/);
  if (ma) { nav('modules'); app.dataset.terr = (suivi.identite() || {}).groupe || ''; app.classList.remove('en-activite'); await ecranAnatomie(ma[1]); main.scrollTop = 0; window.scrollTo(0, 0); return; }
  const mg = r.match(/^groupe-(\w+)(?:\/(\d{4}-\d{2}-\d{2}))?$/);
  app.dataset.terr = mg ? mg[1] : '';
  if (mg && M.parcours && M.parcours[mg[1]]) { nav('accueil'); app.classList.remove('en-activite'); await (mg[2] ? ecranSeance(mg[1], mg[2]) : ecranGroupe(mg[1])); main.scrollTop = 0; window.scrollTo(0, 0); return; }
  const f = ECRANS[r] || ecranAccueil; nav(ECRANS[r] ? r : 'accueil');
  app.classList.remove('en-activite');
  await f(); main.scrollTop = 0; window.scrollTo(0, 0);
}
function aller(r) { if (location.hash === '#' + r) router(); else location.hash = r; }

// ---------- Accueil : le bassin, un plot par territoire ; toucher un plot lance la plongée ----------
// Position des plots sur l'image (fractions de la largeur et de la hauteur)
const PLOTS = { 94: [.178, .455], 93: [.5, .45], 75: [.82, .45] };
let arriveeAnimee = false;
function plongerVers(g) {
  const img = main.querySelector('.hero img'), pos = PLOTS[g] || [.5, .45];
  if (reduire() || !img || !img.complete) return aller('groupe-' + g);
  // Image recopiée sans srcset : le canvas a besoin de ses vraies dimensions en pixels
  const src = new Image(); src.src = img.currentSrc || img.src;
  src.decode().then(() => plonger(src, { x: pos[0], y: pos[1] }, () => { arriveeAnimee = true; aller('groupe-' + g); }), () => aller('groupe-' + g));
}
async function ecranAccueil() {
  const der = store.get().essais[0];
  const moi = (suivi.identite() || {}).groupe;
  const grp = M.parcours ? Object.entries(M.parcours) : [];
  main.innerHTML = `<div class="scr">
    <div class="accueil-top"><img class="logo" src="img/logo-sport-solutions.png" alt="Sport Solutions"><span class="signature">SSA · Entraînement</span></div>
    <h1 class="sr">Choisis ton territoire</h1>
    <div class="hero"><img src="img/bassin-territoires.webp" srcset="img/bassin-territoires-800.webp 800w, img/bassin-territoires.webp 1400w" sizes="(min-width:900px) 720px, 100vw" width="1672" height="941" alt="Bassin avec trois plots de départ numérotés 94, 93 et 75">
      ${grp.filter(([g]) => PLOTS[g]).map(([g, p]) => `<button type="button" class="plot" data-g="${g}" style="left:${PLOTS[g][0] * 100}%;top:${PLOTS[g][1] * 100}%" aria-label="Groupe ${g} · ${esc(p.lieu)}"></button>`).join('')}</div>
    <p class="hero-aide">Touche un plot pour plonger dans ton territoire</p>
    <div class="grp-btns">${grp.map(([g, p]) => `<button type="button" class="grp ${moi === g ? 'moi' : ''}" data-g="${g}"><b>${g}</b><small>${esc(p.lieu)}</small>${moi === g ? '<i>moi</i>' : ''}</button>`).join('')}</div>
    ${der ? `<button type="button" class="reprendre" data-lecon="${der.lecon}"><span><small>Dernière activité</small><b>${esc(der.titre)}</b></span><span>${Math.round(100 * der.pts / der.total)} % ›</span></button>` : ''}
    <button type="button" class="ligne-exam" data-a="examen"><span><small>Entraînement à l'épreuve</small><b>Examen blanc chronométré</b></span><span>›</span></button>
    <a class="ligne-exam atlas-lien" href="atlas/index.html" target="_blank" rel="noopener" data-atlas><span><small>Anatomie · os, muscles, tendons</small><b>Atlas anatomique 3D</b></span><span>›</span></a>
    <div class="links"><a href="#modules">‹ Toutes les leçons</a><a href="#progression">Ma progression ›</a></div>
    <p class="version">Version ${esc(M.version)}</p>
  </div>`;
  const logo = main.querySelector('.logo'); logo.addEventListener('error', () => logo.remove());
  main.querySelectorAll('[data-g]').forEach(b => b.addEventListener('click', () => plongerVers(b.dataset.g)));
  main.querySelector('[data-a=examen]').addEventListener('click', lancerExamen);
  // « Reprendre » : l'examen blanc et la révision ciblée ne sont pas des leçons du catalogue
  const rep = main.querySelector('.reprendre');
  if (rep) rep.addEventListener('click', () => rep.dataset.lecon === 'examen-blanc' ? lancerExamen() : M.lecons[rep.dataset.lecon] ? lancerLecon(rep.dataset.lecon) : aller('progression'));
}

// ---------- Territoire : où on en est, puis un dossier par date d'intervention (un seul groupe affiché) ----------
const ICONE_BLOC = b => (M.blocs && M.blocs[b] && M.blocs[b].icone) || 'cube3d';
const dateFR = (d, o = { weekday: 'short', day: 'numeric', month: 'short' }) => new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', o);
// Séance non tenue à rattraper : la date d'origine sert d'identifiant, l'affichage dit « date à fixer »
const quand = (s, o) => s.rattrapage ? 'Rattrapage · date à fixer' : dateFR(s.date, o);
const ETAT = { fait: 'Fait', prochaine: 'Prochaine séance', 'a-venir': 'À venir' };
// Ordre des dossiers : la prochaine séance en tête, puis les séances faites de la plus récente à la plus ancienne, puis celles à venir
function ordreSeances(p) {
  const r = { prochaine: 0, fait: 1, 'a-venir': 2 };
  return [...p.seances].sort((x, y) => r[x.etat] - r[y.etat] || (x.etat === 'a-venir' ? x.date.localeCompare(y.date) : y.date.localeCompare(x.date)));
}
async function ecranGroupe(g) {
  const p = M.parcours[g], niv = { ...p.niveau, faits: p.seances.filter(s => s.bloc === p.niveau.bloc && s.etat === 'fait').length }, pct = Math.min(100, Math.round(100 * niv.faits / niv.total)); // compteur calculé depuis les séances
  const entree = arriveeAnimee; arriveeAnimee = false;
  main.innerHTML = `<div class="scr">
    <div class="terr-ban ${entree ? 'entree' : ''}"><a class="round" href="#accueil" aria-label="Retour à l'accueil">‹</a><span class="num" aria-hidden="true">${g}</span>
      <span class="eyebrow">${esc(p.lieu)}</span><h1>Groupe <span>${g}</span></h1></div>
    <div class="grp-niv"><span class="eyebrow">Où on en est</span><h2>${esc(niv.bloc)} · ${esc(niv.libelle)}</h2>
      <div class="bar"><i style="width:${pct}%"></i></div><p class="small">${niv.faits} séances faites sur ${niv.total} prévues dans ce bloc</p></div>
    <a class="ligne-exam tous-cours" href="#cours"><span><small>Les synthèses de tous les cours déjà faits</small><b>Tous les cours</b></span><span>›</span></a>
    <span class="eyebrow">Mes séances</span>
    <div class="dossiers">${ordreSeances(p).map(s => {
      const nb = (s.lecons || []).length;
      return `<a class="dossier ${s.etat}" href="#groupe-${g}/${s.date}">
        <span class="dic">${voxelSVG(ICONE_BLOC(s.bloc))}</span>
        <span class="dtx"><i class="etat-tag">${s.etat === 'fait' ? '✓ Fait' : ETAT[s.etat]}</i><small>${quand(s)} · ${esc(s.bloc)}</small><b>${esc(s.titre)}</b>
        <em>${nb ? nb + (nb > 1 ? ' activités' : ' activité') : 'Contenu de la séance'}</em></span><span class="go">›</span></a>`;
    }).join('')}</div>
  </div>`;
}

// ---------- Séance : en-tête du bloc, ce qu'on a vu, les activités de l'app, pour aller plus loin ----------
async function ecranSeance(g, d) {
  const p = M.parcours[g], s = p.seances.find(x => x.date === d);
  if (!s) return aller('groupe-' + g);
  const ici = `groupe-${g}/${d}`, bloc = (M.blocs && M.blocs[s.bloc]) || {};
  const act = id => { const l = M.lecons[id]; if (!l) return '';
    if (l.format === 'fiche') return `<a class="lesson" href="${l.url ? esc(l.url) : '#' + (l.lien || 'fiche/' + l.fiche)}"><div class="grow"><h3><span class="b3d">FICHE</span> ${esc(l.titre)}</h3><p>${esc(l.desc || 'Fiche de préparation')}</p></div><span class="go">›</span></a>`;
    if (l.format === 'outil') return `<button type="button" class="lesson" data-o="${id}"><div class="grow"><h3><span class="b3d">OUTIL</span> ${esc(l.titre)}</h3><p>${esc(l.desc || 'Outil interactif')}</p></div><span class="go">›</span></button>`;
    const best = store.meilleur(id);
    return `<button type="button" class="lesson" data-l="${id}"><div class="grow"><h3>${l.format === '3d' ? '<span class="b3d">3D</span> ' : ''}${esc(l.titre)}</h3><p>Questionnaire · ${diff(l.difficulte || 1)}</p>
      ${best !== null ? `<div class="bar"><i style="width:${best}%"></i></div><p class="small">Meilleur score : ${best} % · ${STATUTS[statut(best)].lib}</p>` : '<p class="small">Pas encore fait</p>'}</div><span class="go">›</span></button>`; };
  const syn = (await getSyntheses(g))[d];
  main.innerHTML = `<div class="scr">
    <div class="topbar"><a class="round" href="#groupe-${g}" aria-label="Retour aux séances du groupe">‹</a><span class="eyebrow">Groupe ${g} · ${esc(p.lieu)}</span><span></span></div>
    <div class="seance-tete"><span class="sic">${voxelSVG(ICONE_BLOC(s.bloc))}</span>
      <div><small>${esc(s.bloc)}${bloc.nom ? ' · ' + esc(bloc.nom) : ''}</small><h1>${esc(s.titre)}</h1><p>${quand(s, { weekday: 'long', day: 'numeric', month: 'long' })} · ${ETAT[s.etat]}</p></div></div>
    ${(s.vu || []).length ? `<div class="bloc-s"><span class="eyebrow">${s.etat === 'fait' ? "Ce qu'on a vu" : 'Ce que tu vas voir'}</span><ul class="vu">${s.vu.map(v => `<li>${esc(v)}</li>`).join('')}</ul></div>` : ''}
    ${s.anatomie ? `<div class="bloc-s"><span class="eyebrow">Anatomie · atlas 3D</span><a class="ligne-exam atlas-lien" href="#anatomie/${s.anatomie}"><span><small>Les missions de la séance, à faire dans l'atlas</small><b>Le cours d'anatomie avec l'atlas 3D</b></span><span>›</span></a></div>` : ''}
    ${syn ? syntheseHTML(syn) : ''}
    <div class="bloc-s"><span class="eyebrow">À faire dans l'app</span>
      ${(s.lecons || []).length ? `<div class="lecons">${s.lecons.map(act).join('')}</div>` : `<p class="small">Pas d'activité dans l'application pour cette séance.</p>`}</div>
    ${(s.plus || []).length ? `<div class="bloc-s"><span class="eyebrow">Pour aller plus loin</span><div class="lecons">${s.plus.map(act).join('')}</div></div>` : ''}
  </div>`;
  main.querySelectorAll('[data-l]').forEach(b => b.addEventListener('click', () => lancerLecon(b.dataset.l, ici)));
  main.querySelectorAll('[data-o]').forEach(b => b.addEventListener('click', () => lancerOutil(b.dataset.o, ici)));
  if (syn) {
    // Synthèse ouverte : schémas montés (code chargé à la demande), temps de lecture envoyé au formateur en quittant l'écran
    const ecran = main.firstElementChild, { monterSchemas } = await import('./ui/schemas.js');
    if (main.firstElementChild !== ecran) return; // l'élève a déjà changé d'écran pendant le chargement
    const fin = monterSchemas(main, reduire());
    lecture = { lecon: `synthese-${g}-${d}`, titre: 'Synthèse · ' + s.titre, debut: Date.now() };
    nettoyer = () => { fin(); finLecture(); };
  }
}
let lecture = null;
function finLecture() {
  if (!lecture) return;
  const sec = Math.round((Date.now() - lecture.debut) / 1000);
  if (sec >= 5) suivi.noter('cours', { lecon: lecture.lecon, titre: lecture.titre, mode: 'synthese', secondes: sec });
  lecture = null;
}
addEventListener('pagehide', finLecture);
// Un tableau devient une liste de fiches : la 1re colonne en titre, les autres avec leur intitulé (lisible sur téléphone)
const tableau = ([tete, ...lignes]) => `<div class="syn-tb">${lignes.map(l => `<div><b>${esc(l[0])}</b>${l.slice(1).map((c, i) => c ? `<p>${tete[i + 1] ? `<i>${esc(tete[i + 1])}</i>` : ''}${esc(c)}</p>` : '').join('')}</div>`).join('')}</div>`;
// Une partie repliable : titre, texte, liste, tableau
const partie = (b, ouvert) => `<details ${ouvert ? 'open' : ''}><summary><h3>${esc(b.h)}</h3></summary>${b.l ? `<ul>${b.l.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${b.tb ? tableau(b.tb) : ''}${b.x ? `<p>${esc(b.x)}</p>` : ''}</details>`;
// Synthèse du cours : ce qu'il faut retenir, l'essentiel, les points importants, les schémas,
// la partie « Pour comprendre » (théorie du module) et le vocabulaire du jour
function syntheseHTML(y) {
  // En lecture adaptée : version courte et simple, si elle existe pour cette séance
  const fa = store.reglages().dys === 'oui' && y.fe;
  // Chaque partie se replie : la première est ouverte, les autres s'ouvrent d'un toucher
  const theorie = (y.t || []).map((b, i) => `<details ${i ? '' : 'open'}><summary><h3>${esc(b.h)}</h3></summary>${b.x ? `<p>${esc(b.x)}</p>` : ''}${b.l ? `<ul>${b.l.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${b.tb ? tableau(b.tb) : ''}${b.c ? `<a class="voir-atlas" href="#anatomie/${b.c}">Voir dans l'atlas 3D : séance ${b.c.slice(1)} du cours d'anatomie ›</a>` : ''}</details>`).join('');
  return `<div class="bloc-s syn"><span class="eyebrow">La synthèse du cours${fa ? ' · facile à lire' : ''}</span>
    ${y.r ? `<div class="syn-ret"><b>Ce qu'il faut retenir</b><ul>${[].concat(y.r).map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
    <div class="syn-ess"><b>L'essentiel</b><p>${esc(fa ? y.fe : y.e)}</p></div>
    <div class="syn-pts"><b>Les points importants</b><ul>${(fa ? y.fp : y.p).map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
    ${(y.s || []).map(id => `<figure class="schema" data-sch="${id}"></figure>`).join('')}
    ${theorie ? `<div class="syn-th"><b>Pour comprendre</b><small>La partie théorique du module · touche un titre pour l'ouvrir</small>${theorie}</div>` : ''}
    <div class="syn-voc"><b>Le vocabulaire du jour</b><dl>${y.v.map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl></div>
  </div>`;
}

// ---------- Cours d'anatomie fonctionnelle : une séance construite autour de l'atlas 3D ----------
// Chaque mission ouvre l'atlas sur la bonne structure (lien direct), la réponse est repliée.
async function ecranAnatomie(id) {
  let C; try { C = await getCoursAnatomie(); } catch (e) { main.innerHTML = '<div class="scr"><p>Cours indisponible hors ligne pour l\'instant. Reconnecte-toi puis réessaie.</p></div>'; return; }
  const s = C.seances.find(x => x.id === id); if (!s) return aller('modules');
  const g = (suivi.identite() || {}).groupe, lecon = 'anat-atlas-' + id, best = store.meilleur(lecon);
  const atlas = f => `atlas/index.html${f || ''}`;
  const n = C.seances.indexOf(s) + 1;
  main.innerHTML = `<div class="scr anat">
    <div class="topbar"><a class="round" href="#modules" aria-label="Retour aux modules">‹</a><span class="eyebrow">${esc(C.bloc)} · Anatomie fonctionnelle</span><span></span></div>
    <div class="seance-tete"><span class="sic">${voxelSVG('cube3d')}</span><div><small>Séance ${n} sur ${C.seances.length} · ${s.duree} min · avec l'atlas 3D</small><h1>${esc(s.titre)}</h1></div></div>
    <div class="pills">${C.seances.map((x, i) => `<a class="pill ${x.id === id ? 'on' : ''}" href="#anatomie/${x.id}">Séance ${i + 1}</a>`).join('')}</div>
    <div class="syn-ret"><b>Ce qu'il faut retenir</b><ul>${s.retenir.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
    <div class="bloc-s"><span class="eyebrow">Objectifs</span><ul class="vu">${s.objectifs.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
    ${s.entree && s.entree[g] ? `<div class="syn-ess"><b>Pour commencer</b><p>${esc(s.entree[g])}</p></div>` : ''}
    <a class="ligne-exam atlas-lien" href="${atlas()}" target="_blank" rel="noopener" data-atlas><span><small>Ouvre-le à côté et garde cette page pour les consignes</small><b>Ouvrir l'atlas anatomique 3D</b></span><span>›</span></a>
    <span class="eyebrow">Les missions</span>
    <div class="missions">${s.missions.map(mi => `<article class="mission st-${esc(mi.statut)}">
      <header><span class="mn">${mi.n}</span><div><h3>${esc(mi.titre)}</h3><small>${mi.duree} min · <i>${esc(mi.statut_libelle)}</i></small></div></header>
      ${mi.structures.length ? `<p class="mstr">${mi.structures.map(esc).join(' · ')}</p>` : ''}
      ${mi.sur_toi ? `<p><b>Sur toi :</b> ${esc(mi.sur_toi)}</p>` : ''}
      <p><b>La question :</b> ${esc(mi.question)}</p>
      <details><summary>Voir la réponse</summary><p>${esc(mi.reponse)}</p></details>
      <a class="btn pri" href="${esc(atlas(mi.lien))}" target="_blank" rel="noopener" data-atlas>Ouvrir dans l'atlas</a>
    </article>`).join('')}</div>
    <div class="bloc-s"><span class="eyebrow">Pour finir</span><div class="syn-pts"><ul>${s.fin.map(f => `<li><b>${esc(f.titre)}</b> (${f.duree} min) : ${esc(f.texte)}</li>`).join('')}</ul></div></div>
    <button type="button" class="lesson" data-l="${lecon}"><div class="grow"><h3>Le questionnaire de la séance</h3><p>Questions sur les missions · chaque erreur renvoie vers l'atlas</p>
      ${best !== null ? `<div class="bar"><i style="width:${best}%"></i></div><p class="small">Meilleur score : ${best} % · ${STATUTS[statut(best)].lib}</p>` : '<p class="small">Pas encore fait</p>'}</div><span class="go">›</span></button>
    <div class="syn-ess"><b>Le travail à faire</b><p>${esc(s.travail)}</p></div>
    <div class="syn-voc"><b>Le vocabulaire</b><dl>${C.vocabulaire.map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl></div>
    <p class="note">${esc(C.statuts ? 'Repères : ' + Object.values(C.statuts).join(' · ') + '.' : '')} L'atlas représente un homme adulte de référence ; certaines structures n'y figurent pas.</p>
  </div>`;
  main.querySelector('[data-l]').addEventListener('click', () => lancerLecon(lecon, 'anatomie/' + id));
  lecture = { lecon: 'anatomie-' + id, titre: 'Anatomie · ' + s.titre, debut: Date.now() };
  nettoyer = finLecture;
}

// ---------- Fiche de préparation (circuit training) : la séance, puis une fiche par exercice ----------
// Contenu neutre (aucun territoire), chaque terme technique défini dans le vocabulaire de la fiche.
async function ecranFiche(id, ex) {
  let F; try { F = await getFiche(id); } catch (e) { main.innerHTML = '<div class="scr"><p>Fiche indisponible hors ligne pour l\'instant. Reconnecte-toi puis réessaie.</p></div>'; return; }
  const voc = `<div class="syn-voc"><b>Les mots de la fiche</b><dl>${F.vocabulaire.map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl></div>`;
  const a = ex && F.ateliers.find(x => x.id === ex);
  if (ex && !a) return aller('fiche/' + id);
  if (!a) {
    main.innerHTML = `<div class="scr fiche">
      <div class="topbar"><a class="round" href="#modules" aria-label="Retour aux modules">‹</a><span class="eyebrow">BC6 · Préparation physique</span><span></span></div>
      <div class="seance-tete"><span class="sic">${voxelSVG('haltere')}</span><div><small>Fiche de préparation de séance</small><h1>${esc(F.titre.replace('Fiche de préparation · c', 'C'))}</h1><p>${esc(F.sous_titre)}</p></div></div>
      <div class="syn-ess"><b>À quoi sert cette fiche</b><p>${esc(F.intro)}</p></div>
      <div class="syn-ret"><b>L'ordre des décisions</b><ol>${F.ordre.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>
      <span class="eyebrow">Les ateliers du circuit</span>
      <div class="ateliers">${F.ateliers.map(x => `<a class="atelier" href="#fiche/${id}/${x.id}"><span class="mn">${x.n}</span><span><b>${esc(x.nom)}</b><small>${esc(x.muscles)} · allégé : ${esc(x.allegee.replace(/\.$/, '').toLowerCase())}</small></span><span class="go">›</span></a>`).join('')}</div>
      <p class="small">Touche un atelier pour ouvrir sa fiche complète.</p>
      <a class="ligne-exam atlas-lien" href="#fiche/${id}/vierge"><span><small>Remplis ta propre fiche, elle est enregistrée sur ton téléphone</small><b>Ma fiche d'atelier vierge</b></span><span>›</span></a>
      <div class="syn-th"><b>La fiche de préparation</b><small>Remplie avec le circuit du cours · touche un titre pour l'ouvrir</small>${F.preparation.map((b, i) => partie(b, i === 0)).join('')}</div>
      ${voc}<p class="note">${esc(F.statut)}</p></div>`;
  } else {
    const i = F.ateliers.indexOf(a), prec = F.ateliers[i - 1], suiv = F.ateliers[i + 1];
    const parties = [
      { h: 'Le cadre', tb: [['Repère', ''], ['Place dans le circuit', `Atelier ${a.n} sur ${F.ateliers.length} · ${a.place}`], ['Méthode', a.methode], ['Matériel', a.sans_materiel ? 'Élastique. ' + a.sans_materiel : 'Tapis ou sol propre.']] },
      { h: 'La capacité et les muscles', tb: [['Repère', ''], ['Capacité visée', "L'endurance, côté filière lactique (force-endurance au poids du corps)."], ['Muscles', a.muscles], ['Chaîne musculaire', a.chaine], ['Lien avec la natation', a.natation], ['Son antagoniste', a.antagoniste]] },
      { h: "L'objectif et le but", tb: [['Repère', ''], ["L'objectif (fiche de l'éducateur)", 'Maintenir le nombre de répétitions sur les 3 tours, avec moins de 20 % de baisse entre le tour 1 et le tour 3.'], ['Le but (annoncé au pratiquant)', a.but]] },
      { h: 'Les 5 curseurs', tb: [['Curseur', ''], ["Durée d'effort", a.effort], ['Intensité', a.intensite], ['Récupération', a.transition], ['Ateliers et tours', a.tours], ['Ordre', a.place]] },
      { h: 'La consigne, mot à mot', l: ['Pourquoi : ' + a.pourquoi, 'Comment : ' + a.comment, 'Version allégée annoncée à tous : ' + a.allegee] },
      { h: 'Les critères de réussite', l: a.criteres },
      { h: 'Ce que j\'observe, ce que je dis', tb: [["Ce que j'observe", 'Ce que je dis'], ...a.erreurs] },
      { h: 'Sécurité et pilotage', l: [a.securite, 'Ressenti visé : 8 sur 10 en fin de série. Pas d\'apnée bloquée : on souffle pendant l\'effort.', 'Quand le geste se dégrade : version allégée. On allège, on ne s\'arrête pas.'] },
      { h: 'Les versions', tb: [['Version', ''], ['Allégée', a.allegee], ['Normale', a.nom + ', réglage du circuit.'], ['Plus exigeante', a.exigeante]] },
      { h: "L'indicateur", x: 'Note tes répétitions à chaque tour et ton ressenti après chaque tour. Elles baissent trop vite : récupération trop courte. Elles ne baissent pas : intensité peut-être trop basse.' },
      { h: 'Après le circuit : étirer ce qui a travaillé', x: a.etirement + ' Étirements doux et tenus, sans douleur.' }
    ];
    main.innerHTML = `<div class="scr fiche">
      <div class="topbar"><a class="round" href="#fiche/${id}" aria-label="Retour à la fiche du circuit">‹</a><span class="eyebrow">Fiche exercice · atelier ${a.n} sur ${F.ateliers.length}</span><span></span></div>
      <div class="seance-tete"><span class="sic">${voxelSVG('haltere')}</span><div><small>Circuit training · ${esc(a.methode)}</small><h1>${esc(a.nom)}</h1><p>${esc(a.effort)} · ${esc(a.intensite.toLowerCase())}</p></div></div>
      <div class="syn-ret"><b>En une phrase</b><ul><li>${esc(a.pourquoi)}</li><li>Version allégée : ${esc(a.allegee)}</li></ul></div>
      <div class="syn-th"><b>La fiche de l'exercice</b><small>Tous les éléments de la fiche de préparation, pour cet atelier</small>${parties.map((b, k) => partie(b, k < 2)).join('')}</div>
      <div class="fiche-nav">${prec ? `<a class="btn sec" href="#fiche/${id}/${prec.id}">‹ ${esc(prec.nom)}</a>` : '<span></span>'}${suiv ? `<a class="btn sec" href="#fiche/${id}/${suiv.id}">${esc(suiv.nom)} ›</a>` : `<a class="btn sec" href="#fiche/${id}">Fiche du circuit ›</a>`}</div>
      ${voc}<p class="note">${esc(F.statut)}</p></div>`;
  }
  lecture = { lecon: 'fiche-' + id + (a ? '-' + a.id : ''), titre: a ? 'Fiche exercice · ' + a.nom : F.titre, debut: Date.now() };
  nettoyer = finLecture;
}

// ---------- Fiche d'atelier vierge : le stagiaire la remplit dans l'app ----------
// Mêmes rubriques que la fiche par exercice. Enregistrée sur l'appareil à chaque frappe,
// envoyée au formateur (suivi) quand le stagiaire le décide.
const KEY_FICHES = 'ssa-fiches-atelier';
const mesFiches = () => { try { return JSON.parse(localStorage.getItem(KEY_FICHES)) || []; } catch (e) { return []; } };
const garderFiches = l => { try { localStorage.setItem(KEY_FICHES, JSON.stringify(l)); } catch (e) {} };
const CAPACITES = ['Endurance', 'Force', 'Vitesse', 'Souplesse', 'Coordination'];
const FILIERES = ['Anaérobie alactique', 'Anaérobie lactique', 'Aérobie', 'Sans objet (pas l\'endurance)'];
const METHODES = ['Classique 40/20', 'Pyramidal', 'Tabata', 'Intermittent 30/30', 'EMOM', 'AMRAP', 'Superset agoniste / antagoniste', 'Autre'];
// [clé, rubrique, libellé, aide (définitions comprises), type : t = ligne, z = zone de texte, ou liste de choix]
const CHAMPS_FICHE = [
  ['nom', 'Le cadre', "Nom de l'atelier", 'Exemple : squat au poids du corps.', 't'],
  ['place', 'Le cadre', 'Place dans le circuit', "Numéro de l'atelier et pourquoi à cet endroit (bas, haut, tronc alternés ; pousser puis tirer).", 'z'],
  ['materiel', 'Le cadre', 'Matériel', 'Ce dont tu as besoin, et ce que tu fais si tu ne l\'as pas.', 't'],
  ['capacite', 'La capacité et les muscles', 'Capacité visée', "Une seule des 5 capacités physiques de base, les qualités que l'entraînement peut modifier.", CAPACITES],
  ['filiere', 'La capacité et les muscles', 'Filière (si endurance)', "La voie que le muscle utilise pour refabriquer son énergie. Alactique : 5 à 10 s maximal. Lactique : 30 s à 1 min 30, très dur. Aérobie : long et modéré.", FILIERES],
  ['muscles', 'La capacité et les muscles', 'Muscles sollicités', 'Les muscles principaux qui travaillent.', 't'],
  ['chaine', 'La capacité et les muscles', 'Chaîne musculaire', 'Plusieurs muscles qui travaillent ensemble : antérieure (devant), postérieure (derrière), latérale (côté), croisées (épaule et hanche opposée).', 't'],
  ['natation', 'La capacité et les muscles', 'Lien avec la natation ou le sauvetage', 'Le geste du métier que cet atelier prépare.', 't'],
  ['antagoniste', 'La capacité et les muscles', 'Son antagoniste', "L'atelier qui fait le mouvement inverse (pousser / tirer) pour équilibrer l'articulation.", 't'],
  ['objectif', "L'objectif et le but", "L'objectif (pour l'éducateur)", 'La transformation visée. Qui, quoi, dans quelles conditions, à quel niveau.', 'z'],
  ['but', "L'objectif et le but", 'Le but (annoncé au pratiquant)', 'Ce que le pratiquant doit réussir, dans ses mots, vérifiable par lui.', 'z'],
  ['effort', 'Les 5 curseurs', "Durée d'effort", 'En secondes ou en répétitions.', 't'],
  ['intensite', 'Les 5 curseurs', 'Intensité', "Ressenti visé de 0 à 10 (RPE, Rating of Perceived Exertion : la note que tu donnes à ton effort).", 't'],
  ['recup', 'Les 5 curseurs', 'Récupération', "Transition entre ateliers et pause entre les tours.", 't'],
  ['tours', 'Les 5 curseurs', 'Ateliers et tours', "Combien d'ateliers dans le circuit, combien de tours.", 't'],
  ['ordre', 'Les 5 curseurs', 'Ordre', "Ce qui vient avant et après cet atelier.", 't'],
  ['methode', 'La méthode', 'Méthode', "40/20 : 40 s d'effort, 20 s pour changer. Tabata : 8 × (20 s très intense, 10 s de pause). EMOM (Every Minute On the Minute) : une tâche au début de chaque minute. AMRAP (As Many Rounds As Possible) : le plus de tours possible dans un temps fixé.", METHODES],
  ['pourquoi', 'La consigne, mot à mot', 'Pourquoi (dit en premier)', 'À un public adulte, on dit pourquoi avant de dire comment.', 'z'],
  ['comment', 'La consigne, mot à mot', 'Comment', 'La consigne telle que tu la diras, avec le repère de sécurité.', 'z'],
  ['criteres', 'Les critères de réussite', 'Critères de réussite', "Ce que tu vois quand l'exercice est bien fait. Un critère par ligne.", 'z'],
  ['erreurs', "Ce que j'observe, ce que je dis", 'Erreurs fréquentes et ce que tu dis', 'Une erreur par ligne, puis ta phrase de correction.', 'z'],
  ['securite', 'Sécurité et pilotage', 'Sécurité', "Le risque principal, ce que tu surveilles des yeux, ce que tu fais si quelqu'un a mal.", 'z'],
  ['allegee', 'Les versions', 'Version allégée', 'Plus facile, pour continuer sans s\'arrêter quand la fatigue arrive. Annoncée à tous.', 't'],
  ['exigeante', 'Les versions', 'Version plus exigeante', 'Une seule variable changée à la fois.', 't'],
  ['indicateur', "L'indicateur", 'Je saurai que ça marche si…', 'Ce que chacun relève : répétitions à chaque tour, ressenti après chaque tour.', 'z'],
  ['etirement', 'Après le circuit', 'Étirements de fin', 'Les groupes musculaires qui ont travaillé, étirés doucement, sans douleur.', 't']
];
async function ecranFicheVierge(id, uid) {
  const liste = mesFiches();
  if (!uid) {
    main.innerHTML = `<div class="scr fiche">
      <div class="topbar"><a class="round" href="#fiche/${id}" aria-label="Retour à la fiche du circuit">‹</a><span class="eyebrow">Circuit training · ma fiche</span><span></span></div>
      <h1>Mes fiches d'atelier</h1>
      <p class="note">Une fiche vierge avec les mêmes rubriques que les fiches exercices. Ce que tu écris est enregistré sur ton téléphone. Quand ta fiche est prête, envoie-la à ton formateur.</p>
      <button type="button" class="btn gold large" data-a="nouvelle">Nouvelle fiche d'atelier</button>
      <div class="ateliers">${liste.map(f => `<a class="atelier" href="#fiche/${id}/vierge/${f.uid}"><span class="mn pct">${esc(String(Math.round(100 * CHAMPS_FICHE.filter(c => (f.v[c[0]] || '').trim()).length / CHAMPS_FICHE.length)))}%</span><span><b>${esc(f.v.nom || 'Atelier sans nom')}</b><small>${f.envoi ? 'Envoyée le ' + new Date(f.envoi).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) : 'Pas encore envoyée'}</small></span><span class="go">›</span></a>`).join('')}</div>
      ${liste.length ? '' : '<p class="small">Pas encore de fiche. Commence par une nouvelle fiche.</p>'}
      <p class="small">Besoin d'un exemple ? <a href="#fiche/${id}">Les fiches exercices du circuit</a> sont remplies.</p></div>`;
    main.querySelector('[data-a=nouvelle]').addEventListener('click', () => {
      const f = { uid: Date.now().toString(36), cree: new Date().toISOString(), v: {} };
      garderFiches([f, ...mesFiches()]); aller(`fiche/${id}/vierge/${f.uid}`);
    });
    return;
  }
  const f = liste.find(x => x.uid === uid); if (!f) return aller(`fiche/${id}/vierge`);
  const champ = ([k, , lib, aide, type]) => {
    const v = esc(f.v[k] || ''), att = `id="fa-${k}" name="${k}" aria-describedby="fa-${k}-aide"`;
    const ctl = Array.isArray(type) ? `<select ${att}><option value="">Choisir</option>${type.map(o => `<option ${f.v[k] === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`
      : type === 'z' ? `<textarea ${att} rows="3">${v}</textarea>` : `<input ${att} value="${v}">`;
    return `<label for="fa-${k}">${esc(lib)}</label><small class="aide" id="fa-${k}-aide">${esc(aide)}</small>${ctl}`;
  };
  const rubriques = [...new Set(CHAMPS_FICHE.map(c => c[1]))];
  main.innerHTML = `<div class="scr fiche">
    <div class="topbar"><a class="round" href="#fiche/${id}/vierge" aria-label="Retour à mes fiches">‹</a><span class="eyebrow">Ma fiche d'atelier</span><span class="enreg small" aria-live="polite"></span></div>
    <form class="form fiche-form" novalidate>${rubriques.map(r => `<fieldset><legend>${esc(r)}</legend>${CHAMPS_FICHE.filter(c => c[1] === r).map(champ).join('')}</fieldset>`).join('')}</form>
    <p class="note" data-a="note-envoi">Enregistrée sur ton téléphone à chaque modification. ${f.envoi ? 'Fiche envoyée à ton formateur : elle ne se modifie plus. Pour une autre fiche, crée une nouvelle fiche.' : 'L\'envoi est définitif : relis ta fiche avant d\'envoyer.'}</p>
    <div class="cta"><button type="button" class="btn sec" data-a="suppr">Supprimer</button><button type="button" class="btn gold" data-a="envoyer">Envoyer à mon formateur</button></div>
  </div>`;
  const form = main.querySelector('form'), enreg = main.querySelector('.enreg');
  const sauver = () => {
    const l = mesFiches(), x = l.find(y => y.uid === uid); if (!x) return;
    CHAMPS_FICHE.forEach(([k]) => { x.v[k] = form.elements[k].value; }); x.modif = new Date().toISOString();
    garderFiches(l); enreg.textContent = 'Enregistré';
  };
  form.addEventListener('input', sauver); form.addEventListener('change', sauver);
  main.querySelector('[data-a=suppr]').addEventListener('click', e => confirmer(e.target, 'Supprimer cette fiche de ton téléphone ?', () => { garderFiches(mesFiches().filter(y => y.uid !== uid)); aller(`fiche/${id}/vierge`); }));
  // Texte lisible dans le tableau de suivi du formateur (colonne Titre) : une rubrique par ligne
  const texteFiche = x => CHAMPS_FICHE.filter(([k]) => (x.v[k] || '').trim()).map(([k, , lib]) => `${lib} : ${x.v[k].trim()}`).join('\n');
  // Envoi unique : une fenêtre de confirmation, puis la fiche est verrouillée (plus de modification ni de renvoi)
  const btn = main.querySelector('[data-a=envoyer]');
  const verrouiller = x => {
    btn.disabled = true;
    btn.textContent = 'Envoyée le ' + new Date(x.envoi).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    form.querySelectorAll('input,select,textarea').forEach(c => { c.disabled = true; });
    main.querySelector('[data-a=suppr]').hidden = true;
    main.querySelector('[data-a=note-envoi]').textContent = 'Fiche envoyée à ton formateur : elle ne se modifie plus. Pour une autre fiche, crée une nouvelle fiche.';
  };
  if (f.envoi) verrouiller(f);
  btn.addEventListener('click', () => {
    if (btn.disabled) return;
    sauver(); const x = mesFiches().find(y => y.uid === uid);
    if (!(x.v.nom || '').trim()) { enreg.textContent = "Donne d'abord un nom à l'atelier"; form.elements.nom.focus(); return; }
    modale("Envoyer ta fiche à ton formateur ?", "Tu ne pourras plus la modifier ni la renvoyer. Un seul appui suffit.", 'Envoyer', () => {
      const l = mesFiches(), y = l.find(z => z.uid === uid); if (y.envoi) return verrouiller(y);
      suivi.noter('fiche', { lecon: 'fiche-atelier-' + id, titre: texteFiche(y), mode: 'fiche atelier' });
      y.envoi = new Date().toISOString(); garderFiches(l); verrouiller(y);
      modale('Fiche envoyée', navigator.onLine ? 'Ton formateur la reçoit. Inutile d\'appuyer à nouveau.' : 'Elle partira automatiquement à la prochaine connexion. Inutile d\'appuyer à nouveau.', 'OK');
    });
  });
}

// Fenêtre modale : titre, texte, bouton principal (et Annuler si une action est fournie). Un seul déclenchement possible.
function modale(titre, texte, libOk, ok) {
  document.querySelectorAll('.modale').forEach(x => x.remove());
  const fond = document.createElement('div'); fond.className = 'modale';
  fond.innerHTML = `<div class="modale-boite" role="dialog" aria-modal="true" aria-labelledby="modale-t"><h2 id="modale-t">${esc(titre)}</h2><p>${esc(texte)}</p><div>${ok ? '<button type="button" class="btn sec" data-m="non">Annuler</button>' : ''}<button type="button" class="btn gold" data-m="oui">${esc(libOk)}</button></div></div>`;
  document.body.appendChild(fond);
  let fait = false;
  const fermer = () => fond.remove();
  fond.querySelector('[data-m=oui]').addEventListener('click', () => { if (fait) return; fait = true; fermer(); if (ok) ok(); });
  const non = fond.querySelector('[data-m=non]'); if (non) non.addEventListener('click', fermer);
  fond.addEventListener('click', e => { if (e.target === fond && ok) fermer(); });
  fond.querySelector('[data-m=oui]').focus();
}

// ---------- Tous les cours (v1.5) : les synthèses de tous les cours faits, sans date ni groupe ----------
const BLOCS_COURS = { BC6: 'Préparation physique et hygiène de vie', BC2: 'Le métier et ton parcours' };
async function ecranCours(id) {
  const liste = await getSyntheses('cours'), tous = Array.isArray(liste) ? liste : [];
  if (!id) {
    const blocs = [...new Set(tous.map(c => c.bloc))];
    main.innerHTML = `<div class="scr">
      <div class="topbar"><a class="round" href="#modules" aria-label="Retour aux modules">‹</a><span class="eyebrow">Bibliothèque</span><span></span></div>
      <h1>Tous les cours</h1>
      <p class="note">Les synthèses de tous les cours déjà faits : l'essentiel, ce qu'il faut retenir, les schémas et le vocabulaire. Pour réviser ou rattraper un cours.</p>
      ${blocs.map(b => `<div class="bloc-s"><span class="eyebrow">${esc(b)}${BLOCS_COURS[b] ? ' · ' + esc(BLOCS_COURS[b]) : ''}</span><div class="ateliers">${tous.filter(c => c.bloc === b).map(c => `<a class="atelier" href="#cours/${c.id}"><span class="mn">${tous.indexOf(c) + 1}</span><span><b>${esc(c.titre)}</b><small>${esc(((c.syn.r || [])[0] || c.syn.e || '').slice(0, 90))}${((c.syn.r || [])[0] || c.syn.e || '').length > 90 ? '…' : ''}</small></span><span class="go">›</span></a>`).join('')}</div></div>`).join('')}
      <div class="bloc-s"><span class="eyebrow">Aussi dans l'app</span><div class="ateliers">
        <a class="atelier" href="#anatomie/s1"><span class="mn">3D</span><span><b>Anatomie avec l'atlas 3D</b><small>Les cours et missions dans l'atlas</small></span><span class="go">›</span></a>
        <a class="atelier" href="#circuit"><span class="mn">6</span><span><b>Mon circuit · 6 ateliers</b><small>Crée ton circuit et envoie-le</small></span><span class="go">›</span></a></div></div>
    </div>`;
    return;
  }
  const c = tous.find(x => x.id === id); if (!c) return aller('cours');
  const i = tous.indexOf(c), prec = tous[i - 1], suiv = tous[i + 1];
  main.innerHTML = `<div class="scr">
    <div class="topbar"><a class="round" href="#cours" aria-label="Retour à tous les cours">‹</a><span class="eyebrow">Tous les cours · ${esc(c.bloc)}</span><span></span></div>
    <h1>${esc(c.titre)}</h1>
    ${syntheseHTML(c.syn)}
    <div class="fiche-nav">${prec ? `<a class="btn sec" href="#cours/${prec.id}">‹ Cours précédent</a>` : '<span></span>'}${suiv ? `<a class="btn sec" href="#cours/${suiv.id}">Cours suivant ›</a>` : '<span></span>'}</div>
  </div>`;
  const ecran = main.firstElementChild, { monterSchemas } = await import('./ui/schemas.js');
  if (main.firstElementChild !== ecran) return;
  const fin = monterSchemas(main, reduire());
  lecture = { lecon: 'cours-' + c.id, titre: 'Cours · ' + c.titre, debut: Date.now() };
  nettoyer = () => { fin(); finLecture(); };
}

// ---------- Mon circuit de 6 ateliers (v1.4) ----------
// Chaque stagiaire construit un circuit complet : les réglages communes du circuit, puis une fiche par atelier.
// Vue graphique en anneau (clic sur un atelier → sa fiche), contrôle de cohérence, envoi unique du circuit entier.
const KEY_CIRCUITS = 'ssa-circuits';
const NB_ATELIERS = 6;
const mesCircuits = () => { try { return JSON.parse(localStorage.getItem(KEY_CIRCUITS)) || []; } catch (e) { return []; } };
const garderCircuits = l => { try { localStorage.setItem(KEY_CIRCUITS, JSON.stringify(l)); } catch (e) {} };
const ZONES = ['Bas du corps', 'Haut du corps', 'Tronc (gainage)', 'Corps entier'];
const COUL_ZONE = { 'Bas du corps': '#0A3496', 'Haut du corps': '#E8941A', 'Tronc (gainage)': '#2DC4B2', 'Corps entier': '#7A4FD0' };
// Réglages communs à tout le circuit (même format que CHAMPS_FICHE)
const CHAMPS_CIRCUIT = [
  ['nom', 'Mon circuit', 'Nom du circuit', 'Exemple : circuit endurance sauveteur.', 't'],
  ['public', 'Mon circuit', 'Public', "Pour qui : âge, niveau, contraintes (senior, adulte déconditionné, antécédent au dos, jeune nageur, sauveteur…).", 't'],
  ['objectif', 'Mon circuit', "L'objectif (pour l'éducateur)", 'La transformation visée. Qui, quoi, dans quelles conditions, à quel niveau.', 'z'],
  ['but', 'Mon circuit', 'Le but (annoncé au pratiquant)', 'Ce que le pratiquant doit réussir, dans ses mots, vérifiable par lui.', 'z'],
  ['capacite', 'La capacité', 'Capacité visée', "Une seule des 5 capacités physiques de base, les qualités que l'entraînement peut modifier.", CAPACITES],
  ['filiere', 'La capacité', 'Filière (si endurance)', "La voie que le muscle utilise pour refabriquer son énergie. Alactique : 5 à 10 s maximal. Lactique : 30 s à 1 min 30, très dur. Aérobie : long et modéré.", FILIERES],
  ['methode', 'Les curseurs du circuit', 'Méthode', "40/20 : 40 s d'effort, 20 s pour changer. Tabata : 8 × (20 s très intense, 10 s de pause). EMOM (Every Minute On the Minute) : une tâche au début de chaque minute. AMRAP (As Many Rounds As Possible) : le plus de tours possible dans un temps fixé.", METHODES],
  ['effort', 'Les curseurs du circuit', "Durée d'effort par atelier", 'En secondes. Elle doit dire la même chose que la méthode (40/20 = 40 s).', 't'],
  ['transition', 'Les curseurs du circuit', 'Transition entre ateliers', 'En secondes (40/20 = 20 s).', 't'],
  ['tours', 'Les curseurs du circuit', 'Nombre de tours', 'Exemple : 3 tours.', 't'],
  ['pause', 'Les curseurs du circuit', 'Récupération entre les tours', 'Exemple : 2 min.', 't'],
  ['intensite', 'Les curseurs du circuit', 'Intensité visée', "RPE (Rating of Perceived Exertion) : la note de 0 à 10 que le pratiquant donne à son effort.", 't'],
  ['echauffement', 'Avant et après', 'Échauffement', 'Ce que tu fais faire avant le premier tour.', 'z'],
  ['retour', 'Avant et après', 'Retour au calme et étirements', 'Les groupes musculaires qui ont travaillé, étirés doucement, sans douleur.', 'z'],
  ['securite', 'Avant et après', 'Sécurité du circuit', "Ce que tu surveilles des yeux, où tu te places, ce que tu fais si quelqu'un a mal : « si je vois… je fais… ».", 'z']
];
// Fiche d'un atelier dans le circuit : les rubriques de la fiche d'atelier, sans les réglages déjà fixés pour tout le circuit
const HORS_CIRCUIT = ['place', 'capacite', 'filiere', 'tours', 'ordre', 'methode', 'recup', 'etirement'];
const CHAMPS_AT = [CHAMPS_FICHE[0],
  ['zone', 'Le cadre', 'Zone travaillée', "Sert à alterner les zones d'un atelier à l'autre (bas, haut, tronc) pour laisser récupérer chaque groupe musculaire.", ZONES],
  ...CHAMPS_FICHE.slice(1).filter(c => !HORS_CIRCUIT.includes(c[0]))];
const remplis = (champs, v) => champs.filter(c => ((v || {})[c[0]] || '').trim()).length;
const pctC = c => Math.round(100 * (remplis(CHAMPS_CIRCUIT, c.v) + c.ateliers.reduce((s, a) => s + remplis(CHAMPS_AT, a.v), 0)) / (CHAMPS_CIRCUIT.length + NB_ATELIERS * CHAMPS_AT.length));

// Formulaire générique : une rubrique = un encadré
function formChamps(champs, v, pre) {
  const champ = ([k, , lib, aide, type]) => {
    const val = esc(v[k] || ''), att = `id="${pre}-${k}" name="${k}" aria-describedby="${pre}-${k}-aide"`;
    const ctl = Array.isArray(type) ? `<select ${att}><option value="">Choisir</option>${type.map(o => `<option ${v[k] === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`
      : type === 'z' ? `<textarea ${att} rows="3">${val}</textarea>` : `<input ${att} value="${val}">`;
    return `<label for="${pre}-${k}">${esc(lib)}</label><small class="aide" id="${pre}-${k}-aide">${esc(aide)}</small>${ctl}`;
  };
  return [...new Set(champs.map(c => c[1]))].map(r => `<fieldset><legend>${esc(r)}</legend>${champs.filter(c => c[1] === r).map(champ).join('')}</fieldset>`).join('');
}

// Contrôle de cohérence (repris du support du 2/12) : renvoie la liste des points à revoir
function coherence(c) {
  const v = c.v, at = c.ateliers.map(a => a.v), pts = [], txt = s => (s || '').trim();
  const sans = at.map((a, i) => txt(a.nom) ? 0 : i + 1).filter(Boolean);
  if (sans.length) pts.push(`Atelier${sans.length > 1 ? 's' : ''} ${sans.join(', ')} sans nom : un circuit, c'est ${NB_ATELIERS} ateliers.`);
  const noms = at.map(a => txt(a.nom).toLowerCase()).filter(Boolean);
  if (new Set(noms).size < noms.length) pts.push('Deux ateliers portent le même nom : évite la redondance, chaque atelier a sa place.');
  if (!txt(v.capacite)) pts.push('Choisis la capacité visée par le circuit.');
  if (v.capacite === 'Endurance' && (!txt(v.filiere) || v.filiere.startsWith('Sans'))) pts.push("Capacité endurance : précise la filière (un circuit enchaîné à effort modéré, c'est de l'aérobie).");
  if (v.capacite && v.capacite !== 'Endurance' && v.filiere && !v.filiere.startsWith('Sans')) pts.push("La filière ne concerne que l'endurance : mets « Sans objet » ou change de capacité.");
  const num = s => { const m = String(s || '').match(/\d+/); return m ? +m[0] : null; };
  if (v.methode === 'Classique 40/20' && ((num(v.effort) && num(v.effort) !== 40) || (num(v.transition) && num(v.transition) !== 20))) pts.push('Méthode 40/20 : les curseurs doivent dire 40 s d\'effort et 20 s de transition.');
  if (!txt(v.tours) || !txt(v.pause)) pts.push('Indique le nombre de tours et la récupération entre les tours.');
  const r = num(v.intensite);
  if (v.filiere === 'Aérobie' && r && (r < 5 || r > 7)) pts.push('Filière aérobie : vise un effort modéré, RPE 6 à 7.');
  if (v.filiere === 'Anaérobie lactique' && num(v.effort) && num(v.effort) < 30) pts.push("Filière lactique : un effort de moins de 30 s ne l'atteint pas.");
  const z = at.map(a => a.zone || '');
  for (let i = 0; i < NB_ATELIERS; i++) { const j = (i + 1) % NB_ATELIERS; if (z[i] && z[i] === z[j] && z[i] !== 'Corps entier') pts.push(`Ateliers ${i + 1} et ${j + 1} : même zone (${z[i].toLowerCase()}). Alterne pour laisser récupérer.`); }
  if (z.filter(Boolean).length === NB_ATELIERS) ['Bas du corps', 'Haut du corps', 'Tronc (gainage)'].forEach(x => { if (!z.includes(x) && !z.includes('Corps entier')) pts.push(`Aucun atelier « ${x.toLowerCase()} » : le circuit n'est pas équilibré.`); });
  const sansSec = at.map((a, i) => txt(a.nom) && !txt(a.securite) ? i + 1 : 0).filter(Boolean);
  if (sansSec.length) pts.push(`Sécurité à écrire pour l'atelier ${sansSec.join(', ')} (« si je vois… je fais… »).`);
  const sansAll = at.map((a, i) => txt(a.nom) && !txt(a.allegee) ? i + 1 : 0).filter(Boolean);
  if (sansAll.length) pts.push(`Version allégée à prévoir pour l'atelier ${sansAll.join(', ')}.`);
  const sansAnt = at.map((a, i) => txt(a.nom) && !txt(a.antagoniste) ? i + 1 : 0).filter(Boolean);
  if (sansAnt.length) pts.push(`Antagoniste à indiquer pour l'atelier ${sansAnt.join(', ')} : quel atelier fait le mouvement inverse ?`);
  if (!txt(v.echauffement) || !txt(v.retour)) pts.push("Prévois l'échauffement et le retour au calme.");
  return pts;
}

// Schéma du circuit : 6 ateliers en anneau, flèches dans le sens du passage, couleur = zone
function schemaCircuit(c, base) {
  const W = 350, cx = W / 2, cy = W / 2, R = 118, r = 42;
  const pos = i => { const a = -Math.PI / 2 + i * 2 * Math.PI / NB_ATELIERS; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; };
  const fl = [...Array(NB_ATELIERS)].map((_, i) => {
    const [x1, y1] = pos(i), [x2, y2] = pos((i + 1) % NB_ATELIERS), dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy), k = (r + 6) / d;
    return `<line x1="${x1 + dx * k}" y1="${y1 + dy * k}" x2="${x2 - dx * k}" y2="${y2 - dy * k}" class="sc-fl" marker-end="url(#sc-pointe)"/>`;
  }).join('');
  const noeuds = c.ateliers.map((a, i) => {
    const [x, y] = pos(i), nom = (a.v.nom || '').trim(), coul = COUL_ZONE[a.v.zone] || '#9AA7BD', p = Math.round(100 * remplis(CHAMPS_AT, a.v) / CHAMPS_AT.length);
    const mots = (nom || 'À créer').split(/\s+/), l1 = [], l2 = [];
    mots.forEach(m => ((l1.join(' ') + ' ' + m).trim().length <= 10 && !l2.length ? l1 : l2).push(m));
    let t2 = l2.join(' '); if (t2.length > 11) t2 = t2.slice(0, 10) + '…';
    return `<a href="#${base}/${i + 1}" aria-label="Atelier ${i + 1} : ${esc(nom || 'à créer')}, ${p} % rempli">
      <circle cx="${x}" cy="${y}" r="${r}" fill="${nom ? coul : '#fff'}" stroke="${coul}" stroke-width="3" ${nom ? '' : 'stroke-dasharray="6 5"'}/>
      <text x="${x}" y="${y - r + 17}" class="sc-num" fill="${nom ? '#fff' : '#0B1D3A'}">${i + 1}</text>
      <text x="${x}" y="${y + (t2 ? 0 : 6)}" class="sc-nom" fill="${nom ? '#fff' : '#0B1D3A'}">${esc(l1.join(' ') || t2)}</text>
      ${t2 && l1.length ? `<text x="${x}" y="${y + 14}" class="sc-nom" fill="${nom ? '#fff' : '#0B1D3A'}">${esc(t2)}</text>` : ''}
      <text x="${x}" y="${y + r - 8}" class="sc-pct" fill="${nom ? '#fff' : '#0B1D3A'}">${p} %</text></a>`;
  }).join('');
  const v = c.v, centre = [v.methode, v.tours && (v.tours + (/tour/i.test(v.tours) ? '' : ' tours')), v.intensite && ('RPE ' + v.intensite.replace(/^RPE\s*/i, ''))].filter(Boolean);
  return `<svg class="schema-circuit" viewBox="0 0 ${W} ${W}" role="group" aria-label="Schéma du circuit : touche un atelier pour ouvrir sa fiche">
    <defs><marker id="sc-pointe" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#0B1D3A"/></marker></defs>
    <circle cx="${cx}" cy="${cy}" r="${R}" class="sc-anneau"/>${fl}
    <text x="${cx}" y="${cy - 8}" class="sc-titre">${esc((v.nom || 'Mon circuit').slice(0, 22))}</text>
    ${centre.map((t, i) => `<text x="${cx}" y="${cy + 12 + i * 16}" class="sc-info">${esc(String(t).slice(0, 24))}</text>`).join('')}
    ${noeuds}</svg>
    <p class="sc-legende">${ZONES.map(z => `<span><i style="background:${COUL_ZONE[z]}"></i>${esc(z)}</span>`).join('')}<span><i class="sc-vide"></i>À créer</span></p>`;
}

// Texte envoyé au formateur (colonne Titre du tableau de suivi) : le circuit, puis chaque atelier
function texteCircuit(c) {
  const lignes = (champs, v) => champs.filter(([k]) => ((v || {})[k] || '').trim()).map(([k, , lib]) => `${lib} : ${v[k].trim()}`);
  return ['CIRCUIT', ...lignes(CHAMPS_CIRCUIT, c.v), ...c.ateliers.flatMap((a, i) => ['', `ATELIER ${i + 1}`, ...lignes(CHAMPS_AT, a.v)])].join('\n');
}

function vueCircuit(c, ici) {
  const pts = coherence(c);
  return `${schemaCircuit(c, ici)}
    <div class="ateliers">${c.ateliers.map((a, i) => `<a class="atelier" href="#${ici}/${i + 1}" style="border-left-color:${COUL_ZONE[a.v.zone] || 'var(--border)'}"><span class="mn">${i + 1}</span><span><b>${esc(a.v.nom || 'Atelier à créer')}</b><small>${esc(a.v.zone || 'Zone à choisir')} · ${Math.round(100 * remplis(CHAMPS_AT, a.v) / CHAMPS_AT.length)} % rempli</small></span><span class="go">›</span></a>`).join('')}</div>
    <div class="coherence ${pts.length ? '' : 'ok'}" aria-live="polite"><h2>${pts.length ? 'Cohérence : ' + pts.length + ' point' + (pts.length > 1 ? 's' : '') + ' à revoir' : 'Cohérence : rien à signaler'}</h2>${pts.length ? `<ul>${pts.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : '<p>Ton circuit est complet et cohérent avec le cours.</p>'}</div>`;
}

async function ecranCircuit(cid, n) {
  const base = 'circuit';
  if (!cid) {
    const liste = mesCircuits();
    main.innerHTML = `<div class="scr fiche">
      <div class="topbar"><a class="round" href="#modules" aria-label="Retour aux modules">‹</a><span class="eyebrow">Circuit training · ${NB_ATELIERS} ateliers</span><span></span></div>
      <h1>Mon circuit</h1>
      <p class="note">Crée ton circuit de ${NB_ATELIERS} ateliers : d'abord les réglages du circuit, puis une fiche par atelier. Le schéma te montre ton circuit ; touche un atelier pour ouvrir sa fiche. Tout est enregistré sur ton téléphone. Quand tout est prêt, tu envoies le circuit complet à ton formateur, une seule fois.</p>
      <button type="button" class="btn gold large" data-a="nouveau">Nouveau circuit</button>
      <div class="ateliers">${liste.map(c => `<a class="atelier" href="#${base}/${c.uid}"><span class="mn pct">${pctC(c)}%</span><span><b>${esc(c.v.nom || 'Circuit sans nom')}</b><small>${c.envoi ? 'Envoyé le ' + new Date(c.envoi).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) : c.ateliers.filter(a => (a.v.nom || '').trim()).length + ' atelier(s) sur ' + NB_ATELIERS + ' · pas encore envoyé'}</small></span><span class="go">›</span></a>`).join('')}</div>
      ${liste.length ? '' : '<p class="small">Pas encore de circuit. Commence par « Nouveau circuit ».</p>'}
      <p class="small">Besoin d'un exemple ? <a href="#fiche/circuit-training">Les fiches exercices du circuit</a> sont remplies.</p></div>`;
    main.querySelector('[data-a=nouveau]').addEventListener('click', () => {
      const c = { uid: Date.now().toString(36), cree: new Date().toISOString(), v: {}, ateliers: [...Array(NB_ATELIERS)].map(() => ({ v: {} })) };
      garderCircuits([c, ...mesCircuits()]); aller(`${base}/${c.uid}`);
    });
    return;
  }
  const c = mesCircuits().find(x => x.uid === cid); if (!c) return aller(base);
  const ici = `${base}/${cid}`, bloque = !!c.envoi;
  if (n) {
    // Fiche d'un atelier
    const i = +n - 1, a = c.ateliers[i]; if (!a) return aller(ici);
    main.innerHTML = `<div class="scr fiche">
      <div class="topbar"><a class="round" href="#${ici}" aria-label="Retour au circuit">‹</a><span class="eyebrow">${esc(c.v.nom || 'Mon circuit')} · atelier ${n} sur ${NB_ATELIERS}</span><span class="enreg small" aria-live="polite"></span></div>
      <form class="form fiche-form" novalidate>${formChamps(CHAMPS_AT, a.v, 'at')}</form>
      <div class="fiche-nav">${i > 0 ? `<a class="btn sec" href="#${ici}/${i}">‹ Atelier ${i}</a>` : '<span></span>'}<a class="btn sec" href="#${ici}">Le circuit</a>${i < NB_ATELIERS - 1 ? `<a class="btn sec" href="#${ici}/${i + 2}">Atelier ${i + 2} ›</a>` : '<span></span>'}</div>
      <p class="note">${bloque ? 'Circuit envoyé à ton formateur : il ne se modifie plus.' : 'Enregistré sur ton téléphone à chaque modification. Le circuit s\'envoie en entier, depuis la page du circuit.'}</p></div>`;
    const form = main.querySelector('form'), enreg = main.querySelector('.enreg');
    if (bloque) { form.querySelectorAll('input,select,textarea').forEach(x => { x.disabled = true; }); return; }
    const sauver = () => {
      const l = mesCircuits(), x = l.find(y => y.uid === cid); if (!x || x.envoi) return;
      CHAMPS_AT.forEach(([k]) => { x.ateliers[i].v[k] = form.elements[k].value; }); x.modif = new Date().toISOString();
      garderCircuits(l); enreg.textContent = 'Enregistré';
    };
    form.addEventListener('input', sauver); form.addEventListener('change', sauver);
    return;
  }
  // Page du circuit : schéma, cohérence, réglages, envoi
  main.innerHTML = `<div class="scr fiche">
    <div class="topbar"><a class="round" href="#${base}" aria-label="Retour à mes circuits">‹</a><span class="eyebrow">Mon circuit · ${pctC(c)} % rempli</span><span class="enreg small" aria-live="polite"></span></div>
    <h1>${esc(c.v.nom || 'Mon circuit')}</h1>
    <div data-a="vue">${vueCircuit(c, ici)}</div>
    <h2>Les réglages du circuit</h2>
    <form class="form fiche-form" novalidate>${formChamps(CHAMPS_CIRCUIT, c.v, 'ci')}</form>
    <p class="note" data-a="note-envoi">${bloque ? 'Circuit envoyé à ton formateur : il ne se modifie plus. Pour un autre circuit, crée un nouveau circuit.' : `L'envoi part avec les ${NB_ATELIERS} ateliers et il est définitif : relis tout avant d'envoyer.`}</p>
    <div class="cta"><button type="button" class="btn sec" data-a="suppr">Supprimer</button><button type="button" class="btn gold" data-a="envoyer">Envoyer mon circuit à mon formateur</button></div>
  </div>`;
  const form = main.querySelector('form'), enreg = main.querySelector('.enreg'), btn = main.querySelector('[data-a=envoyer]');
  const sauver = () => {
    const l = mesCircuits(), x = l.find(y => y.uid === cid); if (!x || x.envoi) return;
    CHAMPS_CIRCUIT.forEach(([k]) => { x.v[k] = form.elements[k].value; }); x.modif = new Date().toISOString();
    garderCircuits(l); enreg.textContent = 'Enregistré';
  };
  form.addEventListener('input', sauver);
  // Le schéma et la cohérence se mettent à jour sans recharger la page (le bouton d'envoi reste en place)
  form.addEventListener('change', () => { sauver(); const x = mesCircuits().find(y => y.uid === cid); if (x) { main.querySelector('[data-a=vue]').innerHTML = vueCircuit(x, ici); main.querySelector('h1').textContent = x.v.nom || 'Mon circuit'; } });
  main.querySelector('[data-a=suppr]').addEventListener('click', e => confirmer(e.target, 'Supprimer ce circuit de ton téléphone ?', () => { garderCircuits(mesCircuits().filter(y => y.uid !== cid)); aller(base); }));
  const verrouiller = x => {
    btn.disabled = true;
    btn.textContent = 'Envoyé le ' + new Date(x.envoi).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    form.querySelectorAll('input,select,textarea').forEach(y => { y.disabled = true; });
    main.querySelector('[data-a=suppr]').hidden = true;
    main.querySelector('[data-a=note-envoi]').textContent = 'Circuit envoyé à ton formateur : il ne se modifie plus. Pour un autre circuit, crée un nouveau circuit.';
  };
  if (bloque) verrouiller(c);
  btn.addEventListener('click', () => {
    if (btn.disabled) return;
    sauver(); const x = mesCircuits().find(y => y.uid === cid);
    if (!(x.v.nom || '').trim()) { enreg.textContent = "Donne d'abord un nom au circuit"; form.elements.nom.focus(); return; }
    const manque = x.ateliers.filter(a => !(a.v.nom || '').trim()).length;
    if (manque) { modale('Circuit incomplet', `Il manque ${manque} atelier${manque > 1 ? 's' : ''} sur ${NB_ATELIERS}. Crée les ${NB_ATELIERS} ateliers avant d'envoyer.`, 'OK'); return; }
    const p = coherence(x).length;
    modale('Envoyer ton circuit à ton formateur ?', `Le circuit part avec ses ${NB_ATELIERS} ateliers. Tu ne pourras plus le modifier ni le renvoyer. Un seul appui suffit.${p ? ` Attention : il reste ${p} point${p > 1 ? 's' : ''} de cohérence à revoir.` : ''}`, 'Envoyer', () => {
      const l = mesCircuits(), y = l.find(z => z.uid === cid); if (y.envoi) return verrouiller(y);
      suivi.noter('fiche', { lecon: 'circuit-6-ateliers', titre: texteCircuit(y), mode: 'circuit ' + NB_ATELIERS + ' ateliers' });
      y.envoi = new Date().toISOString(); garderCircuits(l); verrouiller(y);
      modale('Circuit envoyé', navigator.onLine ? 'Ton formateur reçoit ton circuit et ses ' + NB_ATELIERS + ' ateliers. Inutile d\'appuyer à nouveau.' : 'Il partira automatiquement à la prochaine connexion. Inutile d\'appuyer à nouveau.', 'OK');
    });
  });
}

// ---------- Modules (leçons d'un thème) ----------
async function ecranModules() {
  const themes = M.themes.filter(t => t.lecons);
  const t = themes.find(x => x.id === themeCourant) || themes[0];
  const fichiers = {};
  for (const id of t.lecons) { const l = M.lecons[id]; if (l.fichier && !fichiers[l.fichier]) fichiers[l.fichier] = await getFichier(l.fichier); }
  const nbQ = id => { const l = M.lecons[id]; if (!l.fichier) return 0; return fichiers[l.fichier].filter(q => l.partie ? q.partie === l.partie : q.lecon === id).length; };
  main.innerHTML = `<div class="scr">
    <div class="topbar"><span class="eyebrow">Plan de formation${t.bloc ? ' · ' + t.bloc : ''}</span></div>
    <div class="pills" role="tablist">${themes.map(x => `<button type="button" role="tab" class="pill ${x.id === t.id ? 'on' : ''}" aria-selected="${x.id === t.id}" data-t="${x.id}">${esc(x.titre)}</button>`).join('')}</div>
    <div class="lecons">${t.lecons.map(id => {
      const l = M.lecons[id];
      if (l.verrou) return `<div class="lesson locked"><div><h3>${esc(l.titre)}</h3><p>Se débloque après la séance</p></div><span aria-label="verrouillé">🔒</span></div>`;
      if (l.format === 'outil') return `<button type="button" class="lesson" data-o="${id}"><div class="grow"><h3><span class="b3d">OUTIL</span> ${esc(l.titre)}</h3><p>${esc(l.desc || 'Outil interactif')}</p></div><span class="go">›</span></button>`;
      if (l.format === 'fiche') return `<a class="lesson" href="${l.url ? esc(l.url) : '#' + (l.lien || 'fiche/' + l.fiche)}"><div class="grow"><h3><span class="b3d">FICHE</span> ${esc(l.titre)}</h3><p>${esc(l.desc || 'Fiche de préparation')}</p></div><span class="go">›</span></a>`;
      if (l.format === 'cours') return `<a class="lesson" href="#anatomie/${l.cours}"><div class="grow"><h3><span class="b3d">ATLAS 3D</span> ${esc(l.titre)}</h3><p>${esc(l.desc || 'Cours et missions dans l\'atlas')}</p></div><span class="go">›</span></a>`;
      const best = store.meilleur(id), n = nbQ(id);
      const info = `${l.format === '3d' ? 'Scène 3D' : n + ' questions'}${l.desc && l.format !== '3d' ? ' · ' + esc(l.desc) : ''}`;
      if (l.recent) return `<button type="button" class="lesson recent" data-l="${id}"><div><span class="tag">RÉCENT</span><h3>${esc(l.titre)}</h3><p>${info} · ${diff(l.difficulte)}</p>${best !== null ? `<p>Meilleur score : ${best} %</p>` : ''}</div><span class="go">›</span><span class="blob"></span></button>`;
      return `<button type="button" class="lesson" data-l="${id}"><div class="grow"><h3>${l.format === '3d' ? '<span class="b3d">3D</span> ' : ''}${esc(l.titre)}</h3><p>${info} · ${diff(l.difficulte)}</p>
        ${best !== null ? `<div class="bar"><i style="width:${best}%"></i></div><p class="small">Meilleur score : ${best} % · ${STATUTS[statut(best)].lib}</p>` : ''}</div><span class="go">›</span></button>`;
    }).join('')}</div></div>`;
  main.querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => { themeCourant = b.dataset.t; ecranModules(); }));
  main.querySelectorAll('[data-l]').forEach(b => b.addEventListener('click', () => lancerLecon(b.dataset.l)));
  main.querySelectorAll('[data-o]').forEach(b => b.addEventListener('click', () => lancerOutil(b.dataset.o)));
}

// ---------- Sessions ----------
async function lancerOutil(id, retour = 'modules') {
  // Outil interactif hors questionnaire : pas de score, on note seulement l'ouverture pour le suivi.
  // Son code n'est chargé qu'à la première ouverture (accueil plus léger).
  const { renderOutilCarburant } = await import('./questions/outil-carburant.js');
  if (nettoyer) { nettoyer(); nettoyer = null; }
  nav(''); app.classList.add('en-activite');
  suivi.noter('outil', { outil: M.lecons[id].outil, titre: M.lecons[id].titre });
  nettoyer = renderOutilCarburant(main, () => aller(retour));
  main.scrollTop = 0; window.scrollTo(0, 0);
}
async function lancerLecon(id, retour = 'modules') {
  retourVers = retour;
  const l = M.lecons[id]; const questions = await tirageLecon(id);
  demarrer({ type: 'lecon', lecon: id, titre: l.titre, questions });
}
async function lancerExamen() {
  const questions = await tirageExamen();
  demarrer({ type: 'examen', lecon: 'examen-blanc', titre: 'Examen blanc', questions, reponses: {}, reste: M.examen.duree });
}
function demarrer(s) {
  if (nettoyer) { nettoyer(); nettoyer = null; }
  session = Object.assign({ i: 0, resultats: [], t0: Date.now() }, s); nav(''); app.classList.add('en-activite'); afficherQuestion();
}
function enTete(s) {
  const n = s.questions.length;
  return `<div class="act-top"><button type="button" class="round" data-act="quitter" aria-label="Quitter l'activité">‹</button>
    <span class="act-titre">${esc(s.titre)}</span>
    ${s.type === 'examen' ? `<span class="timer" aria-live="off">${fmt(s.reste)}</span>` : n > 1 ? `<span class="count">${s.i + 1} / ${n}</span>` : ''}</div>
    <div class="progress" aria-hidden="true"><i style="width:${100 * (s.i) / n}%"></i></div>`;
}
const fmt = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

async function afficherQuestion() {
  if (nettoyer) { nettoyer(); nettoyer = null; }
  const s = session, q = s.questions[s.i];
  if (q.format === 'reperage_3d') {
    if (!window.THREE) { main.innerHTML = '<div class="act"><p class="small" style="padding:24px">Chargement de la scène 3D…</p></div>'; await chargerThree(); if (session !== s) return; }
    main.innerHTML = `<div class="act act-3d">${enTete(s)}<div class="stage"></div><div class="sheet"></div></div>`;
    nettoyer = renderReperage(q, main.querySelector('.stage'), main.querySelector('.sheet'), { reduire: reduire(), onFin: r => { s.resultats.push(r); suivante(); } });
  } else {
    main.innerHTML = `<div class="act">${enTete(s)}<div class="qzone"></div>${s.type === 'examen' ? `<div class="exam-nav"><button type="button" class="btn sec" data-act="prec" ${s.i === 0 ? 'disabled' : ''}>‹ Précédente</button><button type="button" class="btn sec" data-act="terminer">Terminer l'examen</button></div>` : ''}</div>`;
    renderTexte(q, main.querySelector('.qzone'), {
      mode: s.type === 'examen' ? 'examen' : 'lecon', reponseExamen: s.reponses && s.reponses[q.id],
      onFin: r => {
        if (s.type === 'examen') { s.reponses[q.id] = r.choix; if (r.provisoire) return; return suivante(); }
        s.resultats.push(r); suivante();
      }
    });
    if (s.type === 'examen') {
      main.querySelector('[data-act=prec]').addEventListener('click', () => { s.i--; afficherQuestion(); });
      main.querySelector('[data-act=terminer]').addEventListener('click', e => confirmer(e.target, 'Terminer maintenant ?', finExamen));
      if (!s.timer) s.timer = setInterval(() => { s.reste--; const t = main.querySelector('.timer'); if (t) { t.textContent = fmt(s.reste); t.classList.toggle('warn', s.reste <= 300); } if (s.reste <= 0) finExamen(); }, 1000);
    }
  }
  main.querySelector('[data-act=quitter]').addEventListener('click', e => {
    const fait = s.resultats.length || (s.reponses && Object.keys(s.reponses).length);
    if (fait) confirmer(e.currentTarget, 'Quitter ? Ta progression sur cette activité sera perdue.', () => aller(s.type === 'examen' ? 'accueil' : retourVers)); else aller(s.type === 'examen' ? 'accueil' : retourVers);
  });
  main.scrollTop = 0; window.scrollTo(0, 0);
  const h = main.querySelector('.q-enonce'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
}
// Confirmation dans la page (les boîtes de dialogue du navigateur ne sont pas utilisées)
function confirmer(ancre, texte, ok) {
  document.querySelectorAll('.confirm').forEach(x => x.remove());
  const d = document.createElement('div'); d.className = 'confirm'; d.setAttribute('role', 'alertdialog');
  d.innerHTML = `<p>${esc(texte)}</p><div><button type="button" class="btn sec">Annuler</button><button type="button" class="btn pri">Confirmer</button></div>`;
  document.body.appendChild(d);
  d.querySelector('.sec').addEventListener('click', () => d.remove());
  d.querySelector('.pri').addEventListener('click', () => { d.remove(); ok(); });
  d.querySelector('.pri').focus();
}
function suivante() {
  const s = session; s.i++;
  if (s.i < s.questions.length) afficherQuestion(); else if (s.type === 'examen') finExamen(); else finLecon();
}

// ---------- Correction ----------
function enregistrer(s, b, res) {
  suivi.noter('activite', { lecon: s.lecon, titre: s.titre, mode: s.type, secondes: Math.round((Date.now() - s.t0) / 1000), pts: b.pts, total: b.total,
    notions: Object.fromEntries(Object.entries(b.notions).map(([k, v]) => [k, { statut: v.statut, pts: v.pts, n: v.n }])),
    reponses: (res || []).map(r => ({ id: r.q.id, ok: r.ok, essai: r.essai, cert: r.cert != null ? ['Sûr', 'Hésitant', 'Au hasard'][r.cert] : undefined })) });
  store.ajouterEssai({ lecon: s.lecon, titre: s.titre, date: new Date().toISOString(), pts: b.pts, total: b.total,
    notions: Object.fromEntries(Object.entries(b.notions).map(([k, v]) => [k, { pts: v.pts, n: v.n }])) });
}
function finLecon() {
  const s = session; if (nettoyer) { nettoyer(); nettoyer = null; }
  const b = bilan(s.resultats); enregistrer(s, b, s.resultats);
  const pct = Math.round(100 * b.pts / b.total);
  const rates = s.resultats.filter(r => r.q.format !== 'reperage_3d' && !(r.ok && r.essai === 1));
  const hasard = s.resultats.filter(r => r.ok && r.cert === 2).length;
  const r3d = s.resultats.find(r => r.q.format === 'reperage_3d');
  const facettes = Array.from({ length: 9 }, (_, i) => `<rect x="${8 + (i % 3) * 16}" y="${40 - Math.floor(i / 3) * 16}" width="16" height="16" fill="${i < Math.round(pct / 100 * 9) ? (i % 4 === 3 ? '#E8941A' : '#2DC4B2') : '#1B57D4'}"/>`).join('');
  main.innerHTML = `<div class="scr">
    <div class="topbar"><span class="eyebrow">Correction · ${esc(s.titre)}</span></div>
    <div class="res"><svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true"><rect x="6" y="6" width="52" height="52" rx="10" fill="#040F26"/>${facettes}</svg>
      <div><b>${r3d && s.questions.length === 1 ? `${r3d.total} / ${r3d.total} trouvées` : `${fmtPts(b.pts)} / ${b.total}`}</b>
      <span>${pct} % · ${STATUTS[statut(pct)].lib}${r3d ? ` · ${r3d.erreurs} erreur${r3d.erreurs > 1 ? 's' : ''}` : ''}${hasard ? ` · ${hasard} bonne${hasard > 1 ? 's' : ''} réponse${hasard > 1 ? 's' : ''} au hasard` : ''}</span></div></div>
    <p class="lbl">Par notion</p>
    <div class="notions">${Object.entries(b.notions).map(([nom, n]) => `<div class="nt"><span>${esc(nom)}</span>${pastille(n.statut)}
      ${(n.statut === 'P' || n.statut === 'N') && n.remediation ? `<details><summary>Comment progresser</summary><p>${esc(n.remediation)}</p></details>` : ''}</div>`).join('')}</div>
    ${r3d ? `<div class="expl-card">${r3d.detail.map(d => `<p><b>${d.indice ? '◐' : '✓'} ${esc(d.label)}</b>${d.indice ? ' (avec indice)' : ''} : ${esc(d.pourquoi)}</p>`).join('')}${r3d.extra}</div>` : ''}
    ${rates.length ? `<p class="lbl">À revoir (${rates.length})</p><div class="revoir">${rates.map(r => `<details class="expl-card"><summary>${esc(r.q.enonce)}</summary>
      <p class="bonne">Réponse : ${r.q.reponse.map(i => esc(r.q.choix[i])).join(' · ')}</p>${r.q.explication ? `<p>${esc(r.q.explication)}</p>` : ''}${defsHTML(r.q.definitions)}${r.q.atlas ? `<a class="voir-atlas" href="atlas/index.html${esc(r.q.atlas)}" target="_blank" rel="noopener" data-atlas>Revoir dans l'atlas 3D ›</a>` : ''}</details>`).join('')}</div>` : ''}
    <div class="cta">${rates.length ? '<button type="button" class="btn sec" data-a="refaire">Refaire les questions manquées</button>' : ''}
      <button type="button" class="btn gold" data-a="retour">Continuer</button></div></div>`;
  const ref = main.querySelector('[data-a=refaire]');
  if (ref) ref.addEventListener('click', () => demarrer({ type: 'lecon', lecon: s.lecon, titre: s.titre, questions: melange(rates.map(r => r.q)) }));
  main.querySelector('[data-a=retour]').addEventListener('click', () => aller(s.lecon === 'revision' ? 'progression' : retourVers));
  app.classList.remove('en-activite'); nav('progression'); main.scrollTop = 0; window.scrollTo(0, 0);
}
const fmtPts = p => Number.isInteger(p) ? p : p.toFixed(1).replace('.', ',');

function finExamen() {
  const s = session; if (!s || s.fini) return; s.fini = true; clearInterval(s.timer);
  const res = s.questions.map(q => { const ch = s.reponses[q.id] || []; const ok = ch.length > 0 && estJuste(q, ch); return { q, ok, choix: ch, notions: { [q.notion]: { pts: ok ? 1 : 0, n: 1 } } }; });
  const b = bilan(res); enregistrer(s, b, res);
  const pct = Math.round(100 * b.pts / b.total), seuil = M.examen.seuil;
  const faux = res.filter(r => !r.ok);
  main.innerHTML = `<div class="scr">
    <div class="topbar"><span class="eyebrow">Résultat · Examen blanc</span></div>
    <div class="res"><div><b>${b.pts} / ${b.total}</b><span>${pct} % · temps utilisé ${fmt(M.examen.duree - Math.max(0, s.reste))}</span></div></div>
    <div class="fb ${pct >= seuil ? 'ok' : 'no'}"><span class="ico">${pct >= seuil ? '✓' : 'i'}</span><span><b>${pct >= seuil ? 'Niveau satisfaisant pour cette simulation.' : 'À retravailler avant l\'épreuve.'}</b> Repère : ${seuil} %. ${esc(M.examen.seuil_libelle)}.</span></div>
    <p class="lbl">Par partie</p>
    <div class="notions">${Object.entries(b.notions).map(([nom, n]) => `<div class="nt"><span>${esc(nom)} <small>(${n.pts}/${n.n})</small></span>${pastille(n.statut)}</div>`).join('')}</div>
    ${faux.length ? `<p class="lbl">Erreurs (${faux.length})</p><div class="revoir">${faux.map(r => `<details class="expl-card"><summary>${esc(r.q.enonce)}</summary>
      <p>Les affirmations justes :</p><ul>${r.q.reponse.map(i => `<li>${esc(r.q.choix[i])}</li>`).join('')}</ul>${r.q.explication ? `<p>${esc(r.q.explication)}</p>` : ''}</details>`).join('')}</div>` : ''}
    <div class="cta"><button type="button" class="btn sec" data-a="encore">Nouvel examen blanc</button><button type="button" class="btn gold" data-a="retour">Accueil</button></div></div>`;
  main.querySelector('[data-a=encore]').addEventListener('click', lancerExamen);
  main.querySelector('[data-a=retour]').addEventListener('click', () => aller('accueil'));
  app.classList.remove('en-activite'); nav('progression'); main.scrollTop = 0; window.scrollTo(0, 0);
}

// ---------- Progression ----------
async function ecranProgression() {
  const st = store.get();
  const notions = Object.entries(st.notions).map(([nom, n]) => ({ nom, ...n, s: statut(n.pct) })).sort((a, b) => a.pct - b.pct);
  const fragiles = notions.filter(n => n.s === 'P' || n.s === 'N');
  main.innerHTML = `<div class="scr">
    <div class="topbar"><span class="eyebrow">Ma progression</span></div>
    ${st.essais.length ? `
    <div class="stats"><div><b>${st.essais.length}</b><span>activités</span></div><div><b>${notions.filter(n => n.s === 'M' || n.s === 'A').length}</b><span>notions acquises</span></div><div><b>${fragiles.length}</b><span>à consolider</span></div></div>
    ${fragiles.length ? `<button type="button" class="btn gold large" data-a="reviser">Réviser mes ${fragiles.length} notion${fragiles.length > 1 ? 's' : ''} à consolider</button>` : ''}
    <p class="lbl">Notions</p><div class="notions">${notions.map(n => `<div class="nt"><span>${esc(n.nom)}</span>${pastille(n.s)}<div class="bar"><i style="width:${n.pct}%"></i></div></div>`).join('')}</div>
    <p class="lbl">Historique</p><div class="histo">${st.essais.slice(0, 10).map(e => `<div><span>${esc(e.titre)}<small>${new Date(e.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</small></span><b>${Math.round(100 * e.pts / e.total)} %</b></div>`).join('')}</div>
    <p class="note">Ta progression est enregistrée sur cet appareil et transmise à ton formateur. Le statut d'une notion est la moyenne de tes 3 derniers essais.</p>`
    : `<div class="vide">${voxelSVG('cube3d')}<h2>Pas encore d'activité</h2><p>Fais une première leçon : ta progression par notion s'affichera ici, avec les notions à consolider.</p><a class="btn gold" href="#modules">Choisir une leçon</a></div>`}
  </div>`;
  const rv = main.querySelector('[data-a=reviser]');
  if (rv) rv.addEventListener('click', async () => {
    const noms = new Set(fragiles.map(n => n.nom));
    const qs = (await toutesQuestions()).filter(q => noms.has(q.notion) && q.format !== 'reperage_3d');
    const sc = (await getFichier('bassin-danger')).filter(q => Object.values(q.cibles).some(c => noms.has(c.notion)));
    demarrer({ type: 'lecon', lecon: 'revision', titre: 'Révision ciblée', questions: [...sc, ...melange(qs).slice(0, 15)] });
  });
}

// ---------- Identification et information (première ouverture) ----------
function ecranBienvenue(fin) {
  const S = M.suivi, id = suivi.identite() || {};
  app.classList.add('en-activite');
  main.innerHTML = `<div class="scr bienvenue">
    <div class="topbar"><span class="eyebrow">SSA · Entraînement</span></div>
    <h1 class="big">Bienvenue</h1>
    <p class="note">Indique qui tu es pour que ton formateur puisse suivre ta progression.</p>
    <form id="f-id" class="form" novalidate>
      <label for="i-prenom">Prénom</label><input id="i-prenom" name="prenom" autocomplete="given-name" required value="${esc(id.prenom || '')}">
      <label for="i-nom">Nom</label><input id="i-nom" name="nom" autocomplete="family-name" required value="${esc(id.nom || '')}">
      <label for="i-mail">Adresse mail</label><input id="i-mail" name="mail" type="email" autocomplete="email" inputmode="email" required value="${esc(id.mail || '')}">
      <label for="i-groupe">Ton groupe</label><select id="i-groupe" name="groupe" required><option value="">Choisir</option>${S.groupes.map(([v, l]) => `<option value="${v}" ${id.groupe === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>
      <div class="info">
        <b>Ce que l'application transmet à ton formateur</b>
        <p>Ton prénom, ton nom, ton mail et ton groupe ; pour chaque activité : la date, le temps passé, tes réponses et tes scores par notion ; les synthèses et cours que tu ouvres (dont l'atlas 3D) et le temps passé à les lire ; les fiches d'atelier que tu choisis d'envoyer.</p>
        <p><b>Pourquoi :</b> suivre ta progression et adapter les séances. <b>Qui les voit :</b> ton formateur et l'équipe pédagogique de ${esc(S.responsable)}. <b>Combien de temps :</b> ${esc(S.conservation)}.</p>
        <p>Tu peux demander à consulter, corriger ou supprimer tes données ${S.contact ? `en écrivant à <b>${esc(S.contact)}</b>` : 'auprès de ton formateur'}.</p>
      </div>
      <label class="check"><input type="checkbox" id="i-ok" required> J'ai lu ces informations</label>
      <p class="err" id="i-err" aria-live="polite"></p>
      <button type="submit" class="btn gold large">Commencer</button>
    </form></div>`;
  main.querySelector('#f-id').addEventListener('input', () => { main.querySelector('#i-err').textContent = ''; });
  main.querySelector('#f-id').addEventListener('submit', e => {
    e.preventDefault(); const f = e.target, v = k => f.elements[k].value.trim();
    const err = !v('prenom') || !v('nom') ? 'Indique ton prénom et ton nom.' : !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('mail')) ? 'Vérifie ton adresse mail.' : !v('groupe') ? 'Choisis ton groupe.' : !f.querySelector('#i-ok').checked ? 'Coche la case pour confirmer que tu as lu les informations.' : '';
    if (err) { main.querySelector('#i-err').textContent = err; return; }
    const nouveau = !suivi.identite();
    suivi.setIdentite({ prenom: v('prenom'), nom: v('nom'), mail: v('mail').toLowerCase(), groupe: v('groupe'), information: new Date().toISOString() });
    if (nouveau) suivi.noter('ouverture', { premiere: true });
    app.classList.remove('en-activite'); fin();
  });
}

// ---------- Réglages ----------
async function ecranReglages() {
  const r = store.reglages();
  const opt = (k, v, lib) => `<button type="button" class="seg ${r[k] === v ? 'on' : ''}" data-k="${k}" data-v="${v}" aria-pressed="${r[k] === v}">${lib}</button>`;
  main.innerHTML = `<div class="scr">
    <div class="topbar"><span class="eyebrow">Réglages</span></div>
    <div class="set"><b>Taille du texte</b><div class="segs">${opt('texte', 'normal', 'Normale')}${opt('texte', 'grand', 'Grande')}</div></div>
    <div class="set"><b>Lecture adaptée (dyslexie)</b><p>Police OpenDyslexic, lettres et lignes plus espacées, fond crème, pas de majuscules ni d'italique.</p><div class="segs">${opt('dys', 'non', 'Non')}${opt('dys', 'oui', 'Oui')}</div></div>
    <div class="set"><b>Animations</b><div class="segs">${opt('mouvement', 'auto', 'Normales')}${opt('mouvement', 'reduites', 'Réduites')}</div></div>
    <div class="set"><b>Mon identité</b><p>${(() => { const i = suivi.identite() || {}; return `${esc(i.prenom || '')} ${esc(i.nom || '')} · ${esc(i.mail || '')} · ${esc((M.suivi.groupes.find(g => g[0] === i.groupe) || [, ''])[1])}`; })()}</p>
      <p>${suivi.enAttente() ? `${suivi.enAttente()} activité(s) en attente d'envoi : elles partiront à la prochaine connexion.` : 'Toutes tes activités ont été transmises.'}</p>
      <button type="button" class="btn sec" data-a="ident">Modifier</button></div>
    <div class="set"><b>Ma progression</b><p>Elle est enregistrée sur cet appareil et transmise à ton formateur.</p><button type="button" class="btn sec" data-a="effacer">Effacer ma progression</button></div>
    <div class="set"><b>À propos</b><p>Entraînement SSA · version ${esc(M.version)}. Fonctionne hors ligne une fois installée. Tes activités sont transmises à ton formateur (voir « Mon identité »).</p></div>
  </div>`;
  main.querySelectorAll('.seg').forEach(b => b.addEventListener('click', () => { store.setReglage(b.dataset.k, b.dataset.v); appliquerReglages(); ecranReglages(); }));
  main.querySelector('[data-a=ident]').addEventListener('click', () => ecranBienvenue(() => aller('reglages')));
  main.querySelector('[data-a=effacer]').addEventListener('click', e => confirmer(e.target, 'Effacer toute ta progression sur cet appareil ?', () => { store.effacer(); ecranReglages(); }));
}

// ---------- Démarrage ----------
(async function () {
  document.querySelector('.nav').innerHTML = [['accueil', 'Accueil'], ['modules', 'Modules'], ['progression', 'Progression'], ['reglages', 'Réglages']]
    .map(([r, l]) => `<a href="#${r}" data-r="${r}">${ICO[r]}<span>${l}</span></a>`).join('');
  // Bouton fixe sur le bord gauche : lecture adaptée aux personnes dyslexiques (réglage mémorisé sur l'appareil)
  const dysBtn = document.createElement('button'); dysBtn.type = 'button'; dysBtn.className = 'dys-btn';
  dysBtn.innerHTML = '<b aria-hidden="true">Aa</b><span>Lecture adaptée</span>';
  dysBtn.setAttribute('aria-label', 'Lecture adaptée aux personnes dyslexiques');
  dysBtn.addEventListener('click', () => { store.setReglage('dys', store.reglages().dys === 'oui' ? 'non' : 'oui'); appliquerReglages(); if (M && !app.classList.contains('en-activite')) router(); });
  document.body.appendChild(dysBtn);
  appliquerReglages();
  try { M = await getModules(); }
  catch (e) { main.innerHTML = '<div class="scr"><p>Impossible de charger les questions. Vérifie ta connexion puis recharge la page.</p></div>'; return; }
  suivi.init(M.suivi, M.version);
  const lancer = () => { suivreTemps(); router(); };
  window.addEventListener('hashchange', () => { if (suivi.identite()) router(); });
  // Ouverture de l'atlas 3D : notée dans le suivi du formateur (colonne des fiches de cours ouvertes)
  document.addEventListener('click', e => { if (e.target.closest('[data-atlas]')) suivi.noter('cours', { lecon: 'atlas-3d', titre: 'Atlas anatomique 3D', mode: 'atlas', secondes: 0 }); });
  // Un clic sur l'onglet déjà actif (ex. depuis une correction) recharge quand même l'écran
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && a.getAttribute('href') === location.hash) { e.preventDefault(); router(); } });
  if (suivi.identite()) { suivi.noter('ouverture', {}); lancer(); } else ecranBienvenue(lancer);
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost') && !location.hostname.endsWith('claude.ai')) {
    // Nouvelle version activée : le service worker prévient la page. Hors activité, on recharge tout de suite ;
    // pendant une leçon ou un examen, on propose de recharger pour ne rien perdre.
    navigator.serviceWorker.addEventListener('message', e => {
      if (!e.data || e.data.type !== 'maj') return;
      if (e.ports[0]) e.ports[0].postMessage('ok');
      if (!app.classList.contains('en-activite')) return location.reload();
      if (document.querySelector('.maj')) return;
      const b = document.createElement('div'); b.className = 'maj'; b.setAttribute('role', 'status');
      b.innerHTML = '<span>Nouvelle version disponible</span><button type="button" class="btn gold">Mettre à jour</button>';
      b.querySelector('button').addEventListener('click', () => location.reload());
      document.body.appendChild(b);
    });
    navigator.serviceWorker.register('sw.js').then(reg => {
      reg.update().catch(() => {});
      setInterval(() => reg.update().catch(() => {}), 30 * 60 * 1000);
    }).catch(() => {});
  }
})();
