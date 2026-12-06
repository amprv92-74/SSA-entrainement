// Suivi pédagogique : identité du stagiaire et envoi des activités au formateur (Google Sheet via Apps Script).
// Les événements sont mis en file sur l'appareil et envoyés dès qu'une connexion est disponible.
const KEY_ID = 'ssa-identite', KEY_FILE = 'ssa-file-envoi';
let endpoint = '', version = '';
const lire = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
const ecrire = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

export const suivi = {
  init(cfg, v) { endpoint = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) ? '' : (cfg && cfg.endpoint) || ''; // pas d'envoi au formateur pendant les tests en local
    version = v; window.addEventListener('online', () => this.envoyer()); this.envoyer(); },
  identite: () => lire(KEY_ID, null),
  setIdentite(id) { ecrire(KEY_ID, Object.assign({ depuis: new Date().toISOString(), appareil: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())) }, lire(KEY_ID, {}), id)); },
  // type : ouverture | activite | cours | temps
  noter(type, donnees) {
    const id = this.identite(); if (!id) return;
    const f = lire(KEY_FILE, []);
    // id unique : permet au script du Sheet d'ignorer un événement renvoyé deux fois
    f.push({ id: (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2)), type, date: new Date().toISOString(), version, stagiaire: { prenom: id.prenom, nom: id.nom, mail: id.mail, groupe: id.groupe, appareil: id.appareil }, ...donnees });
    ecrire(KEY_FILE, f.slice(-500)); this.envoyer();
  },
  enAttente: () => lire(KEY_FILE, []).length,
  async envoyer() {
    const f = lire(KEY_FILE, []); if (!f.length || !endpoint || !navigator.onLine || this._enCours) return;
    this._enCours = true;
    try {
      // text/plain évite la requête préalable CORS refusée par Apps Script
      await fetch(endpoint, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(f) });
      const reste = lire(KEY_FILE, []).slice(f.length); ecrire(KEY_FILE, reste);
    } catch (e) { /* hors ligne ou serveur indisponible : on réessaiera */ }
    this._enCours = false;
  }
};

// Temps d'utilisation actif (application visible), envoyé à chaque mise en arrière-plan
let debut = null;
export function suivreTemps() {
  const go = () => { debut = Date.now(); };
  const stop = () => { if (debut) { const s = Math.round((Date.now() - debut) / 1000); debut = null; if (s >= 5) suivi.noter('temps', { secondes: s }); } };
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : go());
  window.addEventListener('pagehide', stop);
  go();
}
