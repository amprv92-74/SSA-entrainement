// Scène « bassin » : diorama voxel coupé sur deux côtés. Construit les objets ; les textes pédagogiques sont dans data/questions.
export function construireBassin(m) {
  const { T, pivot, box } = m;
  const W = 16, D = 12, world = new T.Group(); world.position.set(-W / 2, 0, -D / 2); pivot.add(world);
  // Socle
  box(world, -1, -3.2, -1, W + 1, 2.2, D + 1, '#3B2F2A'); box(world, -1, -1, -1, W + 1, .15, D + 1, '#4A3A32');
  // Plage carrelée
  const PX0 = 3, PX1 = 13, PZ0 = 3, PZ1 = 9;
  for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) { if (x >= PX0 && x < PX1 && z >= PZ0 && z < PZ1) continue; box(world, x, -1, z, 1, 1, 1, (x + z) % 2 ? '#E7ECF3' : '#D3DCE8'); }
  // Bassin
  box(world, PX0, -1, PZ0, PX1 - PX0, .2, PZ1 - PZ0, '#9CC7EE');
  box(world, PX0, -.8, PZ0, PX1 - PX0, .6, PZ1 - PZ0, '#3E8EDB', .72);
  for (let x = PX0; x < PX1; x++) box(world, x + .2, -.22, 5.9, .6, .12, .2, x % 2 ? '#D9604E' : '#F4F4F6');
  // Murs coupés avec frise or
  for (let x = -1; x < W; x++) { box(world, x, 0, -1, 1, 4, 1, x % 3 === 0 ? '#2E4F86' : '#2A4A80'); box(world, x, 4, -1, 1, .5, 1, '#C9A84C'); }
  for (let z = 0; z < D; z++) { box(world, -1, 0, z, 1, 4, 1, z % 3 === 0 ? '#2E4F86' : '#2A4A80'); box(world, -1, 4, z, 1, .5, 1, '#C9A84C'); }
  box(world, 7, 2.2, -.15, 1.4, 1.4, .2, '#F4F4F6'); box(world, 7.6, 2.7, 0, .15, .6, .1, '#1F3864');
  box(world, -.15, 1.8, 4, .2, 1.2, 2.6, '#F4F4F6'); box(world, -.05, 2.2, 4.3, .1, .4, 2, '#4F86C9');
  // Armoire de secours (décor)
  box(world, 13, 0, -.1, 2.2, 2.6, .9, '#F4F4F6'); box(world, 13.8, 1.4, .8, .6, .2, .08, '#2FB36B'); box(world, 14, 1.2, .8, .2, .6, .08, '#2FB36B');

  const cibles = {};
  const obj = id => { const g = new T.Group(); g.userData.id = id; world.add(g); cibles[id] = g; return g; };
  const perso = (g, x, z, y0, peau, tenue, h) => {
    box(g, x, y0, z, .35, h * .45, .35, tenue); box(g, x + .4, y0, z, .35, h * .45, .35, tenue);
    box(g, x - .05, y0 + h * .45, z - .05, .85, h * .4, .45, tenue); box(g, x + .12, y0 + h * .85, z, .5, .5, .4, peau);
  };
  const sv = obj('surveillant');
  for (const [dx, dz] of [[0, 0], [1.2, 0], [0, 1.2], [1.2, 1.2]]) box(sv, 13.6 + dx, 0, 9.6 + dz, .2, 2.2, .2, '#F4F4F6');
  box(sv, 13.5, 2.2, 9.5, 1.6, .25, 1.6, '#C9A84C'); box(sv, 14.9, 2.4, 9.5, .2, 1, 1.6, '#C9A84C'); perso(sv, 13.9, 10, 2.45, '#E0A97E', '#D9604E', 1.5);
  const sac = obj('sac'); box(sac, 13.3, 0, 1.1, 1.4, .8, .8, '#7A4E9C'); box(sac, 13.6, .8, 1.3, .8, .25, .2, '#5E3A7A');
  const bo = obj('bouee'); box(bo, 1.6, 0, -.1, .3, 2.4, .3, '#9AA3B5');
  for (const [x, y, c] of [[1, 1.6, '#E2574C'], [2, 1.6, '#F2F2F2'], [1, 2.6, '#F2F2F2'], [2, 2.6, '#E2574C'], [.8, 2.1, '#E2574C'], [2.4, 2.1, '#F2F2F2']]) box(bo, x, y, .25, .6, .5, .3, c);
  const nd = obj('difficulte'); box(nd, 10.2, -.6, 4, .6, .75, .45, '#E0A97E'); box(nd, 9.9, -.1, 4.1, .2, 1, .2, '#E0A97E'); box(nd, 10.9, -.1, 4.1, .2, 1, .2, '#E0A97E'); box(nd, 10.2, -.4, 3.95, .6, .2, .5, '#2B2B2B');
  const nl = obj('nageur'); box(nl, 5, -.35, 7, 1.8, .3, .5, '#E0A97E'); box(nl, 6.8, -.3, 7.05, .45, .4, .4, '#F2C94C'); box(nl, 4.4, -.3, 6.8, .6, .15, .15, '#E0A97E'); box(nl, 4.4, -.3, 7.5, .6, .15, .15, '#E0A97E');
  const en = obj('enfant'); const eg = new T.Group(); en.add(eg); perso(eg, 0, 0, 0, '#B9825E', '#4F86C9', 1.15); eg.position.set(6, 0, 10.3); eg.rotation.z = -.28;
  box(en, 5.2, 0, 10.6, .3, .06, .3, '#BFD9F2'); box(en, 4.7, 0, 10.2, .4, .06, .3, '#BFD9F2');
  const ad = obj('banc'); box(ad, 4, 0, 0, 3, .6, .8, '#C9A84C'); perso(ad, 5, .2, .6, '#8D5A3B', '#2FB36B', 1.1);
  return cibles;
}
export const SCENES = { bassin: construireBassin };
