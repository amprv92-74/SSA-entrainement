// Convertit les anciens QCM HTML (deux formats) vers le format JSON unique de l'application.
// Usage : node tools/convert.js  (depuis le dossier application-ssa)
const fs = require('fs'), path = require('path');
const ROOT = '/mnt/project-files/';
const OUT = path.join(__dirname, '..', 'data', 'questions');

// Extrait la valeur d'une constante JS (objet ou tableau) d'un fichier HTML
function grab(src, name) {
  const i = src.indexOf('const ' + name);
  if (i < 0) return null;
  let j = src.indexOf('=', i) + 1, depth = 0, start = -1, inStr = null;
  for (let k = j; k < src.length; k++) {
    const c = src[k];
    if (inStr) { if (c === '\\') { k++; continue; } if (c === inStr) inStr = null; continue; }
    if (c === '"' || c === "'" || c === '`') { inStr = c; continue; }
    if (c === '[' || c === '{') { if (depth === 0) start = k; depth++; }
    else if (c === ']' || c === '}') { depth--; if (depth === 0) return eval('(' + src.slice(start, k + 1) + ')'); }
  }
}
const slug = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Format « séance » : q / o / r / e / d, notions A-D
function fromSeance(file, lesson, prefix) {
  const s = fs.readFileSync(ROOT + file, 'utf8');
  const N = grab(s, 'NOTIONS'), Q = grab(s, 'QUESTIONS');
  return Q.map((q, i) => ({
    id: `${prefix}-${String(i + 1).padStart(3, '0')}`, lecon: lesson,
    notion: N[q.n].nom, remediation: N[q.n].remed || '',
    format: 'qcm', etiquette: q.type.replace(/^Rappel du .*$/, 'Rappel'),
    enonce: q.q, choix: q.o, reponse: [q.r],
    explication: q.e || '', definitions: q.d || []
  }));
}
// Format « examen » : quest / answers[{ans, verif}] / cat, plusieurs bonnes réponses possibles
function fromExam(src, lessonOf, prefix, catNames) {
  const Q = grab(src, 'QUESTIONS'), C = grab(src, 'CATEGORIES');
  return Q.map((q, i) => {
    const rep = q.answers.map((a, k) => a.verif ? k : -1).filter(k => k >= 0);
    const partie = C[q.cat].name.replace(/^Partie \d+\s*-\s*/, '').trim();
    return {
      id: `${prefix}-${String(i + 1).padStart(3, '0')}`, lecon: lessonOf(q.cat),
      notion: catNames ? catNames[q.cat] : partie, partie: q.cat,
      format: 'multi', etiquette: q.quest, enonce: q.quest,
      choix: q.answers.map(a => a.ans), reponse: rep,
      explication: q.expl || '', definitions: []
    };
  });
}

// Nettoyage : retire les renvois à une date de séance (l'application est commune à tous les groupes)
const clean = t => typeof t !== 'string' ? t : t
  .replace(/\s*Reprise en début de séance le \d{1,2}\/\d{1,2}\./g, '')
  .replace(/la séance du \d{1,2}\/\d{1,2}/g, 'la séance')
  .replace(/(du|le) \d{1,2}\/\d{1,2}(\/\d{2,4})?/g, (m) => m.startsWith('du') ? 'de la séance' : 'en séance');
const deep = o => Array.isArray(o) ? o.map(deep) : (o && typeof o === 'object') ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, deep(v)])) : clean(o);

const files = {};
const add = (name, arr) => { files[name] = (files[name] || []).concat(arr.map(deep)); };

add('bc6-filieres-stretching', fromSeance('2026-11-19_93_filieres-stretching/2026-11-19_93_SSA-BC6-M3_Questionnaire-evaluation.html', 'bc6-filieres-stretching', 'M3'));
add('bc6-filieres-suite', fromSeance('2026-11-26_93_filieres-surcompensation/2026-11-26_93_SSA-BC6-M4_QCM-filieres.html', 'bc6-filieres-suite', 'M4F'));
add('bc6-surcompensation', fromSeance('2026-11-23_94_surcompensation/2026-11-23_94_SSA-BC6-M10_Questionnaire-evaluation.html', 'bc6-surcompensation', 'M10'));
add('bc6-surcompensation', fromSeance('2026-11-26_93_filieres-surcompensation/2026-11-26_93_SSA-BC6-M4_Questions-surcompensation.html', 'bc6-surcompensation', 'M4S'));
add('bc6-circuit-training', fromSeance('2026-11-18_75_circuit-training/2026-11-18_75_SSA-BC6-M11_Questionnaire-evaluation.html', 'bc6-circuit-training', 'M11'));
add('bc6-revision', fromSeance('2026-11-23_94_surcompensation/2026-11-23_94_SSA_QCM-reprise.html', 'bc6-revision', 'REP'));
const rev = fs.readFileSync(ROOT + '2026-11-26_93_filieres-surcompensation/2026-11-26_93_SSA-BC6-M4_QCM-revision.html', 'utf8');
add('bc6-revision', fromExam(rev, () => 'bc6-revision', 'REV'));
const ex = fs.readFileSync(path.join(__dirname, 'source_SSA_QCM-entrainement.html'), 'utf8');
add('examen', fromExam(ex, c => 'examen-partie-' + c, 'EX'));

// Contrôle : aucune mention de territoire ni de date de séance dans les textes
const BAN = /Villejuif|Sevran|Cr[ée]teil|Jean Ferrat|Colombier|Gagarine|Groupe 9[34]|Groupe 75|\b(1[0-9]|2[0-9]|30)\/11\b/i;
let flagged = 0, total = 0;
for (const [name, arr] of Object.entries(files)) {
  for (const q of arr) { total++; const t = JSON.stringify(q); if (BAN.test(t)) { flagged++; console.log('À REVOIR', q.id, (t.match(BAN) || [])[0], '|', q.enonce.slice(0, 80)); } }
  fs.writeFileSync(path.join(OUT, name + '.json'), JSON.stringify(arr, null, 1));
  console.log(name, arr.length);
}
console.log('total', total, 'à revoir', flagged);
