// Moteur pédagogique : tirage, correction, statuts. Ne connaît rien du graphisme.
import { getModules, getFichier } from '../core/data.js';

export const melange = a => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };

// Statut M/A/P/N (mêmes seuils que les questionnaires de séance)
export const statut = p => p >= 90 ? 'M' : p >= 75 ? 'A' : p >= 50 ? 'P' : 'N';
export const STATUTS = {
  M: { lib: 'Maîtrisé', ico: '★', cls: 'm' }, A: { lib: 'Acquis', ico: '✓', cls: 'a' },
  P: { lib: "En cours d'acquisition", ico: '◐', cls: 'p' }, N: { lib: 'Non acquis', ico: '✕', cls: 'n' }
};
export const CERTITUDES = ['Sûr', 'Hésitant', 'Au hasard'];

export function estJuste(q, choix) {
  const a = [...choix].sort().join(','), b = [...q.reponse].sort().join(',');
  return a === b;
}

// Questions d'une leçon, tirées au hasard
export async function tirageLecon(id) {
  const m = await getModules(); const l = m.lecons[id];
  let qs = await getFichier(l.fichier);
  qs = qs.filter(q => l.partie ? q.partie === l.partie : q.lecon === id);
  return melange(qs).slice(0, l.nb || qs.length);
}

// Examen blanc : répartition par partie (min / max), comme l'ancien simulateur
export async function tirageExamen() {
  const m = await getModules(); const cfg = m.examen;
  const all = await getFichier(cfg.fichier);
  const parts = Object.keys(cfg.parties);
  const parPartie = Object.fromEntries(parts.map(p => [p, melange(all.filter(q => String(q.partie) === p))]));
  let sel = [], reste = cfg.nb;
  parts.forEach((p, i) => {
    const [min, max] = cfg.parties[p];
    const n = Math.min(Math.max(min, Math.floor(reste / (parts.length - i))), max, parPartie[p].length);
    sel.push(...parPartie[p].splice(0, n)); reste -= n;
  });
  const pool = melange(parts.flatMap(p => parPartie[p]));
  while (sel.length < cfg.nb && pool.length) sel.push(pool.shift());
  return sel.sort((a, b) => a.partie - b.partie);
}

// Bilan d'une session : points par notion, statut, erreurs
export function bilan(resultats) {
  const notions = {}; let pts = 0, total = 0;
  for (const r of resultats) {
    for (const [nom, v] of Object.entries(r.notions)) {
      const n = notions[nom] || (notions[nom] = { pts: 0, n: 0, remediation: r.remediation || '' });
      n.pts += v.pts; n.n += v.n; pts += v.pts; total += v.n;
    }
  }
  for (const n of Object.values(notions)) n.statut = statut(100 * n.pts / n.n);
  return { notions, pts, total };
}
