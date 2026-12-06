// Ateliers du circuit en illustration vectorielle : un personnage aux membres arrondis qui passe en douceur
// de la position de départ à la position d'arrivée (animation SVG). Repère 24 × 20, sol en bas.
// Chaque pose donne les articulations : H tête, S épaules, P bassin, K1/F1 jambe avant, K2/F2 jambe arrière,
// E1/M1 bras avant (coude, main), E2/M2 bras arrière. Le matériel suit la main avant (ou les deux mains).
const C = { maillot: '#4F86C9', short: '#1F3864', peau: '#F2C9A0', cheveux: '#3A2A1E', avant: '#F3F5FA', arriere: '#9AA8C6',
  or: '#C9A84C', elas: '#E9C46A', ballon: '#D9604E', tapis: '#3E6FAE', sol: '#2B3858', poteau: '#7F90B3' };

const DEBOUT = (x = 12) => ({ H: [x, 3.2], S: [x, 6.2], P: [x, 11], K1: [x + 0.4, 15], F1: [x + 0.2, 18.6], K2: [x - 0.4, 15], F2: [x - 0.6, 18.6] });
const POSES = {
  'Squat gobelet': { mat: 'kb', A: { ...DEBOUT(11.5), E1: [13.2, 8.6], M1: [13.4, 7.4], E2: [12.8, 8.8], M2: [13, 7.6] },
    B: { H: [13.2, 7.6], S: [12.4, 10.2], P: [8.6, 13.6], K1: [13, 13.8], F1: [11.8, 18.6], K2: [12.4, 14.2], F2: [11.2, 18.6], E1: [13.8, 12], M1: [14, 10.8], E2: [13.4, 12.2], M2: [13.6, 11] } },
  'Tirage horizontal': { mat: 'elas-poteau', A: { ...DEBOUT(10), E1: [13, 7.6], M1: [16, 7.8], E2: [12.6, 7.8], M2: [15.6, 8] },
    B: { ...DEBOUT(10), E1: [7.6, 8], M1: [10.6, 7.8], E2: [8, 8.2], M2: [11, 8] } },
  'Planche': { mat: 'tapis', A: { H: [3.6, 13.4], S: [6, 14.8], P: [13, 15.3], K1: [16.5, 16.3], F1: [20, 17.4], K2: [16.5, 16.5], F2: [20, 17.6], E1: [6, 17.6], M1: [8.6, 17.6], E2: [6.4, 17.6], M2: [9, 17.6] },
    B: { H: [3.6, 13.4], S: [6, 14.8], P: [13, 15.3], K1: [16.5, 16.3], F1: [20, 17.4], K2: [16.5, 16.5], F2: [20, 17.6], E1: [6, 17.6], M1: [8.6, 17.6], E2: [4, 14.6], M2: [1.4, 14.2] } },
  'Kettlebell swing': { mat: 'kb-bas', A: { H: [15.6, 8.4], S: [13.8, 10], P: [9, 11], K1: [10.6, 15], F1: [10.4, 18.6], K2: [10, 15], F2: [9.8, 18.6], E1: [13.2, 12.8], M1: [12.4, 15.2], E2: [13.4, 12.9], M2: [12.6, 15.3] },
    B: { ...DEBOUT(11), E1: [14, 6.8], M1: [17, 6.4], E2: [14, 7], M2: [17, 6.6] } },
  "Écarté d'élastique": { mat: 'elas-mains', A: { H: [12, 3.2], S: [12, 6.2], P: [12, 11], K1: [13, 15], F1: [13.6, 18.6], K2: [11, 15], F2: [10.4, 18.6], E1: [14.2, 7.8], M1: [12.9, 7.2], E2: [9.8, 7.8], M2: [11.1, 7.2] },
    B: { H: [12, 3.2], S: [12, 6.2], P: [12, 11], K1: [13, 15], F1: [13.6, 18.6], K2: [11, 15], F2: [10.4, 18.6], E1: [15.6, 6.8], M1: [19, 6.8], E2: [8.4, 6.8], M2: [5, 6.8] } },
  'Rotations assises (russian twist)': { mat: 'ballon-tapis', A: { H: [12.6, 9], S: [11.8, 11.6], P: [9, 16.4], K1: [14, 13.6], F1: [18.2, 15], K2: [13.6, 14], F2: [17.8, 15.4], E1: [11.4, 14], M1: [8.6, 13.6], E2: [11.8, 14.2], M2: [9, 13.8] },
    B: { H: [12.6, 9], S: [11.8, 11.6], P: [9, 16.4], K1: [14, 13.6], F1: [18.2, 15], K2: [13.6, 14], F2: [17.8, 15.4], E1: [14, 13], M1: [16.6, 12.6], E2: [14.2, 13.2], M2: [16.8, 12.8] } },
  'Fentes alternées': { mat: 'halteres', A: { ...DEBOUT(12), E1: [12.4, 8.8], M1: [12.6, 11.6], E2: [11.6, 8.8], M2: [11.4, 11.6] },
    B: { H: [12, 6], S: [12, 9], P: [12, 13.6], K1: [16, 13.8], F1: [16, 18.6], K2: [9, 18.2], F2: [6.4, 18.6], E1: [12.4, 11.6], M1: [12.6, 14.4], E2: [11.6, 11.6], M2: [11.4, 14.4] } },
  'Rowing un bras': { mat: 'haltere', A: { H: [17.4, 7.4], S: [15, 9], P: [9, 11.6], K1: [14, 14.6], F1: [14.6, 18.6], K2: [7, 15.2], F2: [4.6, 18.6], E2: [13.6, 11.6], M2: [12.8, 13.2], E1: [15, 11.8], M1: [15, 14.8] },
    B: { H: [17.4, 7.4], S: [15, 9], P: [9, 11.6], K1: [14, 14.6], F1: [14.6, 18.6], K2: [7, 15.2], F2: [4.6, 18.6], E2: [13.6, 11.6], M2: [12.8, 13.2], E1: [11.4, 8.6], M1: [12.8, 11.2] } },
  // Circuit du 7/12 (groupe 75)
  'Pont fessier': { mat: 'tapis', A: { H: [3.4, 16.4], S: [6.2, 17], P: [12, 17.3], K1: [15.4, 13.4], F1: [17.6, 18.3], K2: [15.1, 13.6], F2: [17.2, 18.3], E1: [8.8, 17.7], M1: [11.2, 17.8], E2: [8.6, 17.7], M2: [11, 17.8] },
    B: { H: [3.4, 16.4], S: [6.2, 16.9], P: [12, 13.4], K1: [16.2, 12.2], F1: [17.6, 18.3], K2: [15.9, 12.4], F2: [17.2, 18.3], E1: [8.8, 17.7], M1: [11.2, 17.8], E2: [8.6, 17.7], M2: [11, 17.8] } },
  'Pompes entre deux steps': { mat: 'step', A: { H: [19.4, 9.6], S: [17.2, 11], P: [10.6, 14.6], K1: [6.8, 16.6], F1: [3, 18.3], K2: [6.6, 16.8], F2: [2.8, 18.3], E1: [17.8, 13.6], M1: [18.2, 16], E2: [17.4, 13.6], M2: [17.8, 16] },
    B: { H: [19.6, 14.6], S: [17, 15.8], P: [10.2, 16.9], K1: [6.6, 17.6], F1: [3, 18.3], K2: [6.4, 17.7], F2: [2.8, 18.3], E1: [15.2, 14], M1: [18.2, 16], E2: [14.8, 14.2], M2: [17.8, 16] } },
  'Échelle de rythme': { mat: 'echelle', A: { H: [12.4, 3.4], S: [12.2, 6.4], P: [11.8, 11], K1: [14, 13.4], F1: [13.4, 16.8], K2: [11.4, 15], F2: [11, 18.6], E1: [10.6, 8.6], M1: [9.6, 10.8], E2: [13.6, 8.6], M2: [15.2, 7.4] },
    B: { H: [12.4, 3.4], S: [12.2, 6.4], P: [11.8, 11], K1: [12.4, 15], F1: [12.6, 18.6], K2: [13.6, 13.4], F2: [13, 16.8], E1: [13.6, 8.6], M1: [15.2, 7.4], E2: [10.6, 8.6], M2: [9.6, 10.8] } }
};
POSES['Gainage'] = { mat: 'tapis', A: POSES['Planche'].A, B: { ...POSES['Planche'].A, P: [13, 14.9], H: [3.6, 13.2] } };
POSES['Tirage élastique horizontal'] = POSES['Tirage horizontal'];

