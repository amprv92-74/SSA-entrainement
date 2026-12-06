// Outil BC6-M13 « Le carburant du surveillant » (6.3 Hygiène de vie et préparation physique).
// Deux côtés : « Le cours » (tuto pas à pas : calorie, étiquette, jauge, protocole du circuit, MET, bilan)
// et « Mon carnet » (je saisis mon petit-déjeuner, je coche mes passages, l'outil calcule tout et fait le bilan).
// Le carnet est enregistré sur le téléphone (localStorage) et peut être envoyé une fois au formateur.
// Base de calcul 70 kg pour tous. kcal = MET × 70 × durée (h).
import { esc } from './qcm.js';
import { pixelAtelier } from '../ui/pixel.js';
import { suivi } from '../core/suivi.js';

const PORTIONS = [{"cat":"Pains et céréales","items":[{"nom":"Baguette","portion":"1 tartine (1/6 de baguette, 40 g)","kcal":110,"g":23,"p":3.5},{"nom":"Pain complet","portion":"1 tranche (40 g)","kcal":95,"g":17,"p":3.5},{"nom":"Pain de mie","portion":"1 tranche (25 g)","kcal":70,"g":12,"p":2},{"nom":"Biscotte","portion":"1 biscotte (8 g)","kcal":30,"g":6,"p":1},{"nom":"Céréales type pétales de maïs","portion":"1 bol (40 g)","kcal":150,"g":33,"p":3},{"nom":"Céréales chocolatées ou fourrées","portion":"1 bol (40 g)","kcal":170,"g":30,"p":3},{"nom":"Muesli","portion":"1 bol (50 g)","kcal":180,"g":33,"p":5},{"nom":"Flocons d'avoine","portion":"4 c. à soupe (40 g)","kcal":150,"g":24,"p":5},{"nom":"Barre de céréales","portion":"1 barre (25 g)","kcal":100,"g":17,"p":1.5}]},{"cat":"Viennoiseries","items":[{"nom":"Croissant","portion":"1 (55 g)","kcal":230,"g":25,"p":4.5},{"nom":"Pain au chocolat","portion":"1 (65 g)","kcal":280,"g":30,"p":5},{"nom":"Brioche","portion":"2 tranches (40 g)","kcal":150,"g":20,"p":3}]},{"cat":"À tartiner et à sucrer","items":[{"nom":"Beurre","portion":"1 noisette (10 g)","kcal":75,"g":0,"p":0},{"nom":"Confiture","portion":"1 c. à soupe (20 g)","kcal":50,"g":12,"p":0},{"nom":"Pâte à tartiner chocolat-noisette","portion":"1 c. à soupe (20 g)","kcal":110,"g":11,"p":1},{"nom":"Miel","portion":"1 c. à café (10 g)","kcal":30,"g":8,"p":0},{"nom":"Sucre","portion":"1 morceau ou 1 c. à café (5 g)","kcal":20,"g":5,"p":0},{"nom":"Chocolat en poudre","portion":"2 c. à soupe (15 g)","kcal":60,"g":12,"p":1}]},{"cat":"Produits laitiers, œufs, jambon","items":[{"nom":"Lait demi-écrémé","portion":"1 bol (250 ml)","kcal":115,"g":12,"p":8},{"nom":"Yaourt nature","portion":"1 pot (125 g)","kcal":70,"g":6,"p":5},{"nom":"Fromage blanc","portion":"1 portion (100 g)","kcal":75,"g":4,"p":7},{"nom":"Fromage","portion":"1 portion (30 g)","kcal":110,"g":0,"p":7},{"nom":"Œuf","portion":"1 œuf (50 g)","kcal":75,"g":0,"p":6.5},{"nom":"Jambon blanc","portion":"1 tranche (40 g)","kcal":45,"g":0,"p":8}]},{"cat":"Fruits et boissons","items":[{"nom":"Banane","portion":"1 moyenne","kcal":110,"g":25,"p":1},{"nom":"Pomme","portion":"1 moyenne","kcal":80,"g":18,"p":0},{"nom":"Orange","portion":"1 moyenne","kcal":60,"g":12,"p":1},{"nom":"Jus d'orange","portion":"1 verre (200 ml)","kcal":90,"g":18,"p":1},{"nom":"Soda sucré","portion":"1 canette (33 cl)","kcal":140,"g":35,"p":0},{"nom":"Boisson énergisante","portion":"1 canette (25 cl)","kcal":115,"g":28,"p":0},{"nom":"Café, thé, eau (sans sucre)","portion":"1 tasse ou 1 verre","kcal":0,"g":0,"p":0}]}];
// Circuit validé : 6 ateliers, 3 par atelier, 4 tours à durée croissante, 30 s pour changer, 2 min entre deux tours
const ATELIERS = [
  { nom: 'Kettlebell swing', zone: 'Fessiers, ischio-jambiers, dos', met: 8, px: 'Kettlebell swing' },
  { nom: 'Pont fessier', zone: 'Fessiers, ischio-jambiers', met: 4, px: 'Pont fessier' },
  { nom: 'Gainage', zone: 'Ceinture abdominale', met: 4, px: 'Planche' },
  { nom: 'Pompes entre deux steps', zone: 'Pectoraux, triceps, épaules', met: 6, px: 'Pompes entre deux steps' },
  { nom: 'Tirage élastique horizontal', zone: 'Dos, fixateurs des omoplates', met: 4, px: 'Tirage horizontal' },
  { nom: 'Échelle de rythme', zone: 'Jambes, coordination, cœur', met: 8, px: 'Échelle de rythme' }];
