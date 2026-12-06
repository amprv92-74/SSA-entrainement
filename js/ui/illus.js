// Illustrations dessinées à la main (v1.7.4) : viewBox fixe de 360 de large, texte ≥ 13 unités (≈ 12 px à l'écran sur téléphone).
// Une métaphore par sujet : silhouette pour le corps, cuves pour l'énergie, colonnes pour le moment, bassin pour l'eau, couloirs pour le temps.
// Couleurs : navy = texte · teal = vérifié / sans danger · orange = attention · bleu ciel = eau · gris pointillé = non prouvé.
const NAVY = '#0B1D3A', TEAL = '#2DC4B2', TEAL_F = '#128A7C', ORANGE = '#E8941A', CIEL = '#7CC8F0', BLEU = '#1B57D4', MARINE = '#0A3496', GRIS = '#9AA6BD', VERT = '#0E8A5F';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
// Texte sur plusieurs lignes : t = 'ligne 1\nligne 2'
const T = (x, y, t, o = {}) => {
  const { taille = 13, gras = 0, coul = NAVY, ancre = 'start', inter = 1.25 } = o;
  return `<text x="${x}" y="${y}" font-size="${taille}" font-weight="${gras ? 700 : 500}" fill="${coul}" text-anchor="${ancre}">${String(t).split('\n').map((l, i) => `<tspan x="${x}" dy="${i ? taille * inter : 0}">${esc(l)}</tspan>`).join('')}</text>`;
};
const monter = (fig, cap, aria, vb, corps, leg) => {
  fig.innerHTML = `<figcaption>${esc(cap)}</figcaption><svg viewBox="${vb}" class="sch-svg illus" role="img" aria-label="${esc(aria)}">${corps}</svg><p class="sch-leg">${leg}</p>`;
  return () => {};
};

