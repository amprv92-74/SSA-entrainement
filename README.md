# Entraînement SSA

Application d'entraînement des stagiaires SSA : questionnaires, examen blanc, scène 3D du bassin, progression par notion. Hors ligne une fois installée.

## Ajouter une séance

1. Créer `data/questions/<lecon>.json` au format des fichiers existants.
2. Déclarer la leçon dans `data/modules.json` et l'ajouter à son thème.
3. Augmenter `version` (modules.json) et `VERSION` (sw.js), ajouter le fichier à `FICHIERS` dans sw.js.