const TOURS = [[45, '45 s'], [60, '1 min'], [75, '1 min 15'], [90, '1 min 30']];
const POIDS = 70;
const kcal = (met, s) => met * POIDS * s / 3600;
const v1 = x => x.toFixed(1).replace('.', ',');
// Règles de la jauge du réservoir (5 points + malus)
const FECULENTS = ['Baguette', 'Pain complet', 'Pain de mie', 'Biscotte', 'Céréales type pétales de maïs', 'Céréales chocolatées ou fourrées', 'Muesli', "Flocons d'avoine"];
const PROTEINES = ['Lait demi-écrémé', 'Yaourt nature', 'Fromage blanc', 'Fromage', 'Œuf', 'Jambon blanc'];
const FRUITS = ['Banane', 'Pomme', 'Orange'];
const BOISSONS_SUCREES = ['Soda sucré', 'Boisson énergisante'];
const TRES_SUCRES = ['Croissant', 'Pain au chocolat', 'Brioche', 'Pâte à tartiner chocolat-noisette', 'Céréales chocolatées ou fourrées', 'Barre de céréales'];
const MOMENTS = [['jeun', "À jeun, ou moins de 30 min avant l'effort", 0], ['court', '30 min à 1 h avant', 0], ['bon', '1 à 4 h avant', 1], ['long', 'Plus de 4 h avant', 0]];
const ZONES = [[5, 'Plein complet', 'Tu pars avec tout ce qu’il faut.', 'ok'], [3, 'Plein partiel', 'Ajoute ce qui manque : souvent un laitage, un fruit ou de l’eau.', 'warn'], [0, 'Réserve', 'Tu risques de manquer d’énergie avant la fin de la matinée.', 'ko']];

