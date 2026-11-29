// Icônes voxel dessinées en SVG (projection isométrique), même direction artistique que les scènes 3D
const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16); const c = [n >> 16, n >> 8 & 255, n & 255].map(v => Math.min(255, Math.round(v * f)));
  return '#' + ((1 << 24) | (c[0] << 16) | (c[1] << 8) | c[2]).toString(16).slice(1); };
const MODELS = {
  bouee() { const v = []; for (let x = 0; x < 6; x++) for (let z = 0; z < 6; z++) { const dx = x - 2.5, dz = z - 2.5, d = Math.hypot(dx, dz);
    if (d < 3.1 && d > 1.3) { const c = dx * dz > 0 ? '#F2F2F2' : '#E2574C'; v.push([x, 0, z, c], [x, 1, z, c]); } } return v; },
  haltere() { const v = []; for (let x = 0; x < 9; x++) v.push([x, 1, 1, '#9AA3B5']);
    for (const px of [1, 2, 6, 7]) for (let y = 0; y < 3; y++) for (let z = 0; z < 3; z++) v.push([px, y, z, px === 1 || px === 7 ? '#1F3864' : '#2E4F86']); return v; },
  trousse() { const v = []; for (let x = 0; x < 5; x++) for (let y = 0; y < 3; y++) for (let z = 0; z < 4; z++) {
    let c = '#F4F4F6'; if (y === 2 && ((x === 2) || ((z === 1 || z === 2) && x >= 1 && x <= 3))) c = '#2FB36B'; v.push([x, y, z, c]); }
    v.push([1, 3, 1, '#C9CED8'], [2, 3, 1, '#C9CED8'], [3, 3, 1, '#C9CED8']); return v; },
  chrono() { const v = []; for (let x = 0; x < 7; x++) for (let z = 0; z < 7; z++) { const d = Math.hypot(x - 3, z - 3); if (d < 3.4) {
    v.push([x, 0, z, '#1F3864']); let c = d > 2.4 ? '#1F3864' : '#F7F7F9'; if ((x === 3 && z >= 1 && z <= 3) || (z === 3 && x >= 3 && x <= 5)) c = '#D9604E'; v.push([x, 1, z, c]); } }
    v.push([3, 1, -1, '#C9A84C'], [3, 2, -1, '#C9A84C'], [3, 1, -2, '#C9A84C']); return v; },
  cube3d() { const v = []; for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) for (let z = 0; z < 3; z++) v.push([x, y, z, (x + y + z) % 2 ? '#4F86C9' : '#C9A84C']); return v; }
};
export function voxelSVG(nom) {
  const S = 10, C = 0.866, P = (x, y, z) => [(x - z) * S * C, (x + z) * S * 0.5 - y * S];
  const vox = MODELS[nom]().sort((a, b) => (a[0] + a[2] + a[1]) - (b[0] + b[2] + b[1]));
  let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9, out = '';
  const poly = (pts, f) => { pts.forEach(([x, y]) => { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); });
    return `<polygon points="${pts.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ')}" fill="${f}" stroke="${f}" stroke-width=".6"/>`; };
  for (const [x, y, z, c] of vox) {
    out += poly([P(x, y + 1, z), P(x + 1, y + 1, z), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)], shade(c, 1.12));
    out += poly([P(x + 1, y, z), P(x + 1, y + 1, z), P(x + 1, y + 1, z + 1), P(x + 1, y, z + 1)], shade(c, .82));
    out += poly([P(x, y, z + 1), P(x + 1, y, z + 1), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)], shade(c, .66));
  }
  return `<svg viewBox="${minX - 2} ${minY - 2} ${maxX - minX + 4} ${maxY - minY + 4}" aria-hidden="true">${out}</svg>`;
}
export const ICO = {
  accueil: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 11l9-7 9 7v9h-6v-6H9v6H3z"/></svg>',
  modules: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>',
  progression: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  reglages: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>'
};
