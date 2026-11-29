// Stockage local de la progression (reste sur l'appareil du stagiaire, rien n'est envoyé).
const KEY = 'ssa-app-v1';
const vide = () => ({ essais: [], notions: {}, reglages: { mouvement: 'auto', texte: 'normal' } });
let etat = vide();
try { const s = localStorage.getItem(KEY); if (s) etat = Object.assign(vide(), JSON.parse(s)); } catch (e) { /* stockage indisponible : la session reste en mémoire */ }

function save() { try { localStorage.setItem(KEY, JSON.stringify(etat)); } catch (e) {} }

export const store = {
  get: () => etat,
  reglages: () => etat.reglages,
  setReglage(k, v) { etat.reglages[k] = v; save(); },
  // Enregistre un essai et met à jour le cumul par notion (moyenne glissante sur les 3 derniers essais)
  ajouterEssai(essai) {
    etat.essais.unshift(essai);
    etat.essais = etat.essais.slice(0, 60);
    for (const [nom, r] of Object.entries(essai.notions)) {
      const n = etat.notions[nom] || { hist: [] };
      n.hist.unshift(Math.round(100 * r.pts / r.n));
      n.hist = n.hist.slice(0, 3);
      n.pct = Math.round(n.hist.reduce((a, b) => a + b, 0) / n.hist.length);
      n.date = essai.date;
      etat.notions[nom] = n;
    }
    save();
  },
  meilleur(lecon) {
    const l = etat.essais.filter(e => e.lecon === lecon);
    return l.length ? Math.max(...l.map(e => Math.round(100 * e.pts / e.total))) : null;
  },
  effacer() { etat = vide(); save(); }
};
