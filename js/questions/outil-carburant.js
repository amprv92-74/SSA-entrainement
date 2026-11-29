// Outil BC6-M13 « Compose ton petit-déj · Calcule ta dépense » (6.3 Hygiène de vie et préparation physique).
// Trois onglets : un guide progressif (calorie → étiquette → saisie → jauge → MET → comparaison), la composition du petit-déjeuner
// (kcal, glucides, protéines, jauge du réservoir sur 5) et le calcul de la dépense sur les ateliers du circuit (pixel art).
// Données : tableau des portions types (ordres de grandeur Ciqual) et ateliers du circuit. Base de calcul 70 kg pour tous.
import { esc } from './qcm.js';
import { pixelAtelier } from '../ui/pixel.js';

const D = {"portions": [{"cat": "Pains et céréales", "items": [{"nom": "Baguette", "portion": "1 tartine (1/6 de baguette, 40 g)", "kcal": 110, "g": 23, "p": 3.5}, {"nom": "Pain complet", "portion": "1 tranche (40 g)", "kcal": 95, "g": 17, "p": 3.5}, {"nom": "Pain de mie", "portion": "1 tranche (25 g)", "kcal": 70, "g": 12, "p": 2}, {"nom": "Biscotte", "portion": "1 biscotte (8 g)", "kcal": 30, "g": 6, "p": 1}, {"nom": "Céréales type pétales de maïs", "portion": "1 bol (40 g)", "kcal": 150, "g": 33, "p": 3}, {"nom": "Céréales chocolatées ou fourrées", "portion": "1 bol (40 g)", "kcal": 170, "g": 30, "p": 3}, {"nom": "Muesli", "portion": "1 bol (50 g)", "kcal": 180, "g": 33, "p": 5}, {"nom": "Flocons d'avoine", "portion": "4 c. à soupe (40 g)", "kcal": 150, "g": 24, "p": 5}, {"nom": "Barre de céréales", "portion": "1 barre (25 g)", "kcal": 100, "g": 17, "p": 1.5}]}, {"cat": "Viennoiseries", "items": [{"nom": "Croissant", "portion": "1 (55 g)", "kcal": 230, "g": 25, "p": 4.5}, {"nom": "Pain au chocolat", "portion": "1 (65 g)", "kcal": 280, "g": 30, "p": 5}, {"nom": "Brioche", "portion": "2 tranches (40 g)", "kcal": 150, "g": 20, "p": 3}]}, {"cat": "À tartiner et à sucrer", "items": [{"nom": "Beurre", "portion": "1 noisette (10 g)", "kcal": 75, "g": 0, "p": 0}, {"nom": "Confiture", "portion": "1 c. à soupe (20 g)", "kcal": 50, "g": 12, "p": 0}, {"nom": "Pâte à tartiner chocolat-noisette", "portion": "1 c. à soupe (20 g)", "kcal": 110, "g": 11, "p": 1}, {"nom": "Miel", "portion": "1 c. à café (10 g)", "kcal": 30, "g": 8, "p": 0}, {"nom": "Sucre", "portion": "1 morceau ou 1 c. à café (5 g)", "kcal": 20, "g": 5, "p": 0}, {"nom": "Chocolat en poudre", "portion": "2 c. à soupe (15 g)", "kcal": 60, "g": 12, "p": 1}]}, {"cat": "Produits laitiers, œufs, jambon", "items": [{"nom": "Lait demi-écrémé", "portion": "1 bol (250 ml)", "kcal": 115, "g": 12, "p": 8}, {"nom": "Yaourt nature", "portion": "1 pot (125 g)", "kcal": 70, "g": 6, "p": 5}, {"nom": "Fromage blanc", "portion": "1 portion (100 g)", "kcal": 75, "g": 4, "p": 7}, {"nom": "Fromage", "portion": "1 portion (30 g)", "kcal": 110, "g": 0, "p": 7}, {"nom": "Œuf", "portion": "1 œuf (50 g)", "kcal": 75, "g": 0, "p": 6.5}, {"nom": "Jambon blanc", "portion": "1 tranche (40 g)", "kcal": 45, "g": 0, "p": 8}]}, {"cat": "Fruits et boissons", "items": [{"nom": "Banane", "portion": "1 moyenne", "kcal": 110, "g": 25, "p": 1}, {"nom": "Pomme", "portion": "1 moyenne", "kcal": 80, "g": 18, "p": 0}, {"nom": "Orange", "portion": "1 moyenne", "kcal": 60, "g": 12, "p": 1}, {"nom": "Jus d'orange", "portion": "1 verre (200 ml)", "kcal": 90, "g": 18, "p": 1}, {"nom": "Soda sucré", "portion": "1 canette (33 cl)", "kcal": 140, "g": 35, "p": 0}, {"nom": "Boisson énergisante", "portion": "1 canette (25 cl)", "kcal": 115, "g": 28, "p": 0}, {"nom": "Café, thé, eau (sans sucre)", "portion": "1 tasse ou 1 verre", "kcal": 0, "g": 0, "p": 0}]}], "ateliers": [{"nom": "Squat gobelet", "zone": "Membres inférieurs", "met": 6}, {"nom": "Tirage horizontal", "zone": "Rhomboïdes (entre les omoplates)", "met": 4}, {"nom": "Planche", "zone": "Ceinture abdominale", "met": 4}, {"nom": "Kettlebell swing", "zone": "Membres inférieurs, fessiers, dos", "met": 8}, {"nom": "Écarté d'élastique", "zone": "Deltoïdes postérieurs, trapèze moyen", "met": 4}, {"nom": "Rotations assises (russian twist)", "zone": "Abdominaux obliques", "met": 5}, {"nom": "Fentes alternées", "zone": "Membres inférieurs", "met": 5}, {"nom": "Rowing un bras", "zone": "Grand dorsal", "met": 4}, {"nom": "Mountain climbers", "zone": "Ceinture abdominale", "met": 8, "remplacant": true}, {"nom": "Y-T-W allongé", "zone": "Épaules, haut du dos", "met": 3, "remplacant": true}, {"nom": "Chaise contre le mur", "zone": "Cuisses", "met": 4, "remplacant": true}, {"nom": "Squat et lancer du medecine-ball", "zone": "Membres inférieurs, épaules", "met": 7, "remplacant": true}]};
const POIDS = 70;
// Règles de la jauge du réservoir (5 points + malus)
const FECULENTS = ['Baguette', 'Pain complet', 'Pain de mie', 'Biscotte', 'Céréales type pétales de maïs', 'Céréales chocolatées ou fourrées', 'Muesli', "Flocons d'avoine"];
const PROTEINES = ['Lait demi-écrémé', 'Yaourt nature', 'Fromage blanc', 'Fromage', 'Œuf', 'Jambon blanc'];
const FRUITS = ['Banane', 'Pomme', 'Orange'];
const BOISSONS_SUCREES = ['Soda sucré', 'Boisson énergisante'];
const TRES_SUCRES = ['Croissant', 'Pain au chocolat', 'Brioche', 'Pâte à tartiner chocolat-noisette', 'Céréales chocolatées ou fourrées', 'Barre de céréales'];
const MOMENTS = [['jeun', "À jeun, ou moins de 30 min avant l'effort", 0], ['court', '30 min à 1 h avant', 0], ['bon', '1 à 4 h avant', 1], ['long', 'Plus de 4 h avant', 0]];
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
      `<p>Un circuit à 40 s d'effort et 20 s de changement fait surtout travailler la filière <b>lactique</b> : ton muscle puise dans tes glucides.</p>
      <p><b>À jeun</b> : on fatigue plus vite et le risque de malaise augmente (hypoglycémie). <b>Gros repas juste avant</b> : lourdeur, nausées. <b>Repère</b> : dernier vrai repas environ 3 h avant, et un grand verre d'eau.</p>`,
    q: ['Le dernier vrai repas avant un effort se prend plutôt :', ['10 min avant', 'Environ 3 h avant', 'La veille seulement', 'Pendant l’effort'], 1, 'Environ 3 h avant (1 à 4 h) : le temps de digérer, réservoir rempli.'] },
  { t: 'Passer à la dépense : le MET', h: `<p>Le <b>MET</b> (équivalent métabolique) dit combien de fois une activité dépense plus que le repos assis (1 MET).</p>
      <div class="oc-ex"><b>kcal = MET × poids (kg) × durée (h)</b><br>On prend <b>70 kg pour tout le monde</b> : on ne pèse personne, on comprend un ordre de grandeur.</div>
      <p>Exemple : kettlebell swing (8 MET), 40 s = 40 ÷ 3 600 h. 8 × 70 × 40 ÷ 3 600 ≈ <b>6 kcal</b>. Astuce pour 40 s : <b>kcal ≈ MET × 0,78</b>.</p>` +
      T(['Activité', 'MET', '10 min à 70 kg'], [['Assis au repos', '1', '≈ 12 kcal'], ['Marche normale', '3,5', '≈ 41 kcal'], ['Circuit training intense', '8', '≈ 93 kcal'], ['Nage crawl rapide', '10', '≈ 117 kcal']]) +
      `<p>Dans l'onglet <b>« Ma dépense »</b>, appuie sur <b>+</b> à chaque passage sur un atelier.</p>`,
    q: ['Un atelier à 4 MET pendant 40 s (kcal ≈ MET × 0,78) :', ['≈ 1 kcal', '≈ 3 kcal', '≈ 12 kcal', '≈ 30 kcal'], 1, '4 × 0,78 ≈ 3,1 kcal.'] },
  { t: 'Comparer et conclure', h: `<p>3 tours du circuit, avec l'échauffement et les récupérations : environ <b>230 kcal</b>. Le petit-déjeuner de l'exemple : environ <b>600 kcal</b>.</p>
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
.oc-at .px{width:100%;padding:4px;height:auto;background:#0E1730;border-radius:8px;image-rendering:pixelated}.oc-at b{font-weight:600;line-height:1.25}.oc-at small{color:var(--muted)}
.px-a{animation:pxa 1.4s steps(1) infinite}.px-b{animation:pxb 1.4s steps(1) infinite}
@keyframes pxa{0%{opacity:1}50%{opacity:0}}@keyframes pxb{0%{opacity:0}50%{opacity:1}}
html[data-mouvement="reduit"] .px-b{display:none}`;

export function renderOutilCarburant(main, quitter) {
  const etat = { onglet: 'calc', w: 0, etape: 0, rep: {}, q: {}, eau: false, moment: 'bon', passages: {}, duree: 40, forfaits: true };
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
  function depense() {
    const h = etat.duree / 3600;
    const at = D.ateliers.reduce((s, x) => s + (etat.passages[x.nom] || 0) * x.met * POIDS * h, 0);
    return { at, total: at + (etat.forfaits ? 140 : 0) };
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
      <div class="oc-nav"><button type="button" class="btn sec" data-a="raz">Recommencer</button><button type="button" class="btn gold" data-tab="dep">Ma dépense ›</button></div>`;
  }
  function vueDep() {
    const d = depense(), t = totalDej(), kp = met => (met * POIDS * etat.duree / 3600).toFixed(1).replace('.', ',');
    const cpt = x => `<div class="oc-n"><button type="button" data-dm="${esc(x.nom)}" aria-label="Retirer un passage sur ${esc(x.nom)}">−</button><span>${etat.passages[x.nom] || 0}</span><button type="button" data-dp="${esc(x.nom)}" aria-label="Ajouter un passage sur ${esc(x.nom)}">+</button></div>`;
    return `<div class="oc-tot" aria-live="polite"><div><b>${Math.round(d.total)}</b><small>kcal dépensées</small></div><div><b>${Math.round(t.kcal / 10) * 10}</b><small>kcal du petit-déj</small></div></div>
      <p class="note">kcal = MET × ${POIDS} kg × durée (h). Appuie sur + à chaque passage. Besoin d'aide ? Guide, étape 4.</p>
      <div class="oc-q oc-j"><label for="oc-du">Durée d'un passage :</label><select id="oc-du">${[30, 40, 45, 60].map(s => `<option value="${s}" ${s === etat.duree ? 'selected' : ''}>${s} s</option>`).join('')}</select>
        <label><input type="checkbox" id="oc-fo" ${etat.forfaits ? 'checked' : ''}> Ajouter l'échauffement, les changements, les récupérations et le retour au calme (≈ 140 kcal)</label></div>
      <div class="oc-cat">Les 8 ateliers du circuit</div>
      <div class="oc-grid">${D.ateliers.filter(x => !x.remplacant).map((x, i) => `<div class="oc-at">${pixelAtelier(x.nom)}<b>${i + 1}. ${esc(x.nom)}</b><small>${esc(x.zone)}<br>MET ${x.met} · ≈ ${kp(x.met)} kcal par passage</small>${cpt(x)}</div>`).join('')}</div>
      <div class="oc-cat">Ateliers de remplacement</div>
      ${D.ateliers.filter(x => x.remplacant).map(x => `<div class="oc-row"><div class="grow"><b>${esc(x.nom)}</b><small>${esc(x.zone)} · MET ${x.met} · ≈ ${kp(x.met)} kcal par passage</small></div>${cpt(x)}</div>`).join('')}
      <div class="oc-j"><b>Ce qu'on en retient</b><p>Le circuit brûle moins qu'on ne le croit. Le petit-déjeuner n'est pas une dette à « brûler » : c'est le carburant de toute la matinée. Ce qui compte, c'est sa qualité et le moment où on le prend.</p></div>`;
  }
  const ONG = [['calc', 'Calcule avec moi'], ['guide', 'Guide'], ['dep', 'Ma dépense']];
  function rendu() {
    main.innerHTML = `<div class="scr"><div class="act-top"><button type="button" class="round" data-a="quitter" aria-label="Quitter l'outil">‹</button><span class="act-titre">Compose ton petit-déj · Calcule ta dépense</span></div>
      <span class="oc-bloc">BC6 · 6.3 Hygiène de vie et préparation physique · Module M13 « Le carburant du surveillant »</span>
      <div class="pills" role="tablist">${ONG.map(([k, l]) => `<button type="button" role="tab" class="pill ${etat.onglet === k ? 'on' : ''}" aria-selected="${etat.onglet === k}" data-tab="${k}">${l}</button>`).join('')}</div>
      ${etat.onglet === 'guide' ? vueGuide() : etat.onglet === 'calc' ? vueCalc() : vueDep()}</div>`;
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
    else if (d.dp) etat.passages[d.dp] = (etat.passages[d.dp] || 0) + 1;
    else if (d.dm) etat.passages[d.dm] = Math.max(0, (etat.passages[d.dm] || 0) - 1);
    else if (d.a === 'raz') { etat.q = {}; etat.eau = false; etat.moment = 'bon'; etat.w = 0; haut = true; }
    else return;
    const y = window.scrollY; rendu(); window.scrollTo(0, haut ? 0 : y);
  }
  function change(e) {
    const t = e.target;
    if (t.id === 'oc-eau') etat.eau = t.checked;
    else if (t.id === 'oc-mom') etat.moment = t.value;
    else if (t.id === 'oc-du') etat.duree = +t.value;
    else if (t.id === 'oc-fo') etat.forfaits = t.checked;
    else return;
    const y = window.scrollY; rendu(); window.scrollTo(0, y);
  }
  rendu();
  // Écouteurs posés après le clic d'ouverture (sinon il remonte jusqu'ici)
  const tm = setTimeout(() => { main.addEventListener('click', clic); main.addEventListener('change', change); }, 0);
  return () => { clearTimeout(tm); main.removeEventListener('click', clic); main.removeEventListener('change', change); };
}
