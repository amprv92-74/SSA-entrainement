// Outil BC6-M13 « Compose ton petit-déj · Calcule ta dépense » (6.3 Hygiène de vie et préparation physique).
// Six onglets (v1.7.7 : onglet METs ajouté ; v1.6, circuit du 7/12 : 6 ateliers, 4 tours de 45 s à 1 min 30) : mon petit-déj, ma dépense tour par tour, je compare, et un guide progressif (calorie → étiquette → saisie → jauge → MET → comparaison), la composition du petit-déjeuner
// (kcal, glucides, protéines, jauge du réservoir sur 5) et le calcul de la dépense sur les ateliers du circuit (illustrations animées).
// Données : tableau des portions types (ordres de grandeur Ciqual) et ateliers du circuit. Base de calcul 70 kg pour tous.
import { esc } from './qcm.js';
import { pixelAtelier } from '../ui/pixel.js';

const D = {"portions": [{"cat": "Pains et céréales", "items": [{"nom": "Baguette", "portion": "1 tartine (1/6 de baguette, 40 g)", "kcal": 110, "g": 23, "p": 3.5}, {"nom": "Pain complet", "portion": "1 tranche (40 g)", "kcal": 95, "g": 17, "p": 3.5}, {"nom": "Pain de mie", "portion": "1 tranche (25 g)", "kcal": 70, "g": 12, "p": 2}, {"nom": "Biscotte", "portion": "1 biscotte (8 g)", "kcal": 30, "g": 6, "p": 1}, {"nom": "Céréales type pétales de maïs", "portion": "1 bol (40 g)", "kcal": 150, "g": 33, "p": 3}, {"nom": "Céréales chocolatées ou fourrées", "portion": "1 bol (40 g)", "kcal": 170, "g": 30, "p": 3}, {"nom": "Muesli", "portion": "1 bol (50 g)", "kcal": 180, "g": 33, "p": 5}, {"nom": "Flocons d'avoine", "portion": "4 c. à soupe (40 g)", "kcal": 150, "g": 24, "p": 5}, {"nom": "Barre de céréales", "portion": "1 barre (25 g)", "kcal": 100, "g": 17, "p": 1.5}]}, {"cat": "Viennoiseries", "items": [{"nom": "Croissant", "portion": "1 (55 g)", "kcal": 230, "g": 25, "p": 4.5}, {"nom": "Pain au chocolat", "portion": "1 (65 g)", "kcal": 280, "g": 30, "p": 5}, {"nom": "Brioche", "portion": "2 tranches (40 g)", "kcal": 150, "g": 20, "p": 3}]}, {"cat": "À tartiner et à sucrer", "items": [{"nom": "Beurre", "portion": "1 noisette (10 g)", "kcal": 75, "g": 0, "p": 0}, {"nom": "Confiture", "portion": "1 c. à soupe (20 g)", "kcal": 50, "g": 12, "p": 0}, {"nom": "Pâte à tartiner chocolat-noisette", "portion": "1 c. à soupe (20 g)", "kcal": 110, "g": 11, "p": 1}, {"nom": "Miel", "portion": "1 c. à café (10 g)", "kcal": 30, "g": 8, "p": 0}, {"nom": "Sucre", "portion": "1 morceau ou 1 c. à café (5 g)", "kcal": 20, "g": 5, "p": 0}, {"nom": "Chocolat en poudre", "portion": "2 c. à soupe (15 g)", "kcal": 60, "g": 12, "p": 1}]}, {"cat": "Produits laitiers, œufs, jambon", "items": [{"nom": "Lait demi-écrémé", "portion": "1 bol (250 ml)", "kcal": 115, "g": 12, "p": 8}, {"nom": "Yaourt nature", "portion": "1 pot (125 g)", "kcal": 70, "g": 6, "p": 5}, {"nom": "Fromage blanc", "portion": "1 portion (100 g)", "kcal": 75, "g": 4, "p": 7}, {"nom": "Fromage", "portion": "1 portion (30 g)", "kcal": 110, "g": 0, "p": 7}, {"nom": "Œuf", "portion": "1 œuf (50 g)", "kcal": 75, "g": 0, "p": 6.5}, {"nom": "Jambon blanc", "portion": "1 tranche (40 g)", "kcal": 45, "g": 0, "p": 8}]}, {"cat": "Fruits et boissons", "items": [{"nom": "Banane", "portion": "1 moyenne", "kcal": 110, "g": 25, "p": 1}, {"nom": "Pomme", "portion": "1 moyenne", "kcal": 80, "g": 18, "p": 0}, {"nom": "Orange", "portion": "1 moyenne", "kcal": 60, "g": 12, "p": 1}, {"nom": "Jus d'orange", "portion": "1 verre (200 ml)", "kcal": 90, "g": 18, "p": 1}, {"nom": "Soda sucré", "portion": "1 canette (33 cl)", "kcal": 140, "g": 35, "p": 0}, {"nom": "Boisson énergisante", "portion": "1 canette (25 cl)", "kcal": 115, "g": 28, "p": 0}, {"nom": "Café, thé, eau (sans sucre)", "portion": "1 tasse ou 1 verre", "kcal": 0, "g": 0, "p": 0}]}], "ateliers": [{"nom": "Kettlebell swing", "zone": "Fessiers, ischio-jambiers, dos", "met": 8}, {"nom": "Pont fessier", "zone": "Fessiers, ischio-jambiers", "met": 4}, {"nom": "Gainage", "zone": "Ventre, obliques, dos", "met": 4}, {"nom": "Pompes entre deux steps", "zone": "Pectoraux, triceps, épaules", "met": 6}, {"nom": "Tirage élastique horizontal", "zone": "Entre les omoplates, grand dorsal", "met": 4}, {"nom": "Échelle de rythme", "zone": "Mollets, jambes, coordination", "met": 8}]};
const POIDS = 70;
const JOURNEE = [['pdj', 'Petit-déjeuner'], ['mimat', 'Mi-matinée'], ['dej', 'Déjeuner'], ['miap', 'Mi-après-midi'], ['fin', 'Fin de poste']];
const REPERES = [['Énergie par gramme', 'Glucides 4 kcal · protéines 4 kcal · lipides 9 kcal', 'Valeurs de référence'],
  ["Répartition de l'énergie (adulte)", 'Glucides 40 à 55 % · lipides 35 à 40 % · protéines 10 à 20 %', 'ANSES 2016'],
  ["Glucides avant l'effort", '1 à 4 g par kg, 1 à 4 h avant', 'ACSM 2016'], ["Eau avant l'effort", '5 à 7 ml par kg, environ 4 h avant', 'ACSM 2016'],
  ['Dernier vrai repas', 'Environ 3 h avant (1 à 4 h)', 'ACSM 2016'], ['Protéines chez le sportif', '1,2 à 2 g par kg et par jour (0,83 g si sédentaire)', 'ACSM 2016, ANSES'],
  ["Effort de moins de 45 min", "L'eau suffit", 'ACSM 2016'], ['Sueur', '0,3 à 2,4 L par heure selon la chaleur et l\'effort', 'NATA 2017'],
  ["Perte d'eau", 'Au-delà de 2 % du poids du corps : endurance et concentration baissent', 'ACSM 2016, NATA 2017'],
  ['Besoin en eau par jour', 'Environ 2,5 L (hommes) et 2 L (femmes), aliments compris', 'EFSA 2010'], ['Circuit training intense', 'Environ 8 MET', 'Compendium 2011']];
