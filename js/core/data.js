// Chargement des données pédagogiques (JSON séparés du moteur)
const cache = {};
let modules = null;
const base = new URL('../../data/', import.meta.url);

export async function getModules() {
  if (!modules) modules = await (await fetch(new URL('modules.json', base))).json();
  return modules;
}
export async function getFichier(nom) {
  if (!cache[nom]) cache[nom] = fetch(new URL('questions/' + nom + '.json', base)).then(r => r.json());
  return cache[nom];
}
// Toutes les questions de toutes les leçons ouvertes (pour la révision des notions fragiles)
export async function toutesQuestions() {
  const m = await getModules();
  const fichiers = [...new Set(Object.values(m.lecons).filter(l => l.fichier).map(l => l.fichier))];
  return (await Promise.all(fichiers.map(getFichier))).flat();
}
// Synthèses de cours d'un groupe (un fichier par territoire, chargé seulement pour ce groupe)
const syntheses = {};
export async function getSyntheses(g) {
  if (!syntheses[g]) syntheses[g] = fetch(new URL('syntheses/' + g + '.json', base)).then(r => r.ok ? r.json() : {}).catch(() => ({}));
  return syntheses[g];
}