// ---------- Le cours : chaque étape = un titre, un contenu, et parfois une mini-question ----------
const T = (head, rows) => `<table class="oc-t"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const COURS = [
  { t: 'La calorie et les trois carburants', h: `<p>La <b>kilocalorie (kcal)</b> mesure l'énergie : celle que t'apportent les aliments, et celle que ton corps dépense. 1 kcal = 4,18 kJ (kilojoules, aussi sur les étiquettes).</p>` +
      T(['Carburant', 'Énergie', 'Rôle à l’effort'], [
        ['<b>Glucides</b> (sucres)', '4 kcal par gramme', 'Carburant de l’effort intense et du cerveau. Stockés en petite quantité dans les muscles et le foie (glycogène).'],
        ['<b>Lipides</b> (graisses)', '9 kcal par gramme', 'Carburant des efforts longs et modérés.'],
        ['<b>Protéines</b>', '4 kcal par gramme', 'Construire et réparer le muscle.']]) +
      `<p>L'<b>eau</b> n'apporte aucune calorie, mais sans elle aucun carburant ne circule. Un adulte actif dépense en général 2 000 à 2 800 kcal par jour.</p><p class="oc-cle">On cherche un ordre de grandeur, pas un chiffre au gramme près.</p>`,
    q: ['Un gramme de lipides apporte environ :', ['4 kcal', '7 kcal', '9 kcal', '12 kcal'], 2, 'Les lipides apportent 9 kcal par gramme, plus du double des glucides et des protéines.'] },
  { t: 'Calculer son petit-déjeuner', h: `<p>Trois étapes : <b>je liste</b> tout (même le sucre dans le café), <b>je choisis la portion</b> la plus proche, <b>j'additionne</b> portions × kcal. Dans « Mon carnet », l'application fait l'addition pour toi.</p>` +
      T(['Exemple', 'Calcul', 'kcal'], [['Café + 2 sucres', '2 × 20', '40'], ['2 tartines de baguette', '2 × 110', '220'], ['Beurre, 2 noisettes', '2 × 75', '150'], ['Confiture, 2 c. à soupe', '2 × 50', '100'], ['Jus d’orange, 1 verre', '1 × 90', '90'], ['<b>Total</b>', '', '<b>≈ 600</b>']]) +
      `<div class="oc-ex"><b>Aliment absent ?</b> Lis l'étiquette : valeurs pour 100 g. Ta portion = valeur pour 100 g × poids de ta portion ÷ 100. Céréales à 380 kcal pour 100 g, bol de 40 g : ≈ 150 kcal.</div>`,
    q: ['Biscuits à 400 kcal pour 100 g. Tu en manges 30 g. Combien de kcal ?', ['30 kcal', '120 kcal', '400 kcal', '430 kcal'], 1, '400 × 30 ÷ 100 = 120 kcal.'] },
  { t: 'Juger la qualité : la jauge du réservoir', h: `<p>Le total ne dit pas tout. La jauge note ton petit-déjeuner sur <b>5 points</b> :</p>` +
      T(['1 point si…', 'Ne compte pas'], [['Un <b>féculent</b> : pain, biscottes, céréales, flocons', 'les viennoiseries'], ['Une <b>protéine</b> : lait, yaourt, fromage blanc, œuf, jambon', ''], ['Un <b>fruit entier</b>', 'le jus'], ['De l’<b>eau</b> bue avant de partir', 'le café ou le thé seul'], ['Le <b>bon moment</b> : 1 à 4 h avant l’effort', 'à jeun, ou moins de 30 min avant']]) +
      `<p><b>Malus −1</b> : soda, boisson énergisante, ou plus de 2 produits très sucrés ou gras.</p><p><span class="oc-ok">5 = plein complet</span> · <span class="oc-warn">3-4 = plein partiel</span> · <span class="oc-ko">0-2 = réserve</span></p>
      <div class="oc-ex">L'exemple à 600 kcal n'a que <b>2/5</b> : féculent et bon moment, mais ni protéine, ni fruit entier, ni eau.</div>`,
    q: ['Céréales chocolatées, lait, canette de soda, 2 h avant. La jauge ?', ['0/5', '2/5', '4/5', '5/5'], 1, 'Féculent +1, protéine +1, bon moment +1, malus soda −1 : 2/5.'] },
  { t: 'Le protocole du circuit', h: `<p><b>6 ateliers, 3 par atelier</b>, on tourne. La durée d'effort augmente à chaque tour.</p>` +
      T(['Réglage', 'Valeur'], [['Tour 1 · 2 · 3 · 4', '45 s · 1 min · 1 min 15 · 1 min 30'], ['Changement d’atelier', '30 s'], ['Entre deux tours', '2 min en marchant : on calcule et on boit'], ['Effort visé', '7 à 8 sur l’échelle de Borg (0 à 10)']]) +
      T(['Atelier', 'Repère technique'], [['1 · Kettlebell swing', 'Dos plat, ce sont les hanches qui lancent la charge'], ['2 · Pont fessier', 'Épaules, hanches, genoux alignés en haut, sans cambrer'], ['3 · Gainage', 'Corps aligné, ventre serré, respiration continue. Plus dur : la flèche debout'], ['4 · Pompes entre deux steps', 'Poitrine plus bas que les mains, coudes à 45°'], ['5 · Tirage élastique horizontal', 'Tirer vers les côtes, omoplates serrées, épaules basses'], ['6 · Échelle de rythme', 'Appuis rapides sur l’avant du pied, précision avant vitesse']]) +
      `<p class="oc-cle">Vertige, sueurs froides, tremblements, douleur dans la poitrine : on s'arrête, on s'allonge, on prévient le formateur.</p>`,
    q: ['Sur l’échelle de Borg, à 9 sur 10, je fais quoi ?', ['J’accélère', 'Je ralentis ou je passe en variante facile', 'Je m’arrête définitivement', 'Rien'], 1, 'On vise 7 à 8. À 9, on ralentit ou on passe en variante facile.'] },
  { t: 'Le carburant de l’effort', h: T(['Filière', 'Effort intense', 'Carburant'], [['Anaérobie alactique', 'moins de 10 s', 'réserves immédiates du muscle'], ['Anaérobie lactique', '30 s à 2 min', 'glucose et glycogène'], ['Aérobie', 'plus de 2 à 3 min', 'glucides et lipides, avec l’oxygène']]) +
      `<p>Des efforts de 45 s à 1 min 30 avec seulement 30 s pour changer : <b>l'aérobie et le lactique travaillent ensemble</b>, et la part lactique augmente quand l'effort s'allonge. Ton muscle puise surtout dans tes glucides.</p>
      <p><b>À jeun</b> : on fatigue plus vite, risque de malaise (hypoglycémie). <b>Gros repas juste avant</b> : lourdeur, nausées. <b>Repère</b> : dernier vrai repas environ 3 h avant, et un grand verre d'eau.</p>`,
    q: ['Le dernier vrai repas avant un effort se prend plutôt :', ['10 min avant', 'Environ 3 h avant', 'La veille seulement', 'Pendant l’effort'], 1, 'Environ 3 h avant (1 à 4 h) : le temps de digérer, réservoir rempli.'] },
  { t: 'La dépense : le MET', h: `<p>Le <b>MET</b> (équivalent métabolique) dit combien de fois une activité dépense plus que le repos assis (1 MET).</p>
      <div class="oc-ex"><b>kcal = MET × poids (kg) × durée (h)</b><br>On prend <b>70 kg pour tout le monde</b> : on ne pèse personne, on comprend un ordre de grandeur.<br>Astuce : pour 1 min, <b>kcal ≈ MET × 1,17</b>.</div>` +
      T(['Atelier', 'MET', '45 s', '1 min', '1 min 15', '1 min 30'], ATELIERS.map(a => [a.nom, a.met, ...TOURS.map(([s]) => v1(kcal(a.met, s)))])) +
      `<p>Dans « Mon carnet », tu coches chaque passage : l'application calcule tout, y compris l'échauffement, les changements et les récupérations.</p>`,
    q: ['Un atelier à 8 MET pendant 1 min (kcal ≈ MET × 1,17) :', ['≈ 2 kcal', '≈ 9 kcal', '≈ 16 kcal', '≈ 60 kcal'], 1, '8 × 1,17 ≈ 9 kcal.'] },
  { t: 'Comparer et conclure', h: `<p>Les 4 tours, avec l'échauffement et les récupérations : environ <b>300 kcal</b>. Le petit-déjeuner de l'exemple : environ <b>600 kcal</b>.</p>
      <p class="oc-cle">Le petit-déjeuner n'est pas une dette à « brûler » : c'est le carburant de toute la matinée. Ce qui compte, c'est sa qualité et le moment où on le prend.</p>
      <p><b>Au poste</b>, 8 h au soleil : petit-déjeuner complet, une collation le matin et l'après-midi, déjeuner léger, boire régulièrement sans attendre la soif, urines jaune pâle, se protéger de la chaleur (boire ne suffit pas), ni alcool ni boisson énergisante.</p>` }];