// Circuit du 7/12 : 4 tours, durée d'effort qui augmente à chaque tour, 30 s pour changer, 2 min de récupération entre deux tours
const TOURS = [['T1', 45], ['T2', 60], ['T3', 75], ['T4', 90]];
const FMT_T = s => s < 60 ? `${s} s` : s % 60 ? `${Math.floor(s / 60)} min ${s % 60}` : `${s / 60} min`;
// Forfaits autour des ateliers (livret, page 3) : échauffement 8 min à 4 MET, retour au calme 5 min à 2,5 MET,
// changements 6 × 30 s à 3 MET par tour, récupération 2 min à 3,5 MET entre deux tours
const F_ECHAUF = 4 * POIDS * 8 / 60, F_CALME = 2.5 * POIDS * 5 / 60, F_CHANG = 6 * 3 * POIDS * 0.5 / 60, F_RECUP = 3.5 * POIDS * 2 / 60;
const CLE = 'ssa-carburant-v1'; // sauvegarde sur le téléphone uniquement
// Règles de la jauge du réservoir (5 points + malus)
const FECULENTS = ['Baguette', 'Pain complet', 'Pain de mie', 'Biscotte', 'Céréales type pétales de maïs', 'Céréales chocolatées ou fourrées', 'Muesli', "Flocons d'avoine"];
const PROTEINES = ['Lait demi-écrémé', 'Yaourt nature', 'Fromage blanc', 'Fromage', 'Œuf', 'Jambon blanc'];
const FRUITS = ['Banane', 'Pomme', 'Orange'];
const BOISSONS_SUCREES = ['Soda sucré', 'Boisson énergisante'];
const TRES_SUCRES = ['Croissant', 'Pain au chocolat', 'Brioche', 'Pâte à tartiner chocolat-noisette', 'Céréales chocolatées ou fourrées', 'Barre de céréales'];
const MOMENTS = [['jeun', "À jeun, ou moins de 30 min avant l'effort", 0], ['court', '30 min à 1 h avant', 0], ['bon', '1 à 4 h avant', 1], ['long', 'Plus de 4 h avant', 0]];
// ---------- Les METs (ajout du 7/12, après les échanges du groupe 75) ----------
// Valeurs : 2024 Adult Compendium of Physical Activities (Herrmann et al., J Sport Health Sci 2024;13(1):6-12), pacompendium.com.
// Vitesses converties des yards/min en m/min, arrondies.
const METS = [
  { g: 'Natation : les nages', l: [['Nage de loisir, sans compter les longueurs', 6.0], ['Crawl lent, effort modéré (27 à 41 m/min)', 5.8], ['Crawl à vitesse moyenne (environ 45 m/min)', 8.0], ['Crawl rapide (environ 70 m/min)', 10.5], ['Crawl, nageur élite en compétition (plus de 80 m/min)', 14.5],
    ['Dos crawlé, loisir', 4.8], ['Dos crawlé, entraînement ou compétition', 9.5], ['Brasse, loisir', 5.3], ['Brasse, entraînement ou compétition', 10.3], ['Papillon', 13.8], ['Nage sur le côté (indienne)', 7.0]] },
  { g: 'Natation : eau libre, sur place, sauvetage', l: [['Nage en lac, mer ou rivière', 6.0], ['Eau libre, 5 km', 10.5], ['Nage sur place (rétropédalage), effort modéré', 3.5], ['Nage sur place, rapide et vigoureuse', 9.8], ['Randonnée palmée', 5.0], ['Plongeon (tremplin, plateforme)', 3.0]] },
  { g: 'Activités aquatiques', l: [['Aquagym, général', 5.5], ['Aquagym, renforcement', 3.8], ['Aquagym, haute intensité', 7.5], ['Aquajogging, effort vigoureux', 9.8], ["Marche dans l'eau, lente", 2.5], ["Marche dans l'eau, modérée", 4.8], ["Marche dans l'eau, rapide", 6.8], ['Water-polo', 10.0], ['Natation artistique (synchronisée)', 8.0]] },
  { g: 'Salle : musculation', l: [['Musculation, plusieurs exercices, 8 à 15 répétitions', 3.5], ['Squat, soulevé de terre', 5.0], ['Circuit de musculation en supersets', 5.8], ['Musculation intense (force athlétique, bodybuilding)', 6.0], ['Poids du corps (squat, fente, pompe, crunch), général', 3.0], ['Poids du corps, haute intensité', 6.5], ['Gainage, crunchs (léger)', 2.8], ['Renforcement modéré (pompes, tractions, fentes)', 3.8], ['Renforcement vigoureux (burpees, jumping jacks)', 7.5], ['Kettlebell swing', 9.8]] },
  { g: 'Salle : cardio et cours', l: [['Circuit training, léger', 3.5], ['Circuit training, modéré', 5.0], ['Circuit training au poids du corps', 6.0], ['Circuit training avec kettlebells, peu de repos', 7.5], ['Rameur, moins de 100 W', 5.0], ['Rameur, 100 à 149 W', 7.5], ['Rameur, 150 à 199 W', 11.0], ['Vélo elliptique, modéré', 5.0], ['Vélo elliptique, vigoureux', 9.0],
    ['Step, marche de 15 à 20 cm', 7.3], ['Cours de renforcement en salle', 7.8], ['Corde à sauter', 11.0], ['HIIT, effort modéré', 7.0], ['HIIT vigoureux (burpees, Tabata)', 11.0], ['Étirements doux', 2.3], ['Yoga hatha', 2.3], ['Pilates', 2.8]] }];
const virg = n => String(n).replace('.', ',');
const niveauMet = m => m < 3 ? ['Léger', 'oc-ok'] : m < 6 ? ['Modéré', 'oc-warn'] : ['Vigoureux', 'oc-ko'];

const ZONES = [[5, 'Plein complet', 'Tu pars avec tout ce qu’il faut.', 'ok'], [3, 'Plein partiel', 'Ajoute ce qui manque : souvent un laitage, un fruit ou de l’eau.', 'warn'], [0, 'Réserve', 'Tu risques de manquer d’énergie avant la fin de la matinée.', 'ko']];

