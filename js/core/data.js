// Chargement des données pédagogiques (JSON séparés du moteur)
const cache = {};
let modules = null;
const base = new URL('../../data/', import.meta.url);

export async function getModules() {
  if (!modules) modules = await (await fetch(new URL('modules.json', base))).json();
  return modules;
}
export async function getFichier(nom) {
  // En cas d'échec (hors ligne), on n'enregistre pas l'erreur : le prochain essai refera la requête
  if (!cache[nom]) cache[nom] = fetch(new URL('questions/' + nom + '.json', base)).then(r => r.json()).catch(e => { delete cache[nom]; throw e; });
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
// Cours d'anatomie fonctionnelle construit autour de l'atlas 3D (séances, missions, vocabulaire)
let anatomie = null;
export async function getCoursAnatomie() {
  if (!anatomie) anatomie = fetch(new URL('cours/anatomie-atlas.json', base)).then(r => r.json()).catch(e => { anatomie = null; throw e; });
  return anatomie;
}
// Fiches de préparation (circuit training…) : une fiche de séance et une fiche par exercice
const fiches = {};
export async function getFiche(id) {
  if (!fiches[id]) fiches[id] = fetch(new URL('fiches/' + id + '.json', base)).then(r => r.json()).catch(e => { delete fiches[id]; throw e; });
  return fiches[id];
}