const DUR = '1.8s';
const f = n => n.toFixed(2);
// Valeur fixe si identique dans les deux poses, sinon animation aller-retour avec accélération douce
function attr(nom, a, b, anim) {
  if (!anim || a === b) return ` ${nom}="${f(a)}"`;
  return ` ${nom}="${f(a)}"`;
}
function anims(pairs, anim) {
  if (!anim) return '';
  return pairs.filter(([, a, b]) => a !== b).map(([n, a, b]) => `<animate attributeName="${n}" values="${f(a)};${f(b)};${f(a)}" keyTimes="0;0.5;1" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" dur="${DUR}" repeatCount="indefinite"/>`).join('');
}
function seg(A, B, j1, j2, couleur, ep, anim) {
  const [a1, b1] = [A[j1], B[j1]], [a2, b2] = [A[j2], B[j2]];
  return `<line${attr('x1', a1[0], b1[0])}${attr('y1', a1[1], b1[1])}${attr('x2', a2[0], b2[0])}${attr('y2', a2[1], b2[1])} stroke="${couleur}" stroke-width="${ep}" stroke-linecap="round">` +
    anims([['x1', a1[0], b1[0]], ['y1', a1[1], b1[1]], ['x2', a2[0], b2[0]], ['y2', a2[1], b2[1]]], anim) + '</line>';
}
// Groupe déplacé avec une articulation (tête, matériel)
function suit(A, B, j, contenu, anim, dx = 0, dy = 0) {
  const a = A[j], b = B[j];
  const t = (p) => `${f(p[0] + dx)} ${f(p[1] + dy)}`;
  const am = anim && (a[0] !== b[0] || a[1] !== b[1]) ? `<animateTransform attributeName="transform" type="translate" values="${t(a)};${t(b)};${t(a)}" keyTimes="0;0.5;1" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" dur="${DUR}" repeatCount="indefinite"/>` : '';
  return `<g transform="translate(${t(a)})">${contenu}${am}</g>`;
}
const KB = `<path d="M-0.7 -0.2 Q0 -1.5 0.7 -0.2" fill="none" stroke="${C.or}" stroke-width=".45"/><circle cx="0" cy="0.8" r="1.1" fill="${C.or}"/>`;
const HALT = `<rect x="-1.3" y="-0.18" width="2.6" height="0.36" rx="0.18" fill="${C.or}"/><rect x="-1.5" y="-0.6" width="0.6" height="1.2" rx="0.2" fill="${C.or}"/><rect x="0.9" y="-0.6" width="0.6" height="1.2" rx="0.2" fill="${C.or}"/>`;
const BALLON = `<circle r="1.3" fill="${C.ballon}"/><path d="M-1.2 0 H1.2" stroke="#9E3B2E" stroke-width=".2"/>`;
const TETE = `<circle r="1.55" fill="${C.peau}"/><path d="M-1.55 -0.1 A1.55 1.55 0 0 1 1.55 -0.1 Q0.2 -0.9 -1.55 -0.1Z" fill="${C.cheveux}"/>`;