// ---------- Guide progressif : chaque étape = un titre, un contenu, et parfois une mini-question ----------
const T = (head, rows) => `<table class="oc-t"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const GUIDE_COMPLET = [
  { t: "Qu'est-ce qu'une calorie ?", h: `<p>La <b>kilocalorie (kcal)</b> mesure l'énergie : celle que t'apportent les aliments, et celle que ton corps dépense.</p>
      <p><b>1 kcal</b> = l'énergie qui chauffe 1 litre d'eau de 1 °C. Sur les étiquettes, tu trouves aussi des <b>kilojoules (kJ)</b> : 1 kcal = 4,18 kJ.</p>
      <p>Ton corps dépense de l'énergie pour vivre (cœur, cerveau, chaleur), pour digérer et pour bouger. Un adulte actif dépense en général <b>2 000 à 2 800 kcal par jour</b>, selon le sexe, le gabarit, l'âge et l'activité.</p>
      <p class="oc-cle">On cherche un ordre de grandeur, pas un chiffre au gramme près.</p>`,
    q: ['Une étiquette affiche 418 kJ. Cela fait environ :', ['10 kcal', '100 kcal', '418 kcal', '1 750 kcal'], 1, '418 ÷ 4,18 = 100 kcal.'] },
  { t: 'Trois carburants, trois rôles', h: T(['Carburant', 'Énergie', 'Rôle à l’effort'], [
      ['<b>Glucides</b> (sucres)', '4 kcal par gramme', 'Carburant de l’effort intense et du cerveau. Stockés en petite quantité dans les muscles et le foie (glycogène).'],
      ['<b>Lipides</b> (graisses)', '9 kcal par gramme', 'Carburant des efforts longs et modérés.'],
      ['<b>Protéines</b>', '4 kcal par gramme', 'Construire et réparer le muscle.']]) +
      `<p>Repère pour un adulte (ANSES 2016) : glucides 40 à 55 % de l'énergie, lipides 35 à 40 %, protéines 10 à 20 %.</p><p>L'<b>eau</b> n'apporte aucune calorie, mais sans elle aucun carburant ne circule.</p>`,
    q: ['Pendant 40 s d’effort très intense, le muscle brûle surtout :', ['Des lipides', 'Des protéines', 'Des glucides', 'De l’eau'], 2, 'Effort intense de 30 s à 2 min : glucose et glycogène, presque uniquement.'] },
  { t: 'Lire une étiquette', h: `<p>Sur l'emballage, le tableau nutritionnel donne les valeurs <b>pour 100 g</b> (ou 100 ml). Repère trois lignes : <b>énergie (kcal)</b>, <b>glucides</b>, <b>protéines</b>.</p>
      <p>Pour ta portion, fais une règle de trois : <b>valeur pour 100 g × poids de ta portion ÷ 100</b>.</p>
      <div class="oc-ex"><b>Exemple</b> · Céréales à 380 kcal pour 100 g, bol de 40 g : 380 × 40 ÷ 100 = 152, soit environ <b>150 kcal</b>.</div>
      <p>Attention aux valeurs « par portion » : vérifie que leur portion est la même que la tienne.</p>`,
    q: ['Biscuits à 400 kcal pour 100 g. Tu en manges 30 g. Combien de kcal ?', ['30 kcal', '120 kcal', '400 kcal', '430 kcal'], 1, '400 × 30 ÷ 100 = 120 kcal.'] },
  { t: 'Saisir ton petit-déjeuner', h: `<p>Trois étapes, dans l'onglet <b>« Compose ton petit-déj »</b> :</p>
      <ol><li><b>Je liste</b> tout ce que j'ai mangé et bu, même le sucre dans le café.</li><li><b>Je choisis la portion</b> la plus proche dans la liste et j'appuie sur <b>+</b> autant de fois que j'en ai pris.</li><li><b>Je lis le total</b> en haut : kcal, glucides, protéines.</li></ol>
      <p>Estimer une portion « à l'œil » donne 20 à 30 % d'erreur : le total est arrondi à 10 kcal près, c'est un ordre de grandeur.</p>` +
      T(['Exemple', 'Calcul', 'kcal'], [['Café + 2 sucres', '2 × 20', '40'], ['2 tartines de baguette', '2 × 110', '220'], ['Beurre, 2 noisettes', '2 × 75', '150'], ['Confiture, 2 c. à soupe', '2 × 50', '100'], ['Jus d’orange, 1 verre', '1 × 90', '90'], ['<b>Total</b>', '', '<b>≈ 600</b>']]),
    q: ['Café avec 1 sucre (20 kcal), un croissant (230 kcal), un jus d’orange (90 kcal). Total ?', ['240 kcal', '340 kcal', '440 kcal', '540 kcal'], 1, '20 + 230 + 90 = 340 kcal.'] },
  { t: 'Juger la qualité : la jauge du réservoir', h: `<p>Le total ne dit pas tout. La jauge note ton petit-déjeuner sur <b>5 points</b> :</p>` +
      T(['1 point si…', 'Ne compte pas'], [['Un <b>féculent</b> : pain, biscottes, céréales, flocons', 'les viennoiseries'], ['Une <b>protéine</b> : lait, yaourt, fromage blanc, œuf, jambon', ''], ['Un <b>fruit entier</b>', 'le jus'], ['De l’<b>eau</b> bue avant de partir', 'le café ou le thé seul'], ['Le <b>bon moment</b> : 1 à 4 h avant l’effort', 'à jeun, ou moins de 30 min avant']]) +
      `<p><b>Malus −1</b> : soda, boisson énergisante, ou plus de 2 produits très sucrés ou gras.</p><p><span class="oc-ok">5 = plein complet</span> · <span class="oc-warn">3-4 = plein partiel</span> · <span class="oc-ko">0-2 = réserve</span></p>
      <div class="oc-ex">L'exemple à 600 kcal n'a que <b>2/5</b> : féculent et bon moment, mais ni protéine, ni fruit entier, ni eau.</div>`,
    q: ['Céréales chocolatées, lait, canette de soda, 2 h avant. La jauge ?', ['0/5', '2/5', '4/5', '5/5'], 1, 'Féculent +1, protéine +1, bon moment +1, malus soda −1 : 2/5.'] },
  { t: 'Le carburant et le bon moment', h: T(['Filière', 'Effort intense', 'Carburant'], [['Anaérobie alactique', 'moins de 10 s', 'réserves immédiates du muscle'], ['Anaérobie lactique', '30 s à 2 min', 'glucose et glycogène'], ['Aérobie', 'plus de 2 à 3 min', 'glucides et lipides, avec l’oxygène']]) +
      `<p>Le circuit de ce matin : des efforts de <b>45 s à 1 min 30</b>, avec seulement <b>30 s</b> pour changer d'atelier. L'aérobie et le lactique travaillent ensemble, et la part <b>lactique</b> augmente quand l'effort s'allonge : ton muscle puise surtout dans tes glucides.</p>
      <p><b>À jeun</b> : on fatigue plus vite et le risque de malaise augmente (hypoglycémie). <b>Gros repas juste avant</b> : lourdeur, nausées. <b>Repère</b> : dernier vrai repas environ 3 h avant, et un grand verre d'eau.</p>`,
    q: ['Le dernier vrai repas avant un effort se prend plutôt :', ['10 min avant', 'Environ 3 h avant', 'La veille seulement', 'Pendant l’effort'], 1, 'Environ 3 h avant (1 à 4 h) : le temps de digérer, réservoir rempli.'] },
  { t: 'Passer à la dépense : le MET', h: `<p>Le <b>MET</b> (équivalent métabolique) dit combien de fois une activité dépense plus que le repos assis (1 MET).</p>
      <div class="oc-ex"><b>kcal = MET × poids (kg) × durée (h)</b><br>On prend <b>70 kg pour tout le monde</b> : on ne pèse personne, on comprend un ordre de grandeur.</div>
      <p>Exemple : kettlebell swing (8 MET), 1 min = 1 ÷ 60 h. 8 × 70 ÷ 60 ≈ <b>9 kcal</b>. Astuce pour 1 min à 70 kg : <b>kcal ≈ MET × 1,17</b>.</p>` +
      T(['Activité', 'MET', '10 min à 70 kg'], [['Assis au repos', '1', '≈ 12 kcal'], ['Marche normale', '3,5', '≈ 41 kcal'], ['Circuit training intense', '8', '≈ 93 kcal'], ['Nage crawl rapide', '10,5', '≈ 123 kcal']]) +
      `<p>Dans l'onglet <b>« Ma dépense »</b>, coche chaque atelier fait, tour par tour : l'appli calcule pour toi.</p>`,
    q: ['Un atelier à 4 MET pendant 1 min (kcal ≈ MET × 1,17) :', ['≈ 1 kcal', '≈ 5 kcal', '≈ 12 kcal', '≈ 30 kcal'], 1, '4 × 1,17 ≈ 4,7, soit environ 5 kcal.'] },
  { t: 'Comparer et conclure', h: `<p>Les 4 tours du circuit, avec l'échauffement, les changements, les récupérations et le retour au calme : environ <b>300 kcal</b> (environ 220 sans le 4e tour). Le petit-déjeuner de l'exemple : environ <b>600 kcal</b>.</p>
      <p class="oc-cle">Le circuit brûle moins qu'on ne le croit. Le petit-déjeuner n'est pas une dette à « brûler » : c'est le carburant de toute la matinée. Ce qui compte, c'est sa qualité et le moment où on le prend.</p>
      <p><b>Au poste</b>, 8 h au soleil : petit-déjeuner complet, une collation le matin et l'après-midi, boire régulièrement sans attendre la soif, urines jaune pâle, et se protéger de la chaleur (boire ne suffit pas).</p>` }
];