// ---------- Chaînes musculaires (Wilke et al., 2016) ----------
function chaine(fig) {
  const ok = (x, y) => `<g transform="translate(${x} ${y})"><circle r="9" fill="${VERT}"/><path d="M-4 0l3 3 5-6" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/></g>`;
  const non = (x, y) => `<g transform="translate(${x} ${y})"><circle r="8" fill="#fff" stroke="${GRIS}" stroke-width="1.6"/><path d="M-4.5 4.5L4.5-4.5" stroke="${GRIS}" stroke-width="1.8"/></g>`;
  const pas = (x, y) => `<g transform="translate(${x} ${y})"><circle r="8" fill="#fff" stroke="${GRIS}" stroke-width="1.6"/><path d="M-4 0H4" stroke="${GRIS}" stroke-width="2"/></g>`;
  const pastille = (y, ax, ay, n, t, gris) => `<line x1="124" y1="${y}" x2="${ax}" y2="${ay}" stroke="${gris ? GRIS : TEAL}" stroke-width="1.2"/><circle cx="${ax}" cy="${ay}" r="2.6" fill="${MARINE}"/>
    <rect x="2" y="${y - 13}" width="122" height="26" rx="13" fill="${gris ? '#EEF1F6' : '#E3F6F3'}"/><circle cx="15" cy="${y}" r="9" fill="${gris ? GRIS : MARINE}"/>${T(15, y + 4.5, n, { taille: 12, gras: 1, coul: '#fff', ancre: 'middle' })}${T(29, y + 4.5, t, { taille: 13, gras: 1 })}`;
  const carte = (y, h, bord, fond, pointille, lignes) => `<rect x="234" y="${y}" width="124" height="${h}" rx="10" fill="${fond}" stroke="${bord}" stroke-width="1.6" ${pointille ? 'stroke-dasharray="5 4"' : ''}/>${T(244, y + 20, lignes, { taille: 13 })}`;
  // Silhouette de profil (regard à droite), décalée de 14 vers la droite
  const corps = 'M150 80 C140 92 130 105 132 125 C134 150 134 170 140 198 C130 210 120 225 122 248 C124 280 130 305 136 326 C124 345 118 370 126 398 L134 428 L214 432 C216 422 196 418 168 410 C166 380 168 352 178 322 C186 300 190 272 188 238 C194 215 196 185 192 150 C194 120 190 98 176 82 Z';
  const bras = 'M156 96 C146 120 146 170 152 214 C154 232 160 246 168 246 C176 244 176 230 172 212 C170 170 174 128 172 100 Z';
  const dos = 'M210 437 L136 437 C124 420 112 390 116 362 C118 345 126 335 130 326 C124 305 120 275 116 245 C114 232 118 222 126 212 C120 190 122 150 126 118 C128 100 134 88 140 80';
  const crane = 'M140 80 C128 70 126 40 140 22 C152 8 178 8 190 30';
  const avant = 'M205 424 C185 414 172 392 170 365 C170 345 176 335 182 322 C190 300 194 270 192 238 C198 210 200 180 196 150 C198 120 192 98 178 84';
  const svg = `<defs><filter id="il-lueur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter></defs>
    <g transform="translate(14 4)">
      <path d="${corps}" fill="#E6EDFA" stroke="#B8C6E0" stroke-width="1.5"/><circle cx="160" cy="46" r="31" fill="#E6EDFA" stroke="#B8C6E0" stroke-width="1.5"/>
      <path d="${bras}" fill="#D6E0F5" stroke="#B8C6E0" stroke-width="1.2"/><circle cx="176" cy="42" r="2.5" fill="#8C9BB8"/>
      <path d="${avant}" fill="none" stroke="${GRIS}" stroke-width="3" stroke-dasharray="6 5" stroke-linecap="round"/>
      <path d="${dos}" fill="none" stroke="${TEAL}" stroke-width="11" stroke-linecap="round" opacity=".4" filter="url(#il-lueur)"/>
      <path d="${dos}" fill="none" stroke="${TEAL}" stroke-width="5.5" stroke-linecap="round"/>
      <path d="${crane}" fill="none" stroke="${TEAL}" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 5" opacity=".7"/>
      ${ok(132, 432)}${ok(129, 326)}${ok(124, 220)}${pas(140, 80)}
      ${non(171, 400)}${non(182, 322)}${non(192, 238)}${non(196, 150)}
    </g>
    ${pastille(446, 186, 441, '1', 'Sous le pied')}${pastille(372, 131, 368, '2', 'Mollet')}${pastille(286, 134, 282, '3', 'Ischios')}${pastille(160, 136, 156, '4', 'Muscles du dos')}${pastille(24, 158, 14, '5', 'Crâne', 1)}
    ${carte(96, 84, TEAL, '#fff', 0, '✓ Le dos\n3 liaisons sur 3\nvues à la\ndissection')}
    ${carte(196, 84, GRIS, '#fff', 1, 'L\'avant\naucune liaison\nretrouvée\n(7 études)')}
    ${carte(296, 84, '#F2D7A6', '#FDF4E4', 0, 'Hypothèse\nischios raides →\nbas du dos ?\nà vérifier')}`;
  return monter(fig, 'La chaîne du dos est prouvée, celle de devant non',
    "Silhouette de profil. La chaîne postérieure relie le dessous du pied, le mollet, les ischio-jambiers et les muscles du dos : ses 3 liaisons ont été retrouvées à la dissection. Le prolongement vers le crâne n'a pas été étudié. La chaîne antérieure superficielle, à l'avant, n'a été retrouvée dans aucune étude.",
    '0 0 360 470', svg,
    `<b style="color:${VERT}">✓</b> liaison vue à la dissection · <b style="color:#6B7896">⊘</b> jamais retrouvée · <b style="color:#6B7896">⊖</b> pas étudiée (crâne). Ce qui est prouvé : les tissus se touchent. Pas encore prouvé : que la tension passe de l'un à l'autre. <span style="font-style:italic">Source : Wilke et al., 2016.</span>`);
}

