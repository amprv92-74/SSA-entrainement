/**
 * Réception du suivi de l'application d'entraînement SSA.
 * À coller dans le Google Sheet « SSA_Suivi-application_2026-2027 » : Extensions > Apps Script.
 * Puis Déployer > Nouveau déploiement > Application Web : Exécuter en tant que « Moi », Accès « Tout le monde ».
 * Copier l'URL /exec obtenue et la transmettre : elle va dans data/modules.json (suivi.endpoint).
 * Une feuille par groupe : « Groupe 75 », « Groupe 93 », « Groupe 94 », plus « Stagiaires ».
 */
const SHEET_ID = '14b3ec4ecqtTCoHMfzCtLVmUVm81Y3PsRgEHaF-M4WAQ';
function classeur_() { return SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.openById(SHEET_ID); }
const ENTETES = ['Reçu le', 'Date (appareil)', 'Type', 'Prénom', 'Nom', 'Mail', 'Leçon', 'Titre', 'Mode', 'Durée (min)',
  'Score', 'Sur', '%', 'Notions (statut)', 'Réponses (détail)', 'Version', 'Appareil'];

function doPost(e) {
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const evts = JSON.parse(e.postData.contents);
    const ss = classeur_();
    // Anti-doublon : un téléphone mis en veille pendant l'envoi renvoie sa file à la connexion suivante.
    // Chaque événement déjà reçu (même identifiant, ou même date + type + mail + leçon) est ignoré.
    const cache = CacheService.getScriptCache();
    (Array.isArray(evts) ? evts : [evts]).forEach(ev => {
      const s = ev.stagiaire || {};
      const cle = 'ev:' + (ev.id || [ev.date, ev.type, s.mail, ev.lecon || ''].join('|')).slice(0, 240);
      if (cache.get(cle) || dejaRecu_(ss, 'Groupe ' + (s.groupe || 'inconnu'), ev, s)) return;
      cache.put(cle, '1', 21600);
      const sh = feuille_(ss, 'Groupe ' + (s.groupe || 'inconnu'), ENTETES);
      const notions = ev.notions ? Object.keys(ev.notions).map(n => n + ' : ' + ev.notions[n].statut + ' (' + ev.notions[n].pts + '/' + ev.notions[n].n + ')').join(' | ') : '';
      const rep = ev.reponses ? ev.reponses.map(r => r.id + '=' + (r.ok ? 'juste' : 'faux') + (r.essai === 2 ? ' (2e essai)' : '') + (r.cert ? ' [' + r.cert + ']' : '')).join(' ; ') : '';
      const duree = ev.secondes ? Math.round(ev.secondes / 6) / 10 : '';
      sh.appendRow([new Date(), ev.date, ev.type, s.prenom, s.nom, s.mail, ev.lecon || '', ev.titre || '', ev.mode || '', duree,
        ev.pts != null ? ev.pts : '', ev.total || '', ev.total ? Math.round(100 * ev.pts / ev.total) : '', notions, rep, ev.version || '', s.appareil || '']);
      majStagiaire_(ss, s, ev);
    });
    return ContentService.createTextOutput('ok');
  } finally { lock.releaseLock(); }
}

// Vérifie dans les 300 dernières lignes du groupe si l'événement y est déjà (même date appareil, type, mail, leçon)
function dejaRecu_(ss, nom, ev, s) {
  const sh = ss.getSheetByName(nom); if (!sh || sh.getLastRow() < 2) return false;
  const n = Math.min(300, sh.getLastRow() - 1), debut = sh.getLastRow() - n + 1;
  const v = sh.getRange(debut, 2, n, 6).getDisplayValues();
  return v.some(r => r[0] === String(ev.date) && r[1] === ev.type && String(r[4]).toLowerCase() === String(s.mail || '').toLowerCase() && r[5] === (ev.lecon || ''));
}

// Feuille « Stagiaires » : une ligne par stagiaire, cumuls mis à jour à chaque événement
function majStagiaire_(ss, s, ev) {
  const sh = feuille_(ss, 'Stagiaires', ['Mail', 'Prénom', 'Nom', 'Groupe', 'Première utilisation', 'Dernière utilisation', 'Temps total (min)', 'Activités', 'Fiches de cours ouvertes']);
  const data = sh.getDataRange().getValues();
  let i = data.findIndex((r, k) => k > 0 && String(r[0]).toLowerCase() === String(s.mail || '').toLowerCase());
  if (i < 0) { sh.appendRow([s.mail, s.prenom, s.nom, s.groupe, new Date(), new Date(), 0, 0, 0]); i = sh.getLastRow() - 1; }
  const row = i + 1, r = sh.getRange(row, 1, 1, 9).getValues()[0];
  r[1] = s.prenom; r[2] = s.nom; r[3] = s.groupe; r[5] = new Date();
  if (ev.type === 'temps') r[6] = Math.round((Number(r[6]) + ev.secondes / 60) * 10) / 10;
  if (ev.type === 'activite') r[7] = Number(r[7]) + 1;
  if (ev.type === 'cours') r[8] = Number(r[8]) + 1;
  sh.getRange(row, 1, 1, 9).setValues([r]);
}

function feuille_(ss, nom, entetes) {
  let sh = ss.getSheetByName(nom);
  if (!sh) { sh = ss.insertSheet(nom); sh.appendRow(entetes); sh.setFrozenRows(1); sh.getRange(1, 1, 1, entetes.length).setFontWeight('bold').setBackground('#1F3864').setFontColor('#FFFFFF'); }
  return sh;
}

// Test manuel depuis l'éditeur : exécuter testerReception puis vérifier la feuille « Groupe test »
function testerReception() {
  doPost({ postData: { contents: JSON.stringify([{ type: 'activite', date: new Date().toISOString(), version: 'test',
    stagiaire: { prenom: 'Test', nom: 'Formateur', mail: 'test@example.com', groupe: 'test' }, lecon: 'bc6-surcompensation', titre: 'Surcompensation',
    mode: 'lecon', secondes: 300, pts: 8, total: 10, notions: { 'Exemple': { statut: 'A', pts: 8, n: 10 } }, reponses: [{ id: 'M10-001', ok: true, essai: 1, cert: 'Sûr' }] }]) } });
}