// Guide simplifié : 5 étapes (la saisie se fait dans « Calcule avec moi »)
const GUIDE = [{ t: 'La calorie et les trois carburants', h: GUIDE_COMPLET[0].h + GUIDE_COMPLET[1].h, q: GUIDE_COMPLET[1].q }, GUIDE_COMPLET[2], GUIDE_COMPLET[4], GUIDE_COMPLET[6], GUIDE_COMPLET[7]];
// Calcul guidé : une étape par famille d'aliments, puis l'eau et l'heure, puis le résultat
const ETAPES_CALC = ['Pains et céréales', 'Viennoiseries', 'À tartiner et à sucrer', 'Produits laitiers, œufs, jambon', 'Fruits et boissons'];
const QUESTIONS_CALC = { 'Pains et céréales': 'Du pain, des biscottes, des céréales ?', 'Viennoiseries': 'Une viennoiserie ?', 'À tartiner et à sucrer': 'Du beurre, de la confiture, du sucre ?', 'Produits laitiers, œufs, jambon': 'Du lait, un yaourt, un œuf, du jambon ?', 'Fruits et boissons': 'Un fruit, un jus, une boisson ?' };

const CSS = `.oc-bloc{font-size:.8rem;color:var(--muted)}.oc-cat{margin:14px 0 6px;font-size:.8rem;color:var(--gold);text-transform:uppercase;letter-spacing:.06em}
.oc-row{display:flex;align-items:center;gap:10px;background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:8px 10px;margin-bottom:6px}
.oc-row .grow{flex:1;min-width:0}.oc-row b{display:block;font-weight:600}.oc-row small{color:var(--muted)}
.oc-n{display:flex;align-items:center;gap:6px}.oc-n button{width:36px;height:36px;border-radius:50%;border:1px solid var(--line);background:var(--surface-2);font-size:1.2rem;cursor:pointer}
.oc-n span{min-width:1.4em;text-align:center;font-weight:700}
.oc-tot{position:sticky;top:0;z-index:2;background:var(--surface-2);border:1px solid var(--line);border-radius:12px;padding:12px 14px;display:flex;gap:16px;flex-wrap:wrap;justify-content:space-between}
.oc-tot div{display:flex;flex-direction:column}.oc-tot b{font-size:1.4rem}.oc-tot small{color:var(--muted)}
.oc-j{border-radius:12px;padding:14px;border:1px solid var(--line);background:var(--surface)}
.oc-j ul{list-style:none;padding:0;margin:8px 0}.oc-j li{padding:3px 0}.oc-score{font-size:2rem;font-weight:700}
.oc-ok{color:var(--ok)}.oc-warn{color:var(--warn)}.oc-ko{color:var(--ko)}
.oc-q label{display:flex;gap:8px;align-items:center;margin:6px 0}.oc-q select{font:inherit;padding:8px;border-radius:8px;background:var(--surface-2);color:var(--fg);border:1px solid var(--line);max-width:100%}
.oc-t{width:100%;border-collapse:collapse;font-size:.92rem;margin:8px 0}.oc-t th{text-align:left;color:var(--gold);font-weight:600;border-bottom:1px solid var(--line);padding:6px 4px}.oc-t td{border-bottom:1px solid var(--line);padding:6px 4px;vertical-align:top}
.oc-ex{background:var(--surface-2);border-left:4px solid var(--gold);border-radius:8px;padding:10px 12px;margin:10px 0}.oc-cle{color:var(--gold);font-weight:600}
.oc-etape{font-family:var(--pixel);font-size:.72rem;color:var(--gold);letter-spacing:.08em}.oc-dots{display:flex;gap:6px}.oc-dots i{width:22px;height:6px;border-radius:3px;background:var(--line)}.oc-dots i.on{background:var(--gold)}
.oc-mq{margin-top:12px}.oc-mq button.opt-oc{display:block;width:100%;text-align:left;margin:6px 0;padding:10px 12px;border-radius:10px;border:1px solid var(--line);background:var(--surface-2);cursor:pointer}
.oc-mq button.bon{border-color:var(--ok);background:var(--ok-bg)}.oc-mq button.faux{border-color:var(--ko);background:var(--ko-bg)}
.oc-nav{display:flex;gap:10px;justify-content:space-between;flex-wrap:wrap}
.oc-l{margin:6px 0;padding-left:18px}.oc-l li{padding:2px 0}
.oc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px}
.oc-at{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:6px}
.oc-scroll{overflow-x:auto;margin:8px 0}.oc-circ td,.oc-circ th{padding:5px 3px}.oc-circ .c{text-align:center}.oc-circ tfoot td{border-bottom:none}
.oc-atl{display:flex;align-items:center;gap:6px;min-width:0}.oc-atl .px{width:40px;flex:none;height:auto;background:linear-gradient(#16224A,#0E1730);border-radius:8px;padding:2px}.oc-atl b{display:block;font-weight:600;line-height:1.2}.oc-atl small{color:var(--muted)}
.oc-case{width:44px;height:44px;border-radius:10px;border:1px solid var(--line);background:var(--surface-2);cursor:pointer;display:inline-flex;flex-direction:column;align-items:center;justify-content:center;font-size:1.1rem;font-weight:700;color:var(--fg)}
.oc-case small{font-size:.62rem;font-weight:400;color:var(--muted)}.oc-case.on{background:var(--ok-bg);border-color:var(--ok);color:var(--ok)}
.oc-mini{margin-top:4px;font-size:.66rem;padding:3px 6px;border-radius:6px;border:1px solid var(--line);background:var(--surface);color:var(--muted);cursor:pointer}
.oc-circ{min-width:0}.oc-circ td:first-child{max-width:130px}@media (max-width:420px){.oc-atl small{display:none}.oc-atl .px{width:32px}.oc-case{width:40px;height:40px}.oc-circ td,.oc-circ th{padding:4px 2px}.oc-atl b{font-size:.85rem}}
.oc-pills{flex-wrap:wrap;overflow:visible}
.oc-champ{display:flex;flex-direction:column;gap:3px;margin:10px 0 0}.oc-champ small{color:var(--muted)}.oc-champ textarea,.oc-champ select,.oc-champ input{font:inherit;min-height:44px;padding:8px;border-radius:8px;border:1px solid var(--line);background:var(--surface-2);color:var(--fg);resize:vertical;width:100%;box-sizing:border-box}
.oc-jour{border-top:1px solid var(--line);padding:8px 0}.oc-jour summary,details.oc-j summary{cursor:pointer;font-weight:600}.oc-j+.oc-j,.oc-j+details{margin-top:10px}
.oc-cmp{display:flex;justify-content:space-between;margin-top:8px}.oc-bar{height:14px;border-radius:7px;background:var(--surface-2);overflow:hidden;margin:4px 0 6px}.oc-bar i{display:block;height:100%;border-radius:7px}
.oc-at .px{width:100%;padding:4px;height:auto;background:linear-gradient(#16224A,#0E1730);border-radius:10px}.oc-at b{font-weight:600;line-height:1.25}.oc-at small{color:var(--muted)}
`;

