// Ateliers du circuit en pixel art : un personnage tracé pixel par pixel, deux positions qui alternent (début / fin du mouvement).
// Grille 24 × 20, sol en bas. Chaque pose = articulations ; les membres sont tracés par segments (algorithme de Bresenham).
const COUL = { maillot: '#4F86C9', corps: '#E9EEF8', arriere: '#7F90B3', tete: '#F2C9A0', cheveux: '#3A2A1E', or: '#C9A84C', elas: '#E9C46A', ballon: '#D9604E', tapis: '#4F86C9', sol: '#2B3858' };

function ligne(px, a, b, c) {
  let [x0, y0] = a; const [x1, y1] = b; const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
  for (;;) { px.set(`${x0},${y0}`, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
}
function bloc(px, x, y, w, h, c) { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) px.set(`${x + i},${y + j}`, c); }

// p = { H tête, S épaules, P bassin, K1 F1 jambe avant, K2 F2 jambe arrière, E1 M1 bras avant, E2 M2 bras arrière, extra: [...] }
function pose(p, decor) {
  const px = new Map();
  bloc(px, 0, 19, 24, 1, COUL.sol);
  (decor || []).forEach(d => d(px));
  const arr = COUL.arriere, c = COUL.corps;
  // Épaisseur 2 pour le tronc et les cuisses, 1 pour le reste ; un pixel de pied vers l'avant
  const epais = (a, b, col) => { ligne(px, a, b, col); ligne(px, [a[0] + 1, a[1]], [b[0] + 1, b[1]], col); };
  const pied = (F, col) => { if (F[1] >= 17) px.set(`${F[0] + 1},${F[1]}`, col); };
  if (p.K2) { epais(p.P, p.K2, arr); ligne(px, p.K2, p.F2, arr); pied(p.F2, arr); }
  if (p.E2) { ligne(px, p.S, p.E2, arr); ligne(px, p.E2, p.M2, arr); }
  epais(p.S, p.P, COUL.maillot);
  if (p.K1) { epais(p.P, p.K1, c); ligne(px, p.K1, p.F1, c); pied(p.F1, c); }
  if (p.E1) { ligne(px, p.S, p.E1, c); ligne(px, p.E1, p.M1, c); }
  const [hx, hy] = p.H; bloc(px, hx - 1, hy - 1, 3, 3, COUL.tete); bloc(px, hx - 1, hy - 2, 3, 1, COUL.cheveux);
  (p.extra || []).forEach(d => d(px));
  return px;
}
const kb = (x, y) => px => { bloc(px, x, y, 3, 2, COUL.or); px.set(`${x + 1},${y - 1}`, COUL.or); };
const halt = (x, y) => px => { bloc(px, x - 1, y, 3, 1, COUL.or); px.set(`${x - 1},${y - 1}`, COUL.or); px.set(`${x + 1},${y - 1}`, COUL.or); };
const ballon = (x, y) => px => bloc(px, x, y, 3, 3, COUL.ballon);
const tapis = (x0, x1) => px => bloc(px, x0, 18, x1 - x0, 1, COUL.tapis);
const elas = (a, b) => px => ligne(px, a, b, COUL.elas);
const poteau = px => bloc(px, 22, 4, 1, 15, COUL.arriere);

const DEBOUT = { H: [12, 3], S: [12, 6], P: [12, 11], K1: [12, 15], F1: [12, 18], K2: [11, 15], F2: [11, 18] };
export const SPRITES = {
  'Squat gobelet': [
    pose({ ...DEBOUT, E1: [13, 8], M1: [14, 7], extra: [kb(13, 7)] }),
    pose({ H: [13, 7], S: [12, 10], P: [8, 13], K1: [13, 14], F1: [12, 18], K2: [12, 15], F2: [11, 18], E1: [14, 12], M1: [14, 11], extra: [kb(14, 10)] })],
  'Tirage horizontal': [
    pose({ ...DEBOUT, E1: [16, 9], M1: [19, 9], E2: [15, 9], M2: [18, 9], extra: [elas([19, 9], [22, 9])] }, [poteau]),
    pose({ ...DEBOUT, E1: [8, 9], M1: [12, 9], E2: [9, 9], M2: [12, 9], extra: [elas([12, 9], [22, 9])] }, [poteau])],
  'Planche': [
    pose({ H: [4, 13], S: [6, 15], P: [13, 15], K1: [17, 16], F1: [20, 17], E1: [6, 17], M1: [9, 17] }, [tapis(1, 23)]),
    pose({ H: [4, 13], S: [6, 15], P: [13, 15], K1: [17, 16], F1: [20, 17], E1: [6, 17], M1: [9, 17], E2: [4, 15], M2: [1, 14] }, [tapis(1, 23)])],
  'Kettlebell swing': [
    pose({ H: [16, 8], S: [14, 10], P: [9, 11], K1: [11, 15], F1: [11, 18], K2: [10, 15], F2: [10, 18], E1: [14, 13], M1: [13, 15], extra: [kb(12, 16)] }),
    pose({ ...DEBOUT, E1: [15, 7], M1: [18, 7], extra: [kb(18, 6)] })],
  "Écarté d'élastique": [
    pose({ H: [12, 3], S: [12, 6], P: [12, 11], K1: [13, 15], F1: [14, 18], K2: [11, 15], F2: [10, 18], E1: [14, 7], M1: [13, 7], E2: [10, 7], M2: [11, 7], extra: [elas([11, 7], [13, 7])] }),
    pose({ H: [12, 3], S: [12, 6], P: [12, 11], K1: [13, 15], F1: [14, 18], K2: [11, 15], F2: [10, 18], E1: [16, 7], M1: [19, 7], E2: [8, 7], M2: [5, 7], extra: [elas([5, 7], [19, 7])] })],
  'Rotations assises (russian twist)': [
    pose({ H: [13, 9], S: [12, 12], P: [9, 17], K1: [15, 14], F1: [19, 15], E1: [10, 14], M1: [8, 14], extra: [ballon(6, 13)] }, [tapis(3, 22)]),
    pose({ H: [13, 9], S: [12, 12], P: [9, 17], K1: [15, 14], F1: [19, 15], E1: [15, 13], M1: [17, 13], extra: [ballon(17, 12)] }, [tapis(3, 22)])],
  'Fentes alternées': [
    pose({ ...DEBOUT, E1: [12, 10], M1: [12, 13], extra: [halt(12, 14)] }),
    pose({ H: [12, 6], S: [12, 9], P: [12, 13], K1: [16, 14], F1: [16, 18], K2: [9, 18], F2: [6, 18], E1: [12, 12], M1: [12, 15], extra: [halt(12, 16)] })],
  'Rowing un bras': [
    pose({ H: [18, 7], S: [15, 9], P: [9, 12], K1: [14, 15], F1: [15, 18], K2: [7, 15], F2: [4, 18], E2: [13, 12], M2: [12, 13], E1: [15, 12], M1: [15, 15], extra: [halt(15, 16)] }),
    pose({ H: [18, 7], S: [15, 9], P: [9, 12], K1: [14, 15], F1: [15, 18], K2: [7, 15], F2: [4, 18], E2: [13, 12], M2: [12, 13], E1: [11, 9], M1: [13, 11], extra: [halt(13, 12)] })]
};

const svgFrame = (px, cls) => `<g class="${cls}">${[...px].map(([k, c]) => { const [x, y] = k.split(','); return `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${c}"/>`; }).join('')}</g>`;
export function pixelAtelier(nom) {
  const s = SPRITES[nom]; if (!s) return '';
  return `<svg class="px" viewBox="0 0 24 20" shape-rendering="crispEdges" role="img" aria-label="${nom} : début et fin du mouvement">${svgFrame(s[0], 'px-a')}${svgFrame(s[1], 'px-b')}</svg>`;
}
