// Schémas explicatifs en 3D isométrique (SVG statique, sans animation : léger en mémoire).
// Chaque schéma = des blocs (x, y, z, largeur, profondeur, hauteur, couleur) + des étiquettes reliées à un point du décor.
const C = { navy: '#0A3496', bleu: '#1B57D4', teal: '#2DC4B2', orange: '#E8941A', ciel: '#7CC8F0', gris: '#C9D3E6', rouge: '#C2382B', vert: '#0E8A5F', sable: '#F2D7A6' };
const K = 0.866;
const teinte = (hex, f) => { const n = parseInt(hex.slice(1), 16), c = [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f))); return '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''); };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

function dessiner(def) {
  const s = def.echelle || 14, P = (x, y, z) => [(x - y) * K * s, (x + y) * 0.5 * s - z * s];
  const pts = [], out = [];
  const poly = (ps, fill, extra = '') => { ps.forEach(p => pts.push(p)); return `<polygon points="${ps.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}" fill="${fill}" ${extra}/>`; };
  const blocs = [...(def.blocs || [])].sort((a, b) => (a.n ?? a.x + a.y + (a.z || 0)) - (b.n ?? b.x + b.y + (b.z || 0)));
  for (const b of blocs) {
    const { x, y, w, d, h } = b, z = b.z || 0, col = C[b.c] || b.c, op = b.verre ? ' fill-opacity=".35" stroke-dasharray="3 2"' : '';
    const st = `stroke="${teinte(col, -0.35)}" stroke-width=".8" stroke-linejoin="round"${op}`;
    out.push(poly([P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)], teinte(col, -0.12), st));
    out.push(poly([P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)], teinte(col, -0.28), st));
    out.push(poly([P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)], teinte(col, 0.18), st));
    if (b.t) { const [cx, cy] = P(x + w / 2, y + d / 2, z + h); out.push(`<text x="${cx.toFixed(1)}" y="${(cy + 3.5).toFixed(1)}" class="iso-dessus" fill="${b.encre || '#fff'}">${esc(b.t)}</text>`); }
  }
  for (const f of def.fleches || []) {
    const [a, b] = [P(...f.de), P(...f.a)]; pts.push(a, b);
    out.push(`<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" class="iso-fleche${f.pointille ? ' pointille' : ''}" marker-end="url(#iso-pointe)"/>`);
  }
  for (const e of def.etiquettes || []) {
    const [px, py] = P(...e.a), lx = px + (e.dx || 0), ly = py + (e.dy || 0);
    const lignes = e.txt.split('\n'), larg = Math.max(...lignes.map(l => l.length)) * 4.9 + 12, haut = lignes.length * 11 + 6;
    const x0 = e.dx < 0 ? lx - larg : e.dx === 0 ? lx - larg / 2 : lx, y0 = ly - haut / 2;
    pts.push([px, py], [x0, y0], [x0 + larg, y0 + haut]);
    out.push(`<line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${lx.toFixed(1)}" y2="${ly.toFixed(1)}" class="iso-lien"/><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="2" class="iso-point"/>`);
    out.push(`<g class="iso-carte${e.fort ? ' fort' : ''}"><rect x="${x0.toFixed(1)}" y="${y0.toFixed(1)}" width="${larg.toFixed(1)}" height="${haut}" rx="5"/>${lignes.map((l, i) => `<text x="${(x0 + 6).toFixed(1)}" y="${(y0 + 13 + i * 11).toFixed(1)}">${esc(l)}</text>`).join('')}</g>`);
  }
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), m = 6;
  const vb = [Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) - Math.min(...xs) + 2 * m, Math.max(...ys) - Math.min(...ys) + 2 * m].map(v => v.toFixed(1)).join(' ');
  return `<svg viewBox="${vb}" class="sch-svg iso" role="img" aria-label="${esc(def.aria)}"><defs><marker id="iso-pointe" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L8 4L0 8z" fill="#0B1D3A"/></marker></defs>${out.join('')}</svg>`;
}