export function renderOutilCarburant(main, quitter) {
  const DEFAUT = () => ({ onglet: 'calc', w: 0, etape: 0, rep: {}, q: {}, eau: false, moment: 'bon', faits: {}, forfaits: true, carnet: {} });
  let etat = DEFAUT();
  try { const sv = JSON.parse(localStorage.getItem(CLE) || 'null'); if (sv) etat = Object.assign(DEFAUT(), sv); } catch (e) { /* stockage indisponible */ }
  const sauver = () => { try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch (e) {} };
  if (!document.getElementById('oc-css')) { const s = document.createElement('style'); s.id = 'oc-css'; s.textContent = CSS; document.head.appendChild(s); }
  const tous = D.portions.flatMap(c => c.items);
  const qte = n => etat.q[n] || 0;
  const totalDej = () => tous.reduce((a, i) => { const k = qte(i.nom); return { kcal: a.kcal + k * i.kcal, g: a.g + k * i.g, p: a.p + k * i.p }; }, { kcal: 0, g: 0, p: 0 });
  const a = l => l.some(n => qte(n) > 0);
  function jauge() {
    const pts = [
      ['Un féculent (pain, céréales, flocons)', a(FECULENTS)],
      ['Une protéine (lait, yaourt, œuf, jambon…)', a(PROTEINES)],
      ['Un fruit entier (le jus ne compte pas)', a(FRUITS)],
      ["De l'eau bue avant de partir", etat.eau],
      ["Le bon moment (1 à 4 h avant l'effort)", MOMENTS.find(m => m[0] === etat.moment)[2] === 1]];
    const sucres = TRES_SUCRES.reduce((s, n) => s + qte(n), 0);
    const malus = a(BOISSONS_SUCREES) || sucres > 2;
    const score = Math.max(0, pts.filter(x => x[1]).length - (malus ? 1 : 0));
    return { pts, malus, score, zone: ZONES.find(z => score >= z[0]) };
  }
  const fait = (nom, t) => !!(etat.faits[nom] || {})[t];
  const kcalPassage = (met, sec) => met * POIDS * sec / 3600;
  function depense() {
    let at = 0, tours = 0;
    TOURS.forEach(([t, sec], i) => {
      const n = D.ateliers.filter(x => fait(x.nom, t)).length;
      at += D.ateliers.reduce((s, x) => s + (fait(x.nom, t) ? kcalPassage(x.met, sec) : 0), 0);
      if (n) tours = i + 1;
    });
    const f = tours ? [['Échauffement (8 min)', F_ECHAUF], [`Changements d'atelier (${tours} tour${tours > 1 ? 's' : ''})`, F_CHANG * tours],
      [`Récupérations en marchant (${Math.max(0, tours - 1)})`, F_RECUP * Math.max(0, tours - 1)], ['Retour au calme (5 min)', F_CALME]] : [];
    const forf = etat.forfaits ? f.reduce((s, x) => s + x[1], 0) : 0;
    return { at, tours, f, forf, total: at + forf };
  }
  function vueGuide() {
    const n = etat.etape, g = GUIDE[n], r = etat.rep[n];
    const mq = g.q ? `<div class="oc-mq oc-j"><b>À toi</b><p>${esc(g.q[0])}</p>${g.q[1].map((o, i) => `<button type="button" class="opt-oc ${r !== undefined ? (i === g.q[2] ? 'bon' : i === r ? 'faux' : '') : ''}" data-r="${i}" ${r !== undefined ? 'disabled' : ''}>${esc(o)}</button>`).join('')}
      ${r !== undefined ? `<p class="${r === g.q[2] ? 'oc-ok' : 'oc-ko'}" role="status">${r === g.q[2] ? 'Juste' : 'Pas tout à fait'} : ${esc(g.q[3])}</p>` : ''}</div>` : '';
    return `<div class="oc-etape">Étape ${n + 1} / ${GUIDE.length}</div><div class="oc-dots" aria-hidden="true">${GUIDE.map((_, i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</div>
      <h2>${esc(g.t)}</h2><div>${g.h}</div>${mq}
      <div class="oc-nav">${n > 0 ? '<button type="button" class="btn sec" data-a="prec">‹ Précédent</button>' : '<span></span>'}
      ${n < GUIDE.length - 1 ? '<button type="button" class="btn gold" data-a="suiv">Suivant ›</button>' : '<button type="button" class="btn gold" data-tab="calc">Calcule avec moi ›</button>'}</div>`;
  }
  function lignes(items) {
    return items.filter(i => qte(i.nom)).map(i => `<li>${esc(i.nom)} : ${qte(i.nom)} × ${i.kcal} = <b>${qte(i.nom) * i.kcal} kcal</b></li>`).join('');
  }
  function suggestions(j) {
    const s = [];
    if (!j.pts[0][1]) s.push('Ajoute un féculent : 1 tartine de pain (110 kcal) ou un bol de flocons d’avoine.');
    if (!j.pts[1][1]) s.push('Ajoute une protéine : un yaourt (70 kcal), un verre de lait ou un œuf.');
    if (!j.pts[2][1]) s.push('Ajoute un fruit entier : une banane ou une pomme. Le jus ne remplace pas le fruit.');
    if (!j.pts[3][1]) s.push('Bois un grand verre d’eau avant de partir.');
    if (!j.pts[4][1]) s.push('Prends ton petit-déjeuner 1 à 4 h avant l’effort.');
    if (j.malus) s.push('Remplace le soda ou la boisson énergisante par de l’eau, et limite les produits très sucrés.');
    return s;
  }
  function vueCalc() {
    const n = etat.w, t = totalDej(), total = `<div class="oc-tot" aria-live="polite"><div><b>${t.kcal}</b><small>kcal jusqu'ici</small></div><div><b>${Math.round(t.g)}</b><small>g de glucides</small></div><div><b>${Math.round(t.p)}</b><small>g de protéines</small></div></div>`;
    const nav = (prec, suiv) => `<div class="oc-nav">${prec ? '<button type="button" class="btn sec" data-a="wprec">‹ Retour</button>' : '<span></span>'}${suiv}</div>`;
    const nb = ETAPES_CALC.length + 2;
    const tete = n > 0 ? `<div class="oc-etape">Étape ${n} / ${nb}</div><div class="oc-dots" aria-hidden="true">${Array.from({ length: nb }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>` : '';
    if (n === 0) return `<h2>On calcule ensemble ton petit-déjeuner</h2>
      <div class="oc-j"><p>Je te pose des questions, famille par famille. Pour chaque aliment, tu appuies sur <b>+</b> autant de fois que tu en as pris. Je fais le calcul avec toi : <b>nombre de portions × kcal d'une portion</b>.</p>
      <p>À la fin, tu as ton total, ta jauge sur 5 et ce que tu pourrais ajouter. Environ 3 minutes.</p><p class="note">Tu préfères ne pas parler du tien ? Prends un petit-déjeuner que tu connais bien.</p></div>
      ${nav(false, '<button type="button" class="btn gold" data-a="wsuiv">C’est parti ›</button>')}`;
    if (n <= ETAPES_CALC.length) {
      const cat = D.portions.find(c => c.cat === ETAPES_CALC[n - 1]), l = lignes(cat.items);
      return `${tete}<h2>${esc(QUESTIONS_CALC[cat.cat])}</h2>${total}
        ${cat.items.map(i => `<div class="oc-row"><div class="grow"><b>${esc(i.nom)}</b><small>${esc(i.portion)} · ${i.kcal} kcal</small></div>
          <div class="oc-n"><button type="button" data-m="${esc(i.nom)}" aria-label="Retirer ${esc(i.nom)}">−</button><span>${qte(i.nom)}</span><button type="button" data-p="${esc(i.nom)}" aria-label="Ajouter ${esc(i.nom)}">+</button></div></div>`).join('')}
        <div class="oc-ex">${l ? `<b>Ton calcul</b><ul class="oc-l">${l}</ul>` : 'Rien dans cette famille ? Passe à la suite.'}</div>
        ${nav(true, '<button type="button" class="btn gold" data-a="wsuiv">Suivant ›</button>')}`;
    }
    if (n === ETAPES_CALC.length + 1) return `${tete}<h2>L'eau et l'heure</h2>
      <div class="oc-q oc-j"><label><input type="checkbox" id="oc-eau" ${etat.eau ? 'checked' : ''}> J'ai bu un grand verre d'eau avant de partir</label>
        <p class="note">Le café ou le thé seul ne compte pas comme de l'eau.</p>
        <label for="oc-mom">J'ai mangé :</label><select id="oc-mom">${MOMENTS.map(m => `<option value="${m[0]}" ${m[0] === etat.moment ? 'selected' : ''}>${esc(m[1])}</option>`).join('')}</select></div>
      ${nav(true, '<button type="button" class="btn gold" data-a="wsuiv">Voir mon résultat ›</button>')}`;
    const j = jauge(), toutes = D.portions.flatMap(c => c.items), sug = suggestions(j);
    return `${tete}<h2>Ton résultat</h2>
      <div class="oc-j"><b>Ton calcul complet</b><ul class="oc-l">${lignes(toutes) || '<li>Aucun aliment : réservoir vide au départ.</li>'}</ul>
        <p>Total : <b>${t.kcal} kcal</b>, arrondi à <b>${Math.round(t.kcal / 50) * 50} kcal</b> (une portion « à l'œil » donne 20 à 30 % d'erreur). Glucides ${Math.round(t.g)} g · protéines ${Math.round(t.p)} g.</p></div>
      <div class="oc-j"><b>Ta jauge du réservoir</b><div class="oc-score oc-${j.zone[3]}">${j.score}/5 · ${esc(j.zone[1])}</div>
        <ul>${j.pts.map(p => `<li>${p[1] ? '✓' : '○'} ${esc(p[0])}</li>`).join('')}${j.malus ? '<li class="oc-ko">−1 soda, boisson énergisante ou plus de 2 produits très sucrés ou gras</li>' : ''}</ul></div>
      ${sug.length ? `<div class="oc-ex"><b>Pour remonter ta jauge</b><ul class="oc-l">${sug.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : '<div class="oc-ex"><b>Plein complet</b> : rien à changer.</div>'}
      <p class="note">La jauge ne juge pas la personne : elle dit si le réservoir est prêt pour l'effort.</p>
      <div class="oc-j">${champ('ajout', "La seule chose que j'ajouterais")}</div>
      <div class="oc-nav"><button type="button" class="btn sec" data-a="raz">Recommencer</button><button type="button" class="btn gold" data-tab="dep">Ma dépense ›</button></div>`;
  }
  function vueDep() {
    const d = depense(), t = totalDej(), k1 = v => (Math.round(v * 10) / 10).toString().replace('.', ',');
    const tete = TOURS.map(([tt, sec]) => `<th class="c">${tt}<br><small>${FMT_T(sec)}</small></th>`).join('');
    const lignesAt = D.ateliers.map((x, i) => `<tr><td><div class="oc-atl">${pixelAtelier(({ 'Gainage': 'Planche', 'Gainage flèche debout': 'Planche', 'Tirage élastique horizontal': 'Tirage horizontal' })[x.nom] || x.nom)}<div><b>${i + 1}. ${esc(x.nom)}</b><small>${esc(x.zone)} · ${x.met} MET</small></div></div></td>
      ${TOURS.map(([tt, sec]) => `<td class="c"><button type="button" class="oc-case ${fait(x.nom, tt) ? 'on' : ''}" data-c="${esc(x.nom)}|${tt}" aria-pressed="${fait(x.nom, tt)}" aria-label="${esc(x.nom)}, tour ${tt.slice(1)}">${fait(x.nom, tt) ? '✓' : ''}<small>${k1(kcalPassage(x.met, sec))}</small></button></td>`).join('')}</tr>`).join('');
    const totTour = TOURS.map(([tt, sec]) => `<td class="c"><b>${Math.round(D.ateliers.reduce((s, x) => s + (fait(x.nom, tt) ? kcalPassage(x.met, sec) : 0), 0))}</b><br><button type="button" class="oc-mini" data-tour="${tt}">tout ${tt}</button></td>`).join('');
    return `<div class="oc-tot" aria-live="polite"><div><b>${Math.round(d.total)}</b><small>kcal dépensées</small></div><div><b>${Math.round(t.kcal / 10) * 10}</b><small>kcal du petit-déj</small></div><div><b>${d.tours}/4</b><small>tours</small></div></div>
      <div class="oc-j"><p><b>Pendant l'effort, tu ne calcules rien.</b> Pendant les 2 min de récupération, avec ton binôme, coche les ateliers du tour qui vient de se terminer : l'appli fait le calcul. Le chiffre dans chaque case = les kcal de ce passage.</p>
        <p class="note">kcal = MET × ${POIDS} kg × durée (h). Pour 1 min à 70 kg : kcal ≈ MET × 1,17. Base 70 kg pour tous : on ne pèse personne.</p></div>
      <div class="oc-scroll"><table class="oc-t oc-circ"><thead><tr><th>Atelier</th>${tete}</tr></thead><tbody>${lignesAt}</tbody>
        <tfoot><tr><td><b>Total du tour</b></td>${totTour}</tr></tfoot></table></div>
      <div class="oc-q oc-j"><label><input type="checkbox" id="oc-fo" ${etat.forfaits ? 'checked' : ''}> Ajouter ce qui se passe autour des ateliers (forfaits)</label>
        ${etat.forfaits && d.f.length ? `<ul class="oc-l">${d.f.map(([n, v]) => `<li>${esc(n)} : ≈ ${Math.round(v)} kcal</li>`).join('')}</ul>` : ''}
        <p>Ateliers : <b>≈ ${Math.round(d.at)} kcal</b>${etat.forfaits ? ` · forfaits : <b>≈ ${Math.round(d.forf)} kcal</b>` : ''} · total : <b>≈ ${Math.round(d.total)} kcal</b></p>
        <p class="note">Repère : 4 tours complets ≈ 300 kcal, environ 220 sans le 4e tour. La méthode des MET a une marge d'erreur d'environ 25 %.</p></div>
      <div class="oc-nav"><button type="button" class="btn sec" data-a="razdep">Effacer mes ateliers</button><button type="button" class="btn gold" data-tab="cmp">Je compare ›</button></div>`;
  }
  function vueCmp() {
    const t = totalDej(), d = depense(), j = jauge(), max = Math.max(t.kcal, d.total, 1);
    const barre = (v, c) => `<div class="oc-bar"><i style="width:${Math.max(2, Math.round(100 * v / max))}%;background:${c}"></i></div>`;
    const constats = [];
    if (!t.kcal) constats.push('Ton réservoir était vide au départ : sur un effort intense, l’énergie manque vite et le risque de malaise augmente. Un petit-déjeuner, même léger, change tout.');
    else if (t.kcal >= d.total) constats.push(`Ton petit-déjeuner (≈ ${Math.round(t.kcal / 50) * 50} kcal) couvre largement la séance (≈ ${Math.round(d.total)} kcal). Ce n'est pas une dette à « brûler » : c'est le carburant de toute la matinée.`);
    else constats.push(`La séance (≈ ${Math.round(d.total)} kcal) dépasse ton petit-déjeuner (≈ ${Math.round(t.kcal / 50) * 50} kcal) : pour tenir toute la matinée, il faudrait un peu plus de carburant, ou une collation.`);
    if (t.kcal && t.g < 50) constats.push(`Peu de glucides (${Math.round(t.g)} g) : c'est pourtant le carburant principal d'un circuit comme celui-ci.`);
    if (t.kcal && t.p < 10) constats.push(`Peu de protéines (${Math.round(t.p)} g) : ajoute un laitage ou un œuf pour réparer le muscle.`);
    const sug = suggestions(j).filter(x => !(t.kcal && t.p < 10 && x.startsWith('Ajoute une protéine')));
    if (j.score < 5) constats.push(`Ta jauge est à ${j.score}/5${sug.length ? ` : ${sug[0]}` : '.'}`);
    return `<h2>Ce que j'ai mangé, ce que j'ai dépensé</h2>
      <div class="oc-j"><div class="oc-cmp"><span>Petit-déjeuner</span><b>≈ ${Math.round(t.kcal / 50) * 50} kcal</b></div>${barre(t.kcal, 'var(--ok)')}
        <div class="oc-cmp"><span>Séance (ateliers + forfaits)</span><b>≈ ${Math.round(d.total)} kcal</b></div>${barre(d.total, 'var(--gold)')}
        <p class="note">Glucides ${Math.round(t.g)} g · protéines ${Math.round(t.p)} g · jauge ${j.score}/5 · ${d.tours} tour${d.tours > 1 ? 's' : ''} de circuit</p></div>
      ${!t.kcal && !d.total ? '<div class="oc-ex">Commence par <b>Calcule avec moi</b> (ton petit-déjeuner), puis <b>Ma dépense</b> (tes ateliers).</div>' : `<div class="oc-ex"><b>Ce que ça m'apprend</b><ul class="oc-l">${constats.map(c => `<li>${esc(c)}</li>`).join('')}</ul></div>`}
      <div class="oc-j"><b>Mon analyse en trois questions</b> (avec ton binôme, à écrire dans l'onglet 4 · Carnet)<ul class="oc-l"><li><b>Qu'est-ce qui m'a manqué ?</b> Énergie, souffle, eau ?</li><li><b>Qu'est-ce qui était en trop ?</b> Lourdeur, sucre rapide seul, boisson énergisante ?</li><li><b>Que je change demain ?</b> Une seule chose, concrète et réaliste.</li></ul></div>
      <p class="note">Ces chiffres sont des ordres de grandeur (±25 %). Ils ne disent rien de ta valeur : pas de classement, pas de comparaison entre stagiaires.</p>
      <div class="oc-nav"><button type="button" class="btn sec" data-a="raztout">Tout effacer (nouveau calcul)</button><button type="button" class="btn gold" data-tab="carnet">Mon carnet ›</button></div>`;
  }
  // ---------- Carnet numérique : ce que le stagiaire écrit (remplace le livret papier) ----------
  function champ(k, label, aide = '', lignes = 2) {
    const v = esc((etat.carnet || {})[k] || '');
    return `<label class="oc-champ"><b>${esc(label)}</b>${aide ? `<small>${esc(aide)}</small>` : ''}<textarea rows="${lignes}" data-k="${k}">${v}</textarea></label>`;
  }
  function vueCarnet() {
    const t = totalDej(), d = depense(), j = jauge(), arr = Math.round(t.kcal / 50) * 50, dif = arr - Math.round(d.total);
    const mom = MOMENTS.find(m => m[0] === etat.moment)[1];
    return `<h2>Mon carnet du 7 décembre</h2>
      <p class="note">Ton carnet reste sur ton téléphone. Personne ne le lit sans ton accord. Tu peux le copier pour le garder ou l'envoyer.</p>
      <div class="oc-j"><b>1 · Mon petit-déjeuner</b><p>≈ <b>${arr} kcal</b> · glucides ${Math.round(t.g)} g · protéines ${Math.round(t.p)} g · mangé : ${esc(mom.toLowerCase())}</p>
        <p><b>2 · Ma jauge</b> : ${j.score}/5 · ${esc(j.zone[1])}</p>${champ('ajout', "La seule chose que j'ajouterais")}
        ${t.kcal ? '' : '<p class="note">Pas encore calculé : onglet <b>1 · Petit-déj</b>.</p>'}</div>
      <div class="oc-j"><b>3 · Apports et dépense côte à côte</b>
        <table class="oc-t"><thead><tr><th>Petit-déjeuner</th><th>Dépense sur le circuit</th><th>Différence</th></tr></thead><tbody><tr><td>≈ ${arr} kcal</td><td>≈ ${Math.round(d.total)} kcal</td><td>${dif > 0 ? '+' : ''}${dif} kcal</td></tr></tbody></table>
        <p class="note">Attention au piège : le petit-déjeuner n'est pas une dette à « brûler ». C'est le carburant de toute la matinée, pas seulement du circuit.</p></div>
      <div class="oc-j"><b>4 · Mon analyse</b> (avec ton binôme)
        ${champ('manque', "Qu'est-ce qui m'a manqué pendant l'effort ?", 'Énergie, souffle, eau')}
        ${champ('trop', "Qu'est-ce qui était en trop ?", 'Lourdeur, sucre seul, boisson énergisante')}
        ${champ('c1', 'Constat 1')}${champ('c2', 'Constat 2')}
        ${champ('demain', 'La chose que je change demain', 'Une seule, concrète')}</div>
      <div class="oc-j"><b>5 · Ma journée de surveillance de 8 h au soleil</b>
        ${JOURNEE.map(([k, m]) => `<details class="oc-jour" ${['mange', 'boit', 'pourquoi'].some(x => (etat.carnet || {})[k + '-' + x]) ? 'open' : ''}><summary>${esc(m)}</summary>
          ${champ(k + '-mange', 'Ce que je mange', '', 1)}${champ(k + '-boit', 'Ce que je bois', '', 1)}${champ(k + '-pourquoi', 'Pourquoi', '', 1)}</details>`).join('')}
        <p class="note">Repères : petites gorgées régulières sans attendre la soif · urines jaune pâle · pas d'alcool ni de boisson énergisante · chapeau, lunettes, crème, ombre, rotation : boire ne protège pas seul du coup de chaleur.</p></div>
      <div class="oc-j"><b>6 · Mes METs</b> (onglet METs)
        ${champ('mets', 'Ma séance de natation ou de salle et sa dépense', 'Activité, MET, durée, kcal')}</div>
      <details class="oc-j"><summary><b>À garder : les repères de la séance</b></summary>${T(['Repère', 'Chiffre', 'Source'], REPERES)}</details>
      <div class="oc-nav"><button type="button" class="btn sec" data-a="raztout">Tout effacer</button><button type="button" class="btn gold" data-a="copier">Copier mon carnet</button></div>
      <p class="note" id="oc-copie" role="status"></p>`;
  }
  function texteCarnet() {
    const t = totalDej(), d = depense(), j = jauge(), c = etat.carnet || {}, v = k => (c[k] || '').trim() || '—';
    return ['Mon carnet · Le carburant du surveillant · 7/12',
      `Petit-déjeuner : ≈ ${Math.round(t.kcal / 50) * 50} kcal (glucides ${Math.round(t.g)} g, protéines ${Math.round(t.p)} g) · jauge ${j.score}/5`,
      `Ce que j'ajouterais : ${v('ajout')}`, `Dépense sur le circuit : ≈ ${Math.round(d.total)} kcal (${d.tours} tour${d.tours > 1 ? 's' : ''})`,
      `Ce qui m'a manqué : ${v('manque')}`, `Ce qui était en trop : ${v('trop')}`, `Constat 1 : ${v('c1')}`, `Constat 2 : ${v('c2')}`, `Je change demain : ${v('demain')}`,
      'Ma journée de surveillance :', ...JOURNEE.map(([k, m]) => `- ${m} : ${v(k + '-mange')} / ${v(k + '-boit')} / ${v(k + '-pourquoi')}`), `Mes METs : ${v('mets')}`].join('\n');
  }
  // ---------- Onglet METs : définition, utilisation, calculateur, tableaux natation puis salle ----------
  const tousMets = METS.flatMap(g => g.l);
  function calcMet() {
    const m = etat.met || {}, act = tousMets[m.i ?? 3], kg = +m.kg || POIDS, min = +m.min || 30;
    return { act, kg, min, kcal: Math.round(act[1] * kg * min / 60) };
  }
  function vueMets() {
    const m = etat.met || {}, r = calcMet(), [niv, cl] = niveauMet(r.act[1]);
    const opts = METS.map(g => `<optgroup label="${esc(g.g)}">${g.l.map(([n, v]) => { const i = tousMets.findIndex(x => x[0] === n); return `<option value="${i}" ${i === (m.i ?? 3) ? 'selected' : ''}>${esc(n)} · ${virg(v)}</option>`; }).join('')}</optgroup>`).join('');
    const table = g => `<details class="oc-j" ${g.g.startsWith('Natation : les') ? 'open' : ''}><summary>${esc(g.g)}</summary>${T(['Activité', 'MET', '30 min à 70 kg'], g.l.map(([n, v]) => [esc(n), `<span class="${niveauMet(v)[1]}">${virg(v)}</span>`, `≈ ${Math.round(v * 7) * 5} kcal`]))}</details>`;
    return `<h2>Les METs : mesurer la dépense d'une activité</h2>
      <div class="oc-j"><b>1 · La définition</b>
        <p>Le <b>MET</b> (équivalent métabolique) compare la dépense d'une activité à celle du <b>repos assis = 1 MET</b>. Une activité à 8 MET dépense 8 fois plus d'énergie que rester assis.</p>
        <p><b>1 MET</b> ≈ <b>1 kcal par kg et par heure</b>, soit 3,5 ml d'oxygène par kg et par minute.</p></div>
      <div class="oc-j"><b>2 · L'utilisation</b>
        <div class="oc-ex"><b>kcal = MET × poids (kg) × durée (h)</b></div>
        <p>Exemple : 30 min de crawl moyen (8 MET) pour 70 kg : 8 × 70 × 0,5 = <b>280 kcal</b>.</p>
        ${T(['Niveau', 'MET', 'Exemples'], [['<span class="oc-ok">Léger</span>', 'moins de 3', 'étirements, marche lente dans l\'eau'], ['<span class="oc-warn">Modéré</span>', '3 à 5,9', 'nage de loisir, aquagym, musculation classique'], ['<span class="oc-ko">Vigoureux</span>', '6 et plus', 'crawl rapide, papillon, corde à sauter, HIIT']])}
        <p class="note">Un ordre de grandeur, pas une mesure : la technique, le niveau, le gabarit et l'eau changent la dépense réelle. En natation surtout, un nageur à l'aise dépense moins qu'un débutant à la même vitesse.</p></div>
      <div class="oc-j"><b>3 · Je calcule</b>
        <label class="oc-champ"><b>Activité</b><select data-met="i">${opts}</select></label>
        <div class="oc-cmp" style="gap:10px"><label class="oc-champ" style="flex:1"><b>Durée (min)</b><input type="number" inputmode="numeric" min="1" max="600" value="${r.min}" data-met="min"></label>
          <label class="oc-champ" style="flex:1"><b>Poids (kg)</b><input type="number" inputmode="numeric" min="30" max="200" value="${r.kg}" data-met="kg"></label></div>
        <p id="oc-met-res" class="oc-cle">${virg(r.act[1])} MET × ${r.kg} kg × ${r.min} min ÷ 60 ≈ <b>${r.kcal} kcal</b> · <span class="${cl}">${niv}</span></p>
        <p class="note">Ton poids reste sur ton téléphone. Sans poids, on prend 70 kg.</p></div>
      <div class="oc-j"><b>4 · Les tableaux</b> (natation d'abord, puis la salle)</div>
      ${METS.map(table).join('')}
      <p class="note">Source : 2024 Adult Compendium of Physical Activities (Herrmann et al., Journal of Sport and Health Science, 2024). Les ateliers du circuit gardent les valeurs du livret (Compendium 2011).</p>
      <div class="oc-nav"><button type="button" class="btn gold" data-tab="carnet">Mon carnet ›</button></div>`;
  }
  const majMet = () => { const p = main.querySelector('#oc-met-res'); if (!p) return; const r = calcMet(), [niv, cl] = niveauMet(r.act[1]);
    p.innerHTML = `${virg(r.act[1])} MET × ${r.kg} kg × ${r.min} min ÷ 60 ≈ <b>${r.kcal} kcal</b> · <span class="${cl}">${niv}</span>`; };
  const ONG = [['calc', '1 · Petit-déj'], ['dep', '2 · Dépense'], ['cmp', '3 · Compare'], ['carnet', '4 · Carnet'], ['mets', 'METs'], ['guide', 'Guide']];
  function rendu() {
    main.innerHTML = `<div class="scr"><div class="act-top"><button type="button" class="round" data-a="quitter" aria-label="Quitter l'outil">‹</button><span class="act-titre">Compose ton petit-déj · Calcule ta dépense</span></div>
      <span class="oc-bloc">BC6 · 6.3 Hygiène de vie et préparation physique · Module M13 « Le carburant du surveillant »</span>
      <div class="pills oc-pills" role="tablist">${ONG.map(([k, l]) => `<button type="button" role="tab" class="pill ${etat.onglet === k ? 'on' : ''}" aria-selected="${etat.onglet === k}" data-tab="${k}">${l}</button>`).join('')}</div>
      ${etat.onglet === 'guide' ? vueGuide() : etat.onglet === 'mets' ? vueMets() : etat.onglet === 'carnet' ? vueCarnet() : etat.onglet === 'calc' ? vueCalc() : etat.onglet === 'cmp' ? vueCmp() : vueDep()}</div>`;
  }
  function clic(e) {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset; let haut = false;
    if (d.a === 'quitter') return quitter();
    if (d.tab) { etat.onglet = d.tab; haut = true; }
    else if (d.a === 'suiv') { etat.etape = Math.min(GUIDE.length - 1, etat.etape + 1); haut = true; }
    else if (d.a === 'wsuiv') { etat.w = Math.min(ETAPES_CALC.length + 2, etat.w + 1); haut = true; }
    else if (d.a === 'wprec') { etat.w = Math.max(0, etat.w - 1); haut = true; }
    else if (d.a === 'prec') { etat.etape = Math.max(0, etat.etape - 1); haut = true; }
    else if (d.r !== undefined) etat.rep[etat.etape] = +d.r;
    else if (d.p) etat.q[d.p] = qte(d.p) + 1;
    else if (d.m) etat.q[d.m] = Math.max(0, qte(d.m) - 1);
    else if (d.c) { const [nom, t] = d.c.split('|'); const m = etat.faits[nom] = etat.faits[nom] || {}; m[t] = !m[t]; }
    else if (d.tour) { const tout = D.ateliers.every(x => fait(x.nom, d.tour)); D.ateliers.forEach(x => { (etat.faits[x.nom] = etat.faits[x.nom] || {})[d.tour] = !tout; }); }
    else if (d.a === 'copier') { const ok = () => { const p = main.querySelector('#oc-copie'); if (p) p.textContent = 'Carnet copié : colle-le dans tes notes ou un message.'; };
      navigator.clipboard ? navigator.clipboard.writeText(texteCarnet()).then(ok, () => {}) : 0; return; }
    else if (d.a === 'raz') { etat.q = {}; etat.eau = false; etat.moment = 'bon'; etat.w = 0; haut = true; }
    else if (d.a === 'razdep') { if (!confirm('Effacer les ateliers cochés ?')) return; etat.faits = {}; }
    else if (d.a === 'raztout') {
      // Depuis « Compare » (nouveau calcul) : le carnet écrit est gardé. Depuis le carnet : tout est effacé, et c'est annoncé.
      const avecCarnet = etat.onglet === 'carnet';
      if (!confirm(avecCarnet ? 'Effacer ton petit-déjeuner, tes ateliers et tout ce que tu as écrit dans ton carnet ?' : 'Effacer ton petit-déjeuner et tes ateliers ? Ton carnet est gardé.')) return;
      const carnet = etat.carnet; etat = DEFAUT(); if (!avecCarnet) etat.carnet = carnet; haut = true; }
    else return;
    sauver(); const y = window.scrollY; rendu(); window.scrollTo(0, haut ? 0 : y);
  }
  function change(e) {
    const t = e.target;
    if (t.id === 'oc-eau') etat.eau = t.checked;
    else if (t.id === 'oc-mom') etat.moment = t.value;
    else if (t.id === 'oc-fo') etat.forfaits = t.checked;
    else return;
    sauver(); const y = window.scrollY; rendu(); window.scrollTo(0, y);
  }
  rendu();
  // Écouteurs posés après le clic d'ouverture (sinon il remonte jusqu'ici)
  // Saisie du carnet : enregistrée à chaque frappe, sans redessiner l'écran
  const saisie = e => { const mk = e.target.dataset && e.target.dataset.met;
    if (mk) { etat.met = etat.met || {}; etat.met[mk] = +e.target.value; sauver(); majMet(); return; }
    const k = e.target.dataset && e.target.dataset.k; if (!k) return; etat.carnet = etat.carnet || {}; etat.carnet[k] = e.target.value; sauver();
    main.querySelectorAll(`textarea[data-k="${k}"]`).forEach(x => { if (x !== e.target) x.value = e.target.value; }); };
  const tm = setTimeout(() => { main.addEventListener('click', clic); main.addEventListener('change', change); main.addEventListener('input', saisie); }, 0);
  return () => { clearTimeout(tm); main.removeEventListener('click', clic); main.removeEventListener('change', change); main.removeEventListener('input', saisie); };
}