// ---------- Trois réservoirs, trois tuyaux (filières énergétiques) ----------
function reservoirs(fig) {
  const cuve = (cx, w, h, c, nom, encre) => {
    const x = cx - w / 2, y = 150 - h;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#fff" stroke="${c}" stroke-width="2.5"/>
      <rect x="${x + 4}" y="${y + h * .25}" width="${w - 8}" height="${h * .75 - 4}" rx="5" fill="${c}"/>
      <path d="M${x + 4} ${y + h * .25} q${(w - 8) / 4} -5 ${(w - 8) / 2} 0 t${(w - 8) / 2} 0" fill="none" stroke="#fff" stroke-width="1.5" opacity=".7"/>
      ${T(cx, y - 10, nom, { taille: 14, gras: 1, ancre: 'middle' })}${encre ? '' : ''}`;
  };
  const tuyau = (d, ep, c) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${ep}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fff" stroke-width="${Math.max(1, ep / 4)}" stroke-dasharray="3 7" opacity=".8"/>`;
  const info = (cx, l1, l2, c) => `<rect x="${cx - 56}" y="330" width="112" height="56" rx="10" fill="#fff" stroke="${c}" stroke-width="1.5"/>${T(cx, 352, l1, { taille: 13, gras: 1, ancre: 'middle' })}${T(cx, 372, l2, { taille: 13, ancre: 'middle' })}`;
  const svg = `${cuve(60, 50, 44, ORANGE, 'Alactique')}${cuve(180, 72, 74, CIEL, 'Lactique')}${cuve(300, 96, 112, MARINE, 'Aérobie')}
    ${tuyau('M60 150 C60 200 140 205 140 252', 16, ORANGE)}${tuyau('M180 150 L180 252', 9, CIEL)}${tuyau('M300 150 C300 200 220 205 220 252', 4, MARINE)}
    <rect x="96" y="250" width="168" height="56" rx="16" fill="${TEAL}"/>${T(180, 274, 'Le muscle', { taille: 15, gras: 1, ancre: 'middle' })}${T(180, 294, 'fabrique son ATP', { taille: 13, ancre: 'middle' })}
    ${info(60, 'Gros débit', 'quelques s', ORANGE)}${info(180, 'Débit moyen', '20 s à 2 min', CIEL)}${info(300, 'Débit faible', 'presque illimité', MARINE)}`;
  return monter(fig, 'Trois réservoirs coulent en même temps vers le muscle',
    "Trois cuves reliées au muscle. Alactique : petite cuve, gros tuyau, quelques secondes. Lactique : cuve moyenne, 20 secondes à 2 minutes. Aérobie : grande cuve, petit tuyau, presque illimitée.",
    '0 0 360 396', svg,
    "L'épaisseur du tuyau, c'est la <b>puissance</b> (le débit). La taille de la cuve, c'est la <b>capacité</b> (combien de temps). Les trois coulent toujours ensemble ; c'est la durée et l'intensité de l'effort qui décident laquelle domine.");
}

// ---------- Six méthodes d'étirement, trois moments ----------
function methodes(fig) {
  const col = (x, titre, c, encre, cartes) => `<rect x="${x}" y="4" width="114" height="34" rx="17" fill="${c}"/>${T(x + 57, 26, titre, { taille: 13, gras: 1, ancre: 'middle', coul: encre })}
    ${cartes.map(([nom, det], i) => { const y = 50 + i * 66; return `<rect x="${x}" y="${y}" width="114" height="58" rx="10" fill="#fff" stroke="${c}" stroke-width="1.6"/><rect x="${x}" y="${y}" width="6" height="58" rx="3" fill="${c}"/>${T(x + 14, y + 22, nom, { taille: 13, gras: 1 })}${det ? T(x + 14, y + 44, det, { taille: 12, coul: '#44546F' }) : ''}`; }).join('')}`;
  const svg = `${col(2, "Avant l'effort", ORANGE, NAVY, [['Dynamique', 'lent, 8 à 15 fois']])}
    ${col(123, 'Séance dédiée', MARINE, '#fff', [['Statique lourd', ''], ['CRE', 'contracté-relâché'], ['Postural', ''], ['Actif statique', '']])}
    ${col(244, 'Après l\'effort', TEAL, NAVY, [['Passif', '20 à 40 s']])}
    ${T(8, 160, 'Échauffer\nsans perdre\nde force', { taille: 12, coul: '#6B7896' })}${T(250, 160, 'Retour au\ncalme, en\ndouceur', { taille: 12, coul: '#6B7896' })}`;
  return monter(fig, 'Chaque méthode a son moment',
    "Trois colonnes. Avant l'effort : étirement dynamique lent, 8 à 15 répétitions. Séance dédiée : statique lourd, contracté-relâché, postural, actif statique. Après l'effort : passif, 20 à 40 secondes.",
    '0 0 360 316', svg,
    "Ce qui sépare les méthodes : le principe, la durée et le moment. Annonce toujours ton protocole (méthode, durée, répétitions).");
}

// ---------- L'eau facilite autant qu'elle expose ----------
function eau(fig) {
  const badge = (x, y, n) => `<circle cx="${x}" cy="${y}" r="11" fill="${MARINE}" stroke="#fff" stroke-width="2"/>${T(x, y + 4.5, n, { taille: 13, gras: 1, coul: '#fff', ancre: 'middle' })}`;
  const lignes = [['Archimède', 'allège les articulations', 'masque la fatigue'], ['Pression', 'aide le retour veineux', 'gêne respiratoire tardive'], ['Résistance', 'dose l\'effort', 'effort maximal immédiat'], ['Température', "évacue la chaleur", 'froid sans le sentir'], ['Repères', 'vue, ouïe, équilibre', 'repères brouillés']];
  const svg = `<rect x="2" y="60" width="356" height="170" rx="6" fill="${CIEL}" opacity=".45"/><path d="M2 60 q22 -8 44 0 t44 0 t44 0 t44 0 t44 0 t44 0 t44 0 t44 0" fill="none" stroke="${BLEU}" stroke-width="2"/>
    <g stroke="${NAVY}" stroke-width="2" fill="#F3F7FF">
      <circle cx="180" cy="50" r="17"/><path d="M164 70 C160 110 162 150 170 175 L174 225 M196 70 C200 110 198 150 190 175 L186 225" fill="none" stroke-width="10" stroke="#E6EDFA" stroke-linecap="round"/>
      <path d="M164 70 Q180 64 196 70 L194 170 Q180 178 166 170 Z"/><path d="M164 82 C140 92 124 100 110 92 M196 82 C220 92 236 100 250 92" fill="none" stroke-width="7" stroke="#E6EDFA" stroke-linecap="round"/>
    </g>
    <path d="M180 235 L180 190" stroke="${TEAL_F}" stroke-width="4" marker-end="url(#il-fl)"/>
    <path d="M140 120 L158 120 M220 120 L202 120" stroke="${MARINE}" stroke-width="3" marker-end="url(#il-fl2)"/>
    <path d="M262 92 q10 -6 20 0 t20 0 M262 104 q10 -6 20 0 t20 0" fill="none" stroke="${BLEU}" stroke-width="2"/>
    <g transform="translate(70 150)"><rect x="-5" y="-30" width="10" height="40" rx="5" fill="#fff" stroke="${NAVY}" stroke-width="1.5"/><circle cy="14" r="8" fill="#fff" stroke="${NAVY}" stroke-width="1.5"/><circle cy="14" r="5" fill="${BLEU}"/><rect x="-2" y="-10" width="4" height="24" fill="${BLEU}"/></g>
    <path d="M190 44 q8 -4 16 0" stroke="${ORANGE}" stroke-width="2.5" fill="none" stroke-dasharray="3 3"/>
    ${badge(196, 212, '1')}${badge(128, 120, '2')}${badge(318, 98, '3')}${badge(70, 196, '4')}${badge(222, 30, '5')}
    <defs><marker id="il-fl" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L8 4L0 8z" fill="${TEAL_F}"/></marker><marker id="il-fl2" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="${MARINE}"/></marker></defs>
    <rect x="2" y="244" width="356" height="26" rx="6" fill="#EEF1F6"/>${T(42, 262, 'Ce qui aide', { taille: 13, gras: 1, coul: TEAL_F })}${T(214, 262, 'Le piège', { taille: 13, gras: 1, coul: '#B56A06' })}
    ${lignes.map(([nom, aide, piege], i) => { const y = 292 + i * 30; return `${badge(14, y - 5, String(i + 1))}${T(30, y, nom, { taille: 12, gras: 1 })}${T(30, y + 14, aide, { taille: 11.5, coul: TEAL_F })}${T(214, y + 7, piege, { taille: 12, coul: '#8A4F00' })}`; }).join('')}`;
  return monter(fig, "L'eau aide le corps, mais elle cache les signaux d'alerte",
    "Un nageur dans l'eau, cinq repères : 1 poussée d'Archimède, 2 pression sur la cage thoracique, 3 résistance, 4 température, 5 repères sensoriels. Pour chacun, ce qui aide et le piège.",
    '0 0 360 430', svg,
    "Chaque propriété a une face utile et une face dangereuse. Depuis ton poste, ta vigilance porte sur les signes silencieux.");
}

// ---------- Cinq âges de la natation, qui se recouvrent ----------
function frise(fig) {
  const x = an => 70 + (an - 1500) * 0.56; // 1500 → 70, 2000 → 350
  const ages = [['Survivre', 1538, 2000, '#F2D7A6', '1538 · Wynmann'], ["L'armée, l'hygiène", 1851, 1960, GRIS, '1851 · d\'Argy'], ['Le sport', 1837, 2000, BLEU, '1896 · Athènes'], ["L'école", 1961, 2000, MARINE, '1968 · Catteau'], ['Les piscines', 1860, 2000, TEAL, '1860 · Belgrand']];
  const svg = `${[1500, 1600, 1700, 1800, 1900, 2000].map(a => `<line x1="${x(a)}" y1="20" x2="${x(a)}" y2="232" stroke="#DCE3F0" stroke-width="1"/>${T(x(a), 14, a, { taille: 11, ancre: 'middle', coul: '#6B7896' })}`).join('')}
    ${ages.map(([nom, d, f, c, rep], i) => { const y = 30 + i * 42, w = x(f) - x(d), clair = i === 0 || i === 4 || i === 1;
      return `<rect x="2" y="${y + 4}" width="356" height="34" rx="6" fill="${i % 2 ? '#F3F7FF' : '#fff'}"/>${T(6, y + 26, nom.split(', ').join(',\n'), { taille: 11.5, gras: 1, inter: 1.1 })}
      <rect x="${x(d)}" y="${y + 10}" width="${w}" height="22" rx="11" fill="${c}"/>${w > 110 ? T(x(d) + 8, y + 25.5, rep, { taille: 11.5, gras: 1, coul: clair ? NAVY : '#fff' }) : T(x(d) - 6, y + 25.5, rep, { taille: 11.5, gras: 1, ancre: 'end' })}`; }).join('')}`;
  return monter(fig, 'Les cinq âges se superposent, ils ne se remplacent pas',
    "Frise de 1500 à 2000 en cinq couloirs : survivre dès 1538, l'armée et l'hygiène à partir de 1851, le sport à partir de 1837, les piscines vers 1860, l'école avec Catteau à partir de 1961. Les bandes se chevauchent.",
    '0 0 360 240', svg,
    "Survivre, l'armée et l'hygiène, le sport, l'école, les piscines : chaque idée nouvelle s'ajoute aux anciennes, qui survivent encore aujourd'hui (test d'aisance aquatique, sauvetage).");
}

export const ILLUS = { 'iso-chaine': chaine, 'iso-reservoirs': reservoirs, 'iso-methodes': methodes, 'iso-eau': eau, 'iso-frise': frise };