const pilier = (i, h, c, t, ecart = 3.8) => ({ x: i * ecart, y: 0, w: 2.2, d: 2.2, h, c, t });
const S = {
  'iso-titres': { cap: "Sport-santé : la ligne de partage, c'est la sévérité de la limitation", leg: "Plus la limitation fonctionnelle est sévère, plus on monte d'un professionnel à l'autre. Savoir orienter est une compétence.",
    aria: "Trois blocs de hauteur croissante : coach traditionnel, éducateur sport-santé, enseignant en activité physique adaptée",
    blocs: [{ x: -1, y: -1, w: 13.6, d: 4.2, h: .5, c: 'gris' }, pilier(0, 1.5, 'gris'), pilier(1, 3, 'teal'), pilier(2, 4.8, 'navy')],
    etiquettes: [{ a: [1.1, 1.1, 1.5], txt: 'Prévention primaire\nsans pathologie', dx: -30, dy: 26 }, { a: [4.9, 1.1, 3], txt: 'Éducateur sport-santé\nmaladie stabilisée\nc\'est la place visée', dx: -8, dy: -58, fort: 1 }, { a: [8.7, 1.1, 4.8], txt: 'Enseignant APA\nlimitations sévères', dx: 30, dy: -18 }] },
  'iso-fusee': { cap: 'La fusée à étages : aucun étage ne s\'allume avant le précédent', leg: 'Chaque étage ajoute des prérogatives. Le SSA est le premier, pas un point d\'arrivée.',
    aria: 'Tour de quatre étages : SSA, spécialisations, BPJEPS natation, DEJEPS et DESJEPS',
    blocs: [{ x: 0, y: 0, w: 6, d: 6, h: 1.6, c: 'teal', t: '1 · SSA', encre: '#0B1D3A' }, { x: .6, y: .6, w: 4.8, d: 4.8, h: 1.4, z: 1.6, c: 'ciel', t: '1 bis', encre: '#0B1D3A' }, { x: 1.1, y: 1.1, w: 3.8, d: 3.8, h: 1.4, z: 3, c: 'bleu', t: '2 · BPJEPS' }, { x: 1.6, y: 1.6, w: 2.8, d: 2.8, h: 1.3, z: 4.4, c: 'navy', t: '3-4' }],
    etiquettes: [{ a: [6, 3, .8], txt: 'Surveiller, prévenir, secourir', dx: 26, dy: 10, fort: 1 }, { a: [5.4, 3, 2.3], txt: 'Eaux intérieures, littoral,\npilotage d\'embarcation', dx: 26, dy: -4 }, { a: [4.9, 3, 3.7], txt: 'BPJEPS natation : enseigner,\ntitre de maître-nageur', dx: 26, dy: -16 }, { a: [3, 1.6, 5.7], txt: 'DEJEPS, DESJEPS :\ncoordonner, diriger', dx: -26, dy: -16 }] },
  'iso-eau': { cap: "L'eau facilite autant qu'elle expose", leg: 'Chaque propriété a une face utile et une face dangereuse. Ta vigilance porte sur les signes silencieux.',
    aria: "Bassin en coupe avec cinq étiquettes : poussée d'Archimède, pression, résistance, température, repères",
    blocs: [{ x: 0, y: 0, w: 10, d: 6, h: 1, c: 'gris' }, { x: .5, y: .5, w: 9, d: 5, h: .9, z: .4, c: 'ciel' }, { x: 4, y: 2.5, w: 1, d: 1, h: 1.6, z: .4, c: 'orange' }],
    fleches: [{ de: [4.5, 3, .9], a: [4.5, 3, 3.6] }],
    etiquettes: [{ a: [4.5, 3, 3.3], txt: 'Poussée d\'Archimède\nallège, masque la fatigue', dx: -20, dy: -30, fort: 1 }, { a: [2, 5, .9], txt: 'Pression : gêne\nrespiratoire tardive', dx: -24, dy: 22 }, { a: [8, 1, 1.3], txt: 'Résistance : effort\nmaximal immédiat', dx: 24, dy: -18 }, { a: [9, 5, 1.2], txt: 'Froid et déshydratation\nsilencieux', dx: 22, dy: 22 }, { a: [5, 5.5, 1.3], txt: 'Repères brouillés', dx: 0, dy: 34 }] },
  'iso-chaine': { cap: 'Une chaîne musculaire : un modèle, vérifié en partie', leg: 'La chaîne postérieure est retrouvée à la dissection. La chaîne antérieure superficielle ne l\'a été dans aucune étude.',
    aria: 'Colonne de cinq blocs reliés : pied, mollet, ischio-jambiers, dos, crâne ; à côté une colonne en pointillés non vérifiée',
    blocs: ['Pied', 'Mollet', 'Ischios', 'Dos', 'Crâne'].map((t, i) => ({ x: 0, y: 0, w: 2.4, d: 2.4, h: 1.1, z: i * 1.5, c: i % 2 ? 'teal' : 'bleu', t, encre: i % 2 ? '#0B1D3A' : '#fff' })).concat([{ x: 5, y: 0, w: 2.4, d: 2.4, h: 6.9, c: 'gris', verre: 1 }]),
    etiquettes: [{ a: [2.4, 1.2, 3.5], txt: 'Postérieure : 3 transitions\nvérifiées sur 3', dx: 24, dy: 32, fort: 1 }, { a: [7.4, 1.2, 6], txt: 'Antérieure superficielle :\n0 sur 4', dx: 22, dy: -10 }] },
  'iso-methodes': { cap: 'Six méthodes, trois moments', leg: 'Ce qui sépare les méthodes : le principe, la durée et le moment. On précise toujours son protocole.',
    aria: "Trois plateaux : avant l'effort, séance dédiée, retour au calme, avec les méthodes posées dessus",
    blocs: [{ x: 0, y: 0, w: 4, d: 4, h: .6, c: 'orange' }, { x: 5, y: 0, w: 4, d: 4, h: .6, c: 'navy' }, { x: 10, y: 0, w: 4, d: 4, h: .6, c: 'teal' },
      { x: 1, y: 1, w: 2, d: 2, h: 1.2, z: .6, c: 'orange', t: 'Dyn.' }, { x: 5.4, y: .4, w: 1.4, d: 1.4, h: 1.6, z: .6, c: 'bleu' }, { x: 7.2, y: .4, w: 1.4, d: 1.4, h: 1.2, z: .6, c: 'bleu' }, { x: 5.4, y: 2.2, w: 1.4, d: 1.4, h: 2.2, z: .6, c: 'bleu' }, { x: 7.2, y: 2.2, w: 1.4, d: 1.4, h: .9, z: .6, c: 'bleu' }, { x: 11, y: 1, w: 2, d: 2, h: 1, z: .6, c: 'teal', t: 'Passif', encre: '#0B1D3A' }],
    etiquettes: [{ a: [2, 2, 1.8], txt: "Avant l'effort : actif\ndynamique lent, 8 à 15 rép.", dx: -16, dy: -40, fort: 1 }, { a: [7, 2, 2.6], txt: 'Séance dédiée : lourd, CRE,\npostural, actif statique', dx: 0, dy: -56 }, { a: [12, 2, 1.6], txt: 'Retour au calme :\npassif, 20 à 40 s', dx: 22, dy: -30 }] },
  'iso-step': { cap: 'Le step : une position, plusieurs réglages', leg: "Une variante n'est pas un nouvel exercice : on change une variable et on sait dire laquelle.",
    aria: 'Un step avec quatre réglages : hauteur, orientation, appui, position du bassin',
    blocs: [{ x: 0, y: 0, w: 8, d: 3.5, h: 1.2, c: 'gris' }, { x: .3, y: .3, w: 7.4, d: 2.9, h: .25, z: 1.2, c: 'navy' }, { x: 2.5, y: 1, w: 1.2, d: 1, h: 3.4, z: 1.45, c: 'orange' }],
    fleches: [{ de: [8.5, 3.5, 0], a: [8.5, 3.5, 2.2] }],
    etiquettes: [{ a: [8.5, 3.5, 1.6], txt: "Hauteur : l'amplitude", dx: 24, dy: 4, fort: 1 }, { a: [3.1, 1.5, 4.85], txt: 'Bassin : la variable\nla plus oubliée', dx: -18, dy: -22 }, { a: [6, .5, 1.45], txt: 'Orientation :\nface, côté, oblique', dx: 24, dy: -24 }, { a: [3, 3.2, 1.45], txt: 'Appui : talon, plante,\npied ouvert, mains', dx: -24, dy: 28 }] },
  'iso-reservoirs': { cap: 'Trois réservoirs, trois tuyaux', leg: 'Le diamètre du tuyau, c\'est la puissance. Le volume du réservoir, c\'est la capacité. Les trois coulent en même temps.',
    aria: 'Trois réservoirs reliés à un muscle : alactique petit réservoir gros tuyau, lactique moyen, aérobie grand réservoir petit tuyau',
    blocs: [{ x: 0, y: 0, w: 2, d: 2, h: 1.2, c: 'orange', t: 'PCr' }, { x: 0, y: 4, w: 2.6, d: 2.6, h: 2.4, c: 'bleu' }, { x: 0, y: 9, w: 3.4, d: 3.4, h: 4.2, c: 'navy' },
      { x: 2, y: .4, w: 5, d: 1.2, h: 1, c: 'orange' }, { x: 2.6, y: 4.9, w: 4.4, d: .8, h: .7, c: 'bleu' }, { x: 3.4, y: 10.5, w: 3.6, d: .4, h: .4, c: 'navy' }, { x: 7, y: 0, w: 3, d: 13, h: 2.2, c: 'teal', t: 'Muscle · ATP', encre: '#0B1D3A' }],
    etiquettes: [{ a: [1, 1, 1.2], txt: 'Alactique : gros débit,\nquelques secondes', dx: 18, dy: -30, fort: 1 }, { a: [1.3, 5.3, 2.4], txt: 'Lactique : 20 s à 2 min', dx: 0, dy: -48 }, { a: [1.7, 10.7, 4.2], txt: 'Aérobie : petit débit,\npresque illimité', dx: -20, dy: 52 }] },
  'iso-alp': { cap: 'La ceinture abdominale : un caisson à six parois', leg: 'Le caisson ne tient que si toutes les parois ferment ensemble. Première consigne : respire en tenant.',
    aria: 'Un cube transparent dont les faces sont nommées : diaphragme, plancher pelvien, transverse, obliques, droit, muscles du dos',
    blocs: [{ x: 0, y: 0, w: 5, d: 5, h: .5, c: 'teal' }, { x: 0, y: 0, w: 5, d: 5, h: 4, z: .5, c: 'ciel', verre: 1 }, { x: 0, y: 0, w: 5, d: 5, h: .5, z: 4.5, c: 'orange' }],
    etiquettes: [{ a: [2.5, 2.5, 5], txt: 'Diaphragme : le plafond', dx: 24, dy: -30, fort: 1 }, { a: [5, 2.5, .3], txt: 'Plancher pelvien : le fond', dx: 24, dy: 20 }, { a: [2.5, 5, 2.5], txt: 'Transverse, droit :\nl\'avant', dx: -30, dy: 16 }, { a: [5, 2.5, 2.6], txt: 'Obliques : les côtés', dx: 26, dy: -12 }, { a: [0, 0, 3.5], txt: 'Muscles du dos :\nl\'arrière', dx: -30, dy: 6 }] },
  'iso-frise': { cap: 'Cinq âges de la natation, qui se recouvrent', leg: 'Survivre, l\'armée et l\'hygiène, le sport, l\'école, les territoires : les idées anciennes survivent sous les nouvelles.',
    aria: 'Escalier de cinq marches datées : 1538, 1851, 1896, 1968, les piscines',
    blocs: ['1538', '1851', '1896', '1968', 'Bassins'].map((t, i) => ({ x: i * 2.6, y: 0, w: 2.4, d: 3, h: 1 + i * .8, c: ['sable', 'gris', 'bleu', 'navy', 'teal'][i], t, encre: i < 2 || i === 4 ? '#0B1D3A' : '#fff' })),
    etiquettes: [{ a: [1.2, 3, .5], txt: 'Survivre', dx: -10, dy: 22 }, { a: [3.8, 3, .9], txt: "L'armée, l'hygiène", dx: -4, dy: 30 }, { a: [6.4, 0, 2.6], txt: 'Le sport : brasse\nou crawl ?', dx: -20, dy: -28, fort: 1 }, { a: [9, 3, 1.6], txt: "L'école : Catteau", dx: 8, dy: 30 }, { a: [11.6, 0, 4.2], txt: 'Les piscines,\nles territoires', dx: 20, dy: -22 }] },
  'iso-chaleur': { cap: 'Sauna ou hammam : la sueur refroidit-elle ?', leg: "Seule la sueur qui s'évapore refroidit. Au hammam, l'air saturé l'en empêche : moins chaud, mais au moins aussi dur pour le cœur.",
    aria: 'Deux cabines : sauna 90 degrés 15 pour cent, la sueur s\'évapore ; hammam 45 degrés 100 pour cent, la sueur ruisselle',
    blocs: [{ x: 0, y: 0, w: 5, d: 5, h: 4, c: 'orange', verre: 1 }, { x: 7, y: 0, w: 5, d: 5, h: 4, c: 'ciel', verre: 1 }, { x: 2, y: 2, w: 1, d: 1, h: 2.2, c: 'orange' }, { x: 9, y: 2, w: 1, d: 1, h: 2.2, c: 'bleu' }],
    fleches: [{ de: [2.5, 2.5, 2.4], a: [2.5, 2.5, 4.6] }, { de: [9.5, 2.5, 2.4], a: [9.5, 2.5, .4], pointille: 1 }],
    etiquettes: [{ a: [2.5, 2.5, 4.4], txt: 'Sauna · 90 °C · 15 %\nla sueur s\'évapore', dx: -24, dy: -22, fort: 1 }, { a: [9.5, 2.5, .8], txt: 'Hammam · 45 °C · 100 %\nla sueur ruisselle', dx: 26, dy: 24, fort: 1 }] },
  'iso-litteratie': { cap: 'Rester actif toute sa vie : cinq piliers', leg: 'Le but : que le pratiquant puisse continuer sans toi. Le savoir et la compréhension sont les piliers les plus négligés.',
    aria: 'Un plateau « actif toute sa vie » posé sur cinq piliers : motivation, confiance, compétence, savoir, compréhension',
    blocs: [{ x: -.6, y: -.6, w: 16, d: 3.4, h: .5, c: 'gris' }, ...['Motiv.', 'Confi.', 'Compét.', 'Savoir', 'Compr.'].map((t, i) => ({ x: i * 3.2, y: 0, w: 2.2, d: 2.2, h: 3, z: .5, c: i > 2 ? 'orange' : 'teal' })), { x: -.6, y: -.6, w: 16, d: 3.4, h: .5, z: 3.5, c: 'navy', t: 'Actif toute sa vie', n: 99 }],
    etiquettes: [{ a: [1.1, 2.2, 1.5], txt: 'Motivation, confiance,\ncompétence physique', dx: -16, dy: 34 }, { a: [11.7, 2.2, 1.5], txt: 'Savoir et compréhension :\nles plus négligés', dx: 14, dy: 34, fort: 1 }] },
  'iso-chaine-decision': { cap: 'La chaîne de cohérence d\'une séance', leg: "Remonte la chaîne depuis n'importe quel exercice. Si un maillon casse, c'est une décision plus haut qui n'a pas été prise.",
    aria: 'Escalier de sept marches : objectif, public, moment, méthode, dosage, consignes, sécurité',
    blocs: ['Objectif', 'Public', 'Moment', 'Méthode', 'Dosage', 'Consigne', 'Sécurité'].map((t, i) => ({ x: i * 2, y: 0, w: 2, d: 3, h: 4.2 - i * .5, c: i ? 'bleu' : 'navy', t: String(i + 1) })),
    etiquettes: [{ a: [1, 0, 4.2], txt: "1 · L'objectif, en une phrase", dx: -14, dy: -22, fort: 1 }, { a: [5, 3, 3.2], txt: '2 public · 3 moment · 4 méthode', dx: -40, dy: 40 }, { a: [12, 3, 1.4], txt: '5 dosage · 6 consigne\n7 sécurité', dx: 20, dy: 26 }] },
};

export const ISO = Object.fromEntries(Object.entries(S).map(([id, def]) => [id, fig => {
  fig.innerHTML = `<figcaption>${esc(def.cap)}</figcaption>${dessiner(def)}<p class="sch-leg">${esc(def.leg)}</p>`;
  return () => {};
}]));