export function pixelAtelier(nom) {
  const p = POSES[nom]; if (!p) return '';
  const anim = document.documentElement.dataset.mouvement !== 'reduit';
  const { A, B, mat } = p;
  let decor = `<rect x="0" y="18.9" width="24" height="1.1" fill="${C.sol}"/>`;
  if (mat.includes('tapis')) decor += `<rect x="1" y="18.2" width="22" height="0.8" rx="0.4" fill="${C.tapis}"/>`;
  if (mat === 'elas-poteau') decor += `<rect x="21" y="3" width="1" height="16" rx="0.5" fill="${C.poteau}"/>`;
  if (mat === 'step') decor += `<rect x="15.4" y="16.3" width="5.6" height="2.6" rx="0.5" fill="${C.poteau}"/><rect x="15.4" y="16.3" width="5.6" height="0.6" rx="0.3" fill="${C.or}"/>`;
  if (mat === 'echelle') decor += `<rect x="2" y="18.3" width="20" height="0.35" fill="${C.or}"/>` + [3, 7, 11, 15, 19].map(x => `<rect x="${x}" y="17.9" width="0.5" height="1" rx="0.2" fill="${C.or}"/>`).join('');
  let back = seg(A, B, 'P', 'K2', C.short, 1.9, anim) + seg(A, B, 'K2', 'F2', C.arriere, 1.3, anim) +
    seg(A, B, 'S', 'E2', C.arriere, 1.1, anim) + seg(A, B, 'E2', 'M2', C.arriere, 1, anim);
  let front = seg(A, B, 'S', 'P', C.maillot, 3, anim) + seg(A, B, 'P', 'K1', C.short, 2, anim) + seg(A, B, 'K1', 'F1', C.avant, 1.4, anim) +
    seg(A, B, 'S', 'E1', C.avant, 1.2, anim) + seg(A, B, 'E1', 'M1', C.avant, 1.1, anim) + suit(A, B, 'H', TETE, anim);
  let equip = '';
  if (mat === 'kb') equip = suit(A, B, 'M1', KB, anim, 0.2, 0.2);
  if (mat === 'kb-bas') equip = suit(A, B, 'M1', KB, anim, 0, 0.3);
  if (mat === 'haltere') equip = suit(A, B, 'M1', HALT, anim, 0, 0.4);
  if (mat === 'halteres') equip = suit(A, B, 'M1', HALT, anim, 0, 0.5) + suit(A, B, 'M2', HALT, anim, 0, 0.5);
  if (mat.startsWith('ballon')) equip = suit(A, B, 'M1', BALLON, anim, 0, -0.3);
  if (mat === 'elas-poteau') equip = `<line x1="${f(A.M1[0])}" y1="${f(A.M1[1])}" x2="21" y2="7.9" stroke="${C.elas}" stroke-width=".45" stroke-linecap="round">${anims([['x1', A.M1[0], B.M1[0]], ['y1', A.M1[1], B.M1[1]]], anim)}</line>`;
  if (mat === 'elas-mains') equip = `<line x1="${f(A.M1[0])}" y1="${f(A.M1[1])}" x2="${f(A.M2[0])}" y2="${f(A.M2[1])}" stroke="${C.elas}" stroke-width=".45" stroke-linecap="round">${anims([['x1', A.M1[0], B.M1[0]], ['x2', A.M2[0], B.M2[0]], ['y1', A.M1[1], B.M1[1]], ['y2', A.M2[1], B.M2[1]]], anim)}</line>`;
  return `<svg class="px" viewBox="0 0 24 20" role="img" aria-label="${nom} : du départ à l'arrivée du mouvement">${decor}${back}${equip}${front}</svg>`;
}
export const SPRITES = POSES;