// Calcul guidé du petit-déjeuner : une étape par famille d'aliments, puis l'eau et l'heure
const ETAPES = ['Pains et céréales', 'Viennoiseries', 'À tartiner et à sucrer', 'Produits laitiers, œufs, jambon', 'Fruits et boissons'];
const QUESTIONS = { 'Pains et céréales': 'Du pain, des biscottes, des céréales ?', 'Viennoiseries': 'Une viennoiserie ?', 'À tartiner et à sucrer': 'Du beurre, de la confiture, du sucre ?', 'Produits laitiers, œufs, jambon': 'Du lait, un yaourt, un œuf, du jambon ?', 'Fruits et boissons': 'Un fruit, un jus, une boisson ?' };

const CSS = `.oc-bloc{font-size:.8rem;color:var(--muted)}.oc-cat{margin:14px 0 6px;font-size:.8rem;color:var(--gold);text-transform:uppercase;letter-spacing:.06em}
.oc-cote{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0}.oc-cote button{padding:12px 10px;border-radius:12px;border:2px solid var(--line);background:var(--surface);font:inherit;font-weight:700;cursor:pointer;text-align:left}.oc-cote button small{display:block;font-weight:400;color:var(--muted)}.oc-cote button.on{border-color:var(--gold);background:var(--surface-2)}
.oc-pas{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 10px}.oc-pas button{flex:1 1 30%;min-height:44px;border-radius:10px;border:1px solid var(--line);background:var(--surface);font:inherit;cursor:pointer}.oc-pas button.on{background:var(--gold);color:#fff;border-color:var(--gold);font-weight:700}
.oc-row{display:flex;align-items:center;gap:10px;background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:8px 10px;margin-bottom:6px}
.oc-row .grow{flex:1;min-width:0}.oc-row b{display:block;font-weight:600}.oc-row small{color:var(--muted)}
.oc-n{display:flex;align-items:center;gap:6px}.oc-n button{width:40px;height:40px;border-radius:50%;border:1px solid var(--line);background:var(--surface-2);font-size:1.2rem;cursor:pointer}
.oc-n span{min-width:1.4em;text-align:center;font-weight:700}
.oc-tot{position:sticky;top:0;z-index:2;background:var(--surface-2);border:1px solid var(--line);border-radius:12px;padding:12px 14px;display:flex;gap:16px;flex-wrap:wrap;justify-content:space-between}
.oc-tot div{display:flex;flex-direction:column}.oc-tot b{font-size:1.4rem}.oc-tot small{color:var(--muted)}
.oc-j{border-radius:12px;padding:14px;border:1px solid var(--line);background:var(--surface);margin:10px 0}
.oc-j ul{list-style:none;padding:0;margin:8px 0}.oc-j li{padding:3px 0}.oc-score{font-size:2rem;font-weight:700}
.oc-ok{color:var(--ok)}.oc-warn{color:var(--warn)}.oc-ko{color:var(--ko)}
.oc-q label{display:flex;gap:8px;align-items:center;margin:6px 0}.oc-q select,.oc-q textarea{font:inherit;font-size:16px;padding:8px;border-radius:8px;background:var(--surface-2);color:var(--fg);border:1px solid var(--line);max-width:100%;width:100%}
.oc-t{width:100%;border-collapse:collapse;font-size:.92rem;margin:8px 0}.oc-t th{text-align:left;color:var(--gold);font-weight:600;border-bottom:1px solid var(--line);padding:6px 4px}.oc-t td{border-bottom:1px solid var(--line);padding:6px 4px;vertical-align:top}
.oc-ex{background:var(--surface-2);border-left:4px solid var(--gold);border-radius:8px;padding:10px 12px;margin:10px 0}.oc-cle{color:var(--gold);font-weight:600}
.oc-etape{font-family:var(--pixel);font-size:.72rem;color:var(--gold);letter-spacing:.08em}.oc-dots{display:flex;gap:6px}.oc-dots i{width:22px;height:6px;border-radius:3px;background:var(--line)}.oc-dots i.on{background:var(--gold)}
.oc-mq button.opt-oc{display:block;width:100%;text-align:left;margin:6px 0;padding:10px 12px;border-radius:10px;border:1px solid var(--line);background:var(--surface-2);cursor:pointer}
.oc-mq button.bon{border-color:var(--ok);background:var(--ok-bg)}.oc-mq button.faux{border-color:var(--ko);background:var(--ko-bg)}
.oc-nav{display:flex;gap:10px;justify-content:space-between;flex-wrap:wrap;margin-top:10px}
.oc-l{margin:6px 0;padding-left:18px}.oc-l li{padding:2px 0}
.oc-at{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:10px;margin-bottom:8px;display:grid;grid-template-columns:64px 1fr;gap:4px 10px;align-items:center}
.oc-at .px{width:64px;height:auto;padding:2px;background:linear-gradient(#16224A,#0E1730);border-radius:8px;grid-row:span 2}.oc-at .sanspx{width:64px;height:54px;border-radius:8px;background:var(--surface-2);display:grid;place-items:center;font-weight:700;color:var(--gold);grid-row:span 2}
.oc-at b{font-weight:600;line-height:1.25}.oc-at small{color:var(--muted);display:block}
.oc-tours{grid-column:1/-1;display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.oc-tours button{min-height:44px;border-radius:9px;border:1px solid var(--line);background:var(--surface-2);font:inherit;font-size:.85rem;cursor:pointer;line-height:1.15}.oc-tours button.on{background:var(--ok-bg);border-color:var(--ok);font-weight:700}
.oc-ttour{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}.oc-ttour button{flex:1 1 22%;min-height:44px;border-radius:9px;border:1px dashed var(--gold);background:none;font:inherit;font-size:.85rem;cursor:pointer;color:var(--fg)}
.oc-barre{height:22px;border-radius:6px;background:var(--line);overflow:hidden;margin:4px 0 10px}.oc-barre i{display:block;height:100%;background:var(--gold)}.oc-barre i.dep{background:var(--ok)}
`;

const CLE = 'ssa-carnet-carburant';
const lire = () => { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { return {}; } };

export function renderOutilCarburant(main, quitter) {
  // État : côté (cours/carnet), étape du cours, pas du carnet, réponses, portions, passages[atelier][tour]
  const etat = Object.assign({ cote: 'cours', etape: 0, pas: 'dej', w: 0, rep: {}, q: {}, eau: false, moment: 'bon', passages: {}, change: '', envoi: null, confirmer: false }, lire());
  etat.confirmer = false;
  const sauver = () => { try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch (e) {} };
  if (!document.getElementById('oc-css')) { const s = document.createElement('style'); s.id = 'oc-css'; s.textContent = CSS; document.head.appendChild(s); }
  else document.getElementById('oc-css').textContent = CSS;
  const tous = PORTIONS.flatMap(c => c.items);
  const qte = n => etat.q[n] || 0;
  const totalDej = () => tous.reduce((a, i) => { const k = qte(i.nom); return { kcal: a.kcal + k * i.kcal, g: a.g + k * i.g, p: a.p + k * i.p }; }, { kcal: 0, g: 0, p: 0 });
  const a = l => l.some(n => qte(n) > 0);
  const fait = (n, t) => !!(etat.passages[n] && etat.passages[n][t]);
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
  // Dépense : ateliers cochés + forfaits calculés automatiquement d'après ce qui a été fait
  function depense() {
    let at = 0, nb = 0; const parTour = [0, 0, 0, 0];
    ATELIERS.forEach(x => TOURS.forEach(([s], t) => { if (fait(x.nom, t)) { const k = kcal(x.met, s); at += k; parTour[t] += k; nb++; } }));
    const tours = parTour.filter(k => k > 0).length;
    const fo = nb ? { ech: kcal(4, 8 * 60), chg: nb * kcal(3, 30), rec: Math.max(0, tours - 1) * kcal(3.5, 120), rac: kcal(2.5, 5 * 60) } : { ech: 0, chg: 0, rec: 0, rac: 0 };
    const forf = fo.ech + fo.chg + fo.rec + fo.rac;
    return { at, parTour, nb, tours, fo, forf, total: at + forf };
  }
  // ---------- Le cours ----------
  function vueCours() {
    const n = etat.etape, g = COURS[n], r = etat.rep[n];
    const mq = g.q ? `<div class="oc-mq oc-j"><b>À toi</b><p>${esc(g.q[0])}</p>${g.q[1].map((o, i) => `<button type="button" class="opt-oc ${r !== undefined ? (i === g.q[2] ? 'bon' : i === r ? 'faux' : '') : ''}" data-r="${i}" ${r !== undefined ? 'disabled' : ''}>${esc(o)}</button>`).join('')}
      ${r !== undefined ? `<p class="${r === g.q[2] ? 'oc-ok' : 'oc-ko'}" role="status">${r === g.q[2] ? 'Juste' : 'Pas tout à fait'} : ${esc(g.q[3])}</p>` : ''}</div>` : '';
    return `<div class="oc-etape">Étape ${n + 1} / ${COURS.length}</div><div class="oc-dots" aria-hidden="true">${COURS.map((_, i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</div>
      <h2>${esc(g.t)}</h2><div>${g.h}</div>${mq}
      <div class="oc-nav">${n > 0 ? '<button type="button" class="btn sec" data-a="prec">‹ Précédent</button>' : '<span></span>'}
      ${n < COURS.length - 1 ? '<button type="button" class="btn gold" data-a="suiv">Suivant ›</button>' : '<button type="button" class="btn gold" data-cote="carnet">Ouvrir mon carnet ›</button>'}</div>`;
  }
  // ---------- Mon carnet · 1 Mon petit-déj ----------
  const lignes = items => items.filter(i => qte(i.nom)).map(i => `<li>${esc(i.nom)} : ${qte(i.nom)} × ${i.kcal} = <b>${qte(i.nom) * i.kcal} kcal</b></li>`).join('');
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
  function vueDej() {
    const n = etat.w, t = totalDej(), nb = ETAPES.length + 1;
    const total = `<div class="oc-tot" aria-live="polite"><div><b>${t.kcal}</b><small>kcal</small></div><div><b>${Math.round(t.g)}</b><small>g de glucides</small></div><div><b>${Math.round(t.p)}</b><small>g de protéines</small></div></div>`;
    const nav = (prec, suiv) => `<div class="oc-nav">${prec ? '<button type="button" class="btn sec" data-a="wprec">‹ Retour</button>' : '<span></span>'}${suiv}</div>`;
    const tete = `<div class="oc-etape">Question ${n + 1} / ${nb}</div><div class="oc-dots" aria-hidden="true">${Array.from({ length: nb }, (_, i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</div>`;
    if (n < ETAPES.length) {
      const cat = PORTIONS.find(c => c.cat === ETAPES[n]), l = lignes(cat.items);
      return `${n === 0 ? '<p class="note">Appuie sur <b>+</b> autant de fois que tu as pris la portion. Tu préfères ne pas parler du tien ? Prends un petit-déjeuner que tu connais bien.</p>' : ''}${tete}<h2>${esc(QUESTIONS[cat.cat])}</h2>${total}
        ${cat.items.map(i => `<div class="oc-row"><div class="grow"><b>${esc(i.nom)}</b><small>${esc(i.portion)} · ${i.kcal} kcal</small></div>
          <div class="oc-n"><button type="button" data-m="${esc(i.nom)}" aria-label="Retirer ${esc(i.nom)}">−</button><span>${qte(i.nom)}</span><button type="button" data-p="${esc(i.nom)}" aria-label="Ajouter ${esc(i.nom)}">+</button></div></div>`).join('')}
        ${l ? `<div class="oc-ex"><b>Ton calcul</b><ul class="oc-l">${l}</ul></div>` : ''}
        ${nav(n > 0, '<button type="button" class="btn gold" data-a="wsuiv">Suivant ›</button>')}`;
    }
    return `${tete}<h2>L'eau et l'heure</h2>${total}
      <div class="oc-q oc-j"><label><input type="checkbox" id="oc-eau" ${etat.eau ? 'checked' : ''}> J'ai bu un grand verre d'eau avant de partir</label>
        <p class="note">Le café ou le thé seul ne compte pas comme de l'eau.</p>
        <label for="oc-mom">J'ai mangé :</label><select id="oc-mom">${MOMENTS.map(m => `<option value="${m[0]}" ${m[0] === etat.moment ? 'selected' : ''}>${esc(m[1])}</option>`).join('')}</select></div>
      ${nav(true, '<button type="button" class="btn gold" data-pas="dep">Enregistré · ma dépense ›</button>')}`;
  }
  // ---------- Mon carnet · 2 Ma dépense ----------
  function vueDep() {
    const d = depense();
    return `<div class="oc-tot" aria-live="polite"><div><b>${Math.round(d.total)}</b><small>kcal dépensées</small></div><div><b>${Math.round(d.at)}</b><small>ateliers</small></div><div><b>${Math.round(d.forf)}</b><small>échauffement, changements, récup</small></div></div>
      <p class="note">Après chaque passage, touche la case du tour. Tout est calculé pour toi : MET × ${POIDS} kg × durée.</p>
      <div class="oc-ttour">${TOURS.map(([, l], t) => `<button type="button" data-tt="${t}">Tour ${t + 1} complet</button>`).join('')}</div>
      ${ATELIERS.map((x, i) => `<div class="oc-at">${(x.px && pixelAtelier(x.px)) || `<span class="sanspx">${i + 1}</span>`}<b>${i + 1}. ${esc(x.nom)}</b><small>${esc(x.zone)} · MET ${x.met}</small>
        <div class="oc-tours">${TOURS.map(([s, l], t) => `<button type="button" class="${fait(x.nom, t) ? 'on' : ''}" data-at="${i}" data-t="${t}" aria-pressed="${fait(x.nom, t)}">T${t + 1} · ${l}<br>${fait(x.nom, t) ? '✓ ' : ''}${v1(kcal(x.met, s))} kcal</button>`).join('')}</div></div>`).join('')}
      <div class="oc-j"><b>Le détail du calcul</b><ul class="oc-l">${d.parTour.map((k, t) => k ? `<li>Tour ${t + 1} (${TOURS[t][1]}) : ≈ ${Math.round(k)} kcal</li>` : '').join('') || '<li>Aucun passage coché pour l’instant.</li>'}
        ${d.nb ? `<li>Échauffement 8 min à 4 MET : ≈ ${Math.round(d.fo.ech)} kcal</li><li>${d.nb} changements de 30 s à 3 MET : ≈ ${Math.round(d.fo.chg)} kcal</li><li>${Math.max(0, d.tours - 1)} récupération(s) de 2 min à 3,5 MET : ≈ ${Math.round(d.fo.rec)} kcal</li><li>Retour au calme 5 min à 2,5 MET : ≈ ${Math.round(d.fo.rac)} kcal</li>` : ''}</ul>
        <p class="note">Méthode des MET : marge d'erreur d'environ 25 %. C'est un ordre de grandeur.</p></div>
      <div class="oc-nav"><button type="button" class="btn sec" data-pas="dej">‹ Mon petit-déj</button><button type="button" class="btn gold" data-pas="bilan">Mon bilan ›</button></div>`;
  }
  // ---------- Mon carnet · 3 Mon bilan (comparaison automatique) ----------
  function constats(t, d, j) {
    const c = [];
    if (!t.kcal) c.push('Réservoir vide au départ : sans glucides le matin, l’énergie manque vite pendant le circuit.');
    else if (d.total) c.push(`Ton petit-déjeuner (≈ ${Math.round(t.kcal / 10) * 10} kcal) ${t.kcal >= d.total ? `couvre la séance (≈ ${Math.round(d.total / 10) * 10} kcal)${t.kcal >= 2 * d.total ? ' plus de deux fois' : ''}` : `couvre moins que la séance (≈ ${Math.round(d.total / 10) * 10} kcal) : pense à une collation avant l’effort`}.`);
    if (t.kcal && t.g / POIDS < 1) c.push(`Glucides : ${Math.round(t.g)} g, soit moins de 1 g par kg. C’est le carburant principal du circuit : un féculent ou un fruit de plus aiderait.`);
    if (t.kcal && t.p < 10) c.push(`Protéines : ${Math.round(t.p)} g seulement. Un laitage ou un œuf aide à réparer le muscle après l’effort.`);
    c.push(`Jauge ${j.score}/5 (${j.zone[1].toLowerCase()}) : ${j.score >= 5 ? 'la qualité est là.' : 'la qualité compte plus que le total.'}`);
    return c;
  }
  function vueBilan() {
    const t = totalDej(), d = depense(), j = jauge(), c = constats(t, d, j), sug = suggestions(j), max = Math.max(t.kcal, d.total, 1);
    const bloque = !!etat.envoi;
    return `<h2>Mon bilan</h2>
      <div class="oc-j"><b>Apports et dépense côte à côte</b>
        <p>Mon petit-déjeuner : <b>≈ ${Math.round(t.kcal / 10) * 10} kcal</b></p><div class="oc-barre"><i style="width:${t.kcal / max * 100}%"></i></div>
        <p>Ma dépense sur le circuit : <b>≈ ${Math.round(d.total / 10) * 10} kcal</b></p><div class="oc-barre"><i class="dep" style="width:${d.total / max * 100}%"></i></div>
        <p>Différence : <b>${t.kcal - d.total >= 0 ? '+' : '−'} ${Math.abs(Math.round((t.kcal - d.total) / 10) * 10)} kcal</b></p></div>
      <div class="oc-j"><b>Ma jauge du réservoir</b><div class="oc-score oc-${j.zone[3]}">${j.score}/5 · ${esc(j.zone[1])}</div>
        <ul>${j.pts.map(p => `<li>${p[1] ? '✓' : '○'} ${esc(p[0])}</li>`).join('')}${j.malus ? '<li class="oc-ko">−1 soda, boisson énergisante ou plus de 2 produits très sucrés ou gras</li>' : ''}</ul></div>
      <div class="oc-ex"><b>Mes constats</b><ul class="oc-l">${c.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        ${sug.length ? `<b>Pour remonter ma jauge</b><ul class="oc-l">${sug.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>
      <p class="oc-cle">Le petit-déjeuner n'est pas une dette à « brûler » : c'est le carburant de toute la matinée.</p>
      <div class="oc-q oc-j"><label for="oc-ch"><b>La chose que je change dès demain</b></label><textarea id="oc-ch" rows="3" ${bloque ? 'disabled' : ''} placeholder="Une seule, concrète et réaliste">${esc(etat.change)}</textarea></div>
      <p class="note">${bloque ? `Carnet envoyé à ton formateur le ${new Date(etat.envoi).toLocaleDateString('fr-FR')}.` : 'Ton carnet est enregistré sur ton téléphone à chaque modification. L’envoi au formateur est définitif.'}</p>
      <div class="oc-nav"><button type="button" class="btn sec" data-pas="dep">‹ Ma dépense</button>
        ${bloque ? '<button type="button" class="btn sec" data-a="raz">Nouveau carnet</button>' : `<button type="button" class="btn gold" data-a="${etat.confirmer ? 'envoyer' : 'confirmer'}">${etat.confirmer ? 'Confirmer l’envoi' : 'Envoyer mon carnet à mon formateur'}</button>`}</div>`;
  }
  function texteCarnet() {
    const t = totalDej(), d = depense(), j = jauge();
    const dej = tous.filter(i => qte(i.nom)).map(i => `${qte(i.nom)} × ${i.nom}`).join(', ') || 'rien';
    return `Petit-déj : ${dej} · ${t.kcal} kcal, glucides ${Math.round(t.g)} g, protéines ${Math.round(t.p)} g · eau ${etat.eau ? 'oui' : 'non'} · moment : ${MOMENTS.find(m => m[0] === etat.moment)[1]} · jauge ${j.score}/5`
      + ` | Dépense : ${d.nb} passages sur ${d.tours} tour(s), ateliers ≈ ${Math.round(d.at)} kcal, total ≈ ${Math.round(d.total)} kcal | Différence ≈ ${Math.round(t.kcal - d.total)} kcal | Je change : ${etat.change || '(vide)'}`;
  }
  const PAS = [['dej', '1 · Mon petit-déj'], ['dep', '2 · Ma dépense'], ['bilan', '3 · Mon bilan']];
  function rendu() {
    const t = totalDej(), d = depense();
    main.innerHTML = `<div class="scr"><div class="act-top"><button type="button" class="round" data-a="quitter" aria-label="Quitter l'outil">‹</button><span class="act-titre">Le carburant du surveillant</span></div>
      <span class="oc-bloc">BC6 · 6.3 Hygiène de vie et préparation physique · M13</span>
      <div class="oc-cote" role="tablist"><button type="button" role="tab" class="${etat.cote === 'cours' ? 'on' : ''}" aria-selected="${etat.cote === 'cours'}" data-cote="cours">Le cours<small>Le tuto, pas à pas</small></button>
        <button type="button" role="tab" class="${etat.cote === 'carnet' ? 'on' : ''}" aria-selected="${etat.cote === 'carnet'}" data-cote="carnet">Mon carnet<small>${t.kcal ? t.kcal + ' kcal mangées' : 'Je saisis'} · ${d.total ? Math.round(d.total) + ' kcal dépensées' : 'je calcule'}</small></button></div>
      ${etat.cote === 'cours' ? vueCours() : `<div class="oc-pas">${PAS.map(([k, l]) => `<button type="button" class="${etat.pas === k ? 'on' : ''}" data-pas="${k}">${l}</button>`).join('')}</div>${etat.pas === 'dej' ? vueDej() : etat.pas === 'dep' ? vueDep() : vueBilan()}`}</div>`;
  }
  function clic(e) {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset; let haut = false;
    if (d.a === 'quitter') return quitter();
    if (d.cote) { etat.cote = d.cote; haut = true; }
    else if (d.pas) { etat.pas = d.pas; etat.confirmer = false; haut = true; }
    else if (d.a === 'suiv') { etat.etape = Math.min(COURS.length - 1, etat.etape + 1); haut = true; }
    else if (d.a === 'prec') { etat.etape = Math.max(0, etat.etape - 1); haut = true; }
    else if (d.a === 'wsuiv') { etat.w = Math.min(ETAPES.length, etat.w + 1); haut = true; }
    else if (d.a === 'wprec') { etat.w = Math.max(0, etat.w - 1); haut = true; }
    else if (d.r !== undefined) etat.rep[etat.etape] = +d.r;
    else if (etat.envoi && (d.p || d.m || d.at !== undefined || d.tt !== undefined)) return;
    else if (d.p) etat.q[d.p] = qte(d.p) + 1;
    else if (d.m) etat.q[d.m] = Math.max(0, qte(d.m) - 1);
    else if (d.at !== undefined) { const n = ATELIERS[+d.at].nom; etat.passages[n] = etat.passages[n] || {}; etat.passages[n][d.t] = !etat.passages[n][d.t]; }
    else if (d.tt !== undefined) { const tout = ATELIERS.every(x => fait(x.nom, +d.tt)); ATELIERS.forEach(x => { etat.passages[x.nom] = etat.passages[x.nom] || {}; etat.passages[x.nom][d.tt] = !tout; }); }
    else if (d.a === 'confirmer') etat.confirmer = true;
    else if (d.a === 'envoyer') { suivi.noter('fiche', { lecon: 'carnet-carburant', titre: texteCarnet(), mode: 'carnet carburant' }); etat.envoi = new Date().toISOString(); etat.confirmer = false; }
    else if (d.a === 'raz') { Object.assign(etat, { q: {}, eau: false, moment: 'bon', w: 0, passages: {}, change: '', envoi: null, pas: 'dej' }); haut = true; }
    else return;
    sauver(); const y = window.scrollY; rendu(); window.scrollTo(0, haut ? 0 : y);
  }
  function change(e) {
    const t = e.target;
    if (t.id === 'oc-eau') etat.eau = t.checked;
    else if (t.id === 'oc-mom') etat.moment = t.value;
    else return;
    sauver(); const y = window.scrollY; rendu(); window.scrollTo(0, y);
  }
  // Le texte « ce que je change » s'enregistre sans redessiner (le curseur reste en place)
  function saisie(e) { if (e.target.id === 'oc-ch') { etat.change = e.target.value; sauver(); } }
  rendu();
  // Écouteurs posés après le clic d'ouverture (sinon il remonte jusqu'ici)
  const tm = setTimeout(() => { main.addEventListener('click', clic); main.addEventListener('change', change); main.addEventListener('input', saisie); }, 0);
  return () => { clearTimeout(tm); main.removeEventListener('click', clic); main.removeEventListener('change', change); main.removeEventListener('input', saisie); };
}
