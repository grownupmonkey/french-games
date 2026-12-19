/* ============ 2b · ART: flat SVG illustrations (DOM, no canvas) ============ */
const lg = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
let SEED = 7; const srnd = () => { SEED = (SEED * 16807) % 2147483647; return SEED / 2147483647; };

/* ---- a balcony on the Plateau-Mont-Royal at golden hour; gems are clickable groups inside the SVG ---- */
function sparkleG(id, x, y) {
  return `<g class="gem" data-gem="${id}" transform="translate(${x} ${y})" tabindex="0" role="button" aria-label="Secret de Montréal">
    <circle r="34" fill="#fff" opacity=".001"/><circle class="halo" r="22" fill="#FFF6D8" opacity=".35"/>
    <path class="star" d="M0 -20 L5 -5 L20 0 L5 5 L0 20 L-5 5 L-20 0 L-5 -5Z" fill="#FFFDF4"/></g>`;
}
/* one Plateau triplex: brick front, three floors, flat roof with a cornice, an outdoor iron staircase */
function triplex(x, base, w, h, brick, trim, stair) {
  const fl = h / 3; let s = `<rect x="${x}" y="${base - h}" width="${w}" height="${h}" fill="${brick}"/>`;
  s += `<rect x="${x - 4}" y="${base - h - 10}" width="${w + 8}" height="12" fill="${trim}"/>`;
  for (let k = 0; k < 3; k++) {
    const y = base - h + k * fl;
    s += `<rect x="${x + w * .12}" y="${y + fl * .22}" width="${w * .26}" height="${fl * .46}" fill="#2B2440"/><rect x="${x + w * .12}" y="${y + fl * .22}" width="${w * .26}" height="${fl * .46}" fill="#FFD98A" opacity="${srnd() > .55 ? .75 : 0}"/>`;
    s += `<rect x="${x + w * .56}" y="${y + fl * .16}" width="${w * .22}" height="${fl * .7}" fill="${trim}"/>`;
    if (k) s += `<path d="M${x} ${y + 2} h${w}" stroke="#1E1A30" stroke-width="3" opacity=".6"/><path d="M${x} ${y - 14} h${w * .5}" stroke="#1E1A30" stroke-width="2.5" opacity=".7"/>${Array.from({ length: 6 }, (_, q) => `<path d="M${x + q * w * .1} ${y - 14} v16" stroke="#1E1A30" stroke-width="2" opacity=".7"/>`).join('')}`;
  }
  if (stair) { // the famous curving outdoor staircase, from the sidewalk to the second floor
    const sx = x + w * .62, sy = base;
    s += `<path d="M${sx - 34} ${sy} C ${sx - 30} ${sy - fl * .6} ${sx + 40} ${sy - fl * .7} ${sx + 26} ${sy - fl * 1.35} C ${sx + 14} ${sy - fl * 1.8} ${sx - 26} ${sy - fl * 1.7} ${sx - 10} ${sy - fl * 2}" stroke="#1E1A30" stroke-width="5" fill="none"/>`;
    s += `<path d="M${sx - 22} ${sy} C ${sx - 18} ${sy - fl * .55} ${sx + 52} ${sy - fl * .72} ${sx + 38} ${sy - fl * 1.35} C ${sx + 26} ${sy - fl * 1.8} ${sx - 14} ${sy - fl * 1.72} ${sx + 2} ${sy - fl * 2}" stroke="#1E1A30" stroke-width="3" fill="none"/>`;
    for (let t = 0; t < 12; t++) { const yy = sy - t * fl * 2 / 12, xx = sx - 28 + Math.sin(t / 11 * Math.PI * 1.6) * 42; s += `<path d="M${xx} ${yy} h14" stroke="#1E1A30" stroke-width="3"/>`; }
  }
  return s;
}
function sceneSVG() {
  const W = 1600, H = 900; SEED = 23;
  let s = `<defs>${lg('msky', [[0, '#3A3F7A'], [.45, '#C9708A'], [.8, '#F6A86B'], [1, '#FFD49A']])}${lg('mmount', [[0, '#3E5A55'], [1, '#2C433F']])}${lg('mfloor', [[0, '#7C5A44'], [1, '#5E4232']])}</defs>`;
  s += `<rect width="${W}" height="${H}" fill="url(#msky)"/>`;
  s += `<circle cx="980" cy="410" r="64" fill="#FFE7B0" opacity=".95"/><circle cx="980" cy="410" r="130" fill="#FFE7B0" opacity=".16"/>`;
  for (let i = 0; i < 5; i++) s += `<path d="M${120 + i * 300} ${150 + (i % 2) * 60} q 60 -26 130 0 q 50 -20 100 4" stroke="#FFC9A0" stroke-width="10" stroke-linecap="round" fill="none" opacity=".35"/>`;
  // mont Royal with its lit cross
  s += `<path d="M-40 520 Q 120 330 330 300 Q 520 290 640 420 Q 700 470 760 520Z" fill="url(#mmount)"/>`;
  s += `<g fill="#2C433F">${Array.from({ length: 40 }, () => `<circle cx="${srnd() * 720}" cy="${360 + srnd() * 150}" r="${14 + srnd() * 16}"/>`).join('')}</g>`;
  s += `<g transform="translate(390 232)"><rect x="-4" y="0" width="8" height="74" fill="#FFF4D0"/><rect x="-24" y="16" width="48" height="8" fill="#FFF4D0"/><circle cx="0" cy="30" r="58" fill="#FFF4D0" opacity=".10"/><circle cx="0" cy="30" r="30" fill="#FFF4D0" opacity=".12"/><path d="M0 0 V74 M-24 20 H24" stroke="#fff" stroke-width="2" opacity=".8"/></g>`;
  // the Olympic Stadium: oval shell and the leaning tower
  s += `<g transform="translate(1250 430)"><path d="M-170 70 Q -150 10 0 6 Q 150 10 170 70Z" fill="#E9E4DA"/><path d="M-150 70 Q -130 30 0 26 Q 130 30 150 70" stroke="#BFB7AA" stroke-width="5" fill="none"/>`;
  s += `<path d="M120 60 L 180 -150 Q 186 -170 170 -176 L 160 -172 L 96 50Z" fill="#E9E4DA"/><path d="M178 -150 Q 120 -120 60 -30" stroke="#8D8579" stroke-width="3" fill="none" opacity=".6"/>${Array.from({ length: 9 }, (_, k) => `<path d="M${104 + k * 7} ${36 - k * 24} l 14 3" stroke="#8D8579" stroke-width="3"/>`).join('')}</g>`;
  // distant city: low roofs and church steeples
  for (let x = 600; x < W; x += 30 + srnd() * 40) { const h = 30 + srnd() * 50; s += `<rect x="${x}" y="${520 - h}" width="${34 + srnd() * 30}" height="${h + 20}" fill="#6D5470" opacity=".7"/>`; }
  s += `<path d="M700 520 V420 l12 -34 l12 34 V520Z M1480 520 V430 l10 -30 l10 30 V520Z" fill="#5B4561"/>`;
  // the street of triplexes across from the balcony
  const bricks = ['#A8523E', '#9A4A3A', '#B76A4A', '#8E5040', '#B5583F', '#7F4A3C'], trims = ['#3E7F6E', '#D9C9A8', '#2F4E7A', '#C2A15C', '#E4E0D4', '#5B7D3A'];
  let x = -30, n = 0; while (x < W) { const w = 150 + srnd() * 50, h = 220 + srnd() * 50; s += triplex(x, 690, w, h, bricks[n % bricks.length], trims[(n * 2 + 1) % trims.length], n % 2 === 0); x += w + 6; n++; }
  // street trees
  s += `<g fill="#3F6B3E">${[90, 560, 1010, 1450].map(cx => Array.from({ length: 9 }, () => `<circle cx="${cx + (srnd() - .5) * 120}" cy="${560 + (srnd() - .5) * 90}" r="${26 + srnd() * 18}"/>`).join('')).join('')}</g>`;
  // the balcony: wooden floor, black wrought-iron railing
  s += `<rect x="0" y="690" width="${W}" height="210" fill="url(#mfloor)"/>`;
  for (let k = 0; k < 6; k++) s += `<path d="M0 ${712 + k * 34} H${W}" stroke="#4A3326" stroke-width="3" opacity=".55"/>`;
  s += `<g stroke="#17131F" stroke-width="6" fill="none"><path d="M0 600 H${W}"/><path d="M0 686 H${W}"/>${Array.from({ length: 54 }, (_, i) => `<path d="M${i * 30} 600 V686"/>`).join('')}${Array.from({ length: 20 }, (_, i) => `<path d="M${i * 82 + 10} 630 q 20 -18 40 0 q -20 18 -40 0"/>`).join('')}</g>`;
  // moving boxes stacked on the left (July 1st, Moving Day)
  s += `<g transform="translate(40 700)"><rect x="0" y="70" width="150" height="110" fill="#C99A5E"/><rect x="0" y="70" width="150" height="14" fill="#B5864D"/><rect x="66" y="70" width="18" height="110" fill="#E3C690" opacity=".7"/><rect x="20" y="-10" width="120" height="84" fill="#D6A96C"/><rect x="72" y="-10" width="16" height="84" fill="#E3C690" opacity=".7"/><text x="80" y="140" font-family="Arial Black,Arial" font-size="18" fill="#5E4232" text-anchor="middle">CUISINE</text><text x="80" y="44" font-family="Arial Black,Arial" font-size="14" fill="#5E4232" text-anchor="middle">LIVRES</text></g>`;
  // a little table: bag of bagels and a "Bonjour-hi!" mug
  s += `<ellipse cx="420" cy="860" rx="170" ry="24" fill="#17122E" opacity=".25"/><rect x="270" y="770" width="300" height="18" rx="9" fill="#F4EBDD"/><rect x="410" y="788" width="16" height="90" fill="#3A2C24"/>`;
  s += `<g transform="translate(300 690)"><path d="M0 80 L10 0 H90 L100 80Z" fill="#F1E3C6"/><path d="M10 0 l10 -12 h60 l10 12" fill="#E3D2AE"/><text x="50" y="46" font-family="Arial Black,Arial" font-size="12" fill="#8E5040" text-anchor="middle">BAGELS</text>`;
  s += `<g transform="translate(116 56)"><circle r="22" fill="#D79A52"/><circle r="8" fill="#F4EBDD"/><g fill="#FFF7E6">${Array.from({ length: 10 }, (_, k) => `<ellipse cx="${Math.cos(k) * 14}" cy="${Math.sin(k * 1.3) * 14}" rx="2" ry="1.2"/>`).join('')}</g></g></g>`;
  s += `<g transform="translate(470 708)"><rect width="62" height="62" rx="8" fill="#FFF8EC"/><path d="M62 16 q 22 0 22 18 q 0 18 -22 16" stroke="#FFF8EC" stroke-width="8" fill="none"/><text x="31" y="28" font-family="Arial Black,Arial" font-size="11" fill="#2F4E7A" text-anchor="middle">Bonjour-</text><text x="31" y="44" font-family="Arial Black,Arial" font-size="13" fill="#B5583F" text-anchor="middle">hi!</text></g>`;
  // right: a planter of herbs, a string of lights, a wall clock
  s += `<path d="M900 560 Q 1150 620 1600 560" stroke="#17131F" stroke-width="2" fill="none"/>${Array.from({ length: 14 }, (_, k) => { const t = k / 13, xx = 900 + t * 700, yy = 560 + Math.sin(t * Math.PI) * 52; return `<circle cx="${xx}" cy="${yy + 8}" r="7" fill="#FFE19A"/><circle cx="${xx}" cy="${yy + 8}" r="16" fill="#FFE19A" opacity=".2"/>`; }).join('')}`;
  s += `<g transform="translate(1260 760)"><rect width="200" height="70" rx="6" fill="#3E7F6E"/><g fill="#4F9A57">${Array.from({ length: 14 }, (_, k) => `<path d="M${14 + k * 13} 4 q ${(k % 2 ? 1 : -1) * 12} -40 ${(k % 2 ? 1 : -1) * 4} -70" stroke="#4F9A57" stroke-width="6" fill="none"/>`).join('')}</g><g fill="#E2483D"><circle cx="40" cy="-34" r="9"/><circle cx="120" cy="-46" r="9"/><circle cx="160" cy="-26" r="8"/></g></g>`;
  s += `<g transform="translate(1500 690)"><circle r="46" fill="#FFF8EC" stroke="#17131F" stroke-width="7"/>${Array.from({ length: 12 }, (_, i) => `<rect x="-2" y="-40" width="4" height="9" fill="#17131F" transform="rotate(${i * 30})"/>`).join('')}<path d="M0 0 L0 -26" stroke="#17131F" stroke-width="6" stroke-linecap="round" transform="rotate(300)"/><path d="M0 0 L0 -34" stroke="#17131F" stroke-width="4" stroke-linecap="round" transform="rotate(180)"/><circle r="5" fill="#E2483D"/></g>`;
  // the gems
  s += sparkleG('croix', 390, 205) + sparkleG('stade', 1430, 262) + sparkleG('escaliers', 118, 560) + sparkleG('bagels', 350, 672) + sparkleG('demenagement', 190, 660) + sparkleG('bonjourhi', 500, 690);
  return `<svg class="scene" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}

/* ---- people: head-and-shoulders portraits with a talking mouth ---- */
function bustSVG(c, cls = '') {
  const sk = c.skin, hr = c.hair;
  let back = '', front = '';
  if (c.style === 'long') back = `<path d="M128 170 q-34 210 8 320 h188 q42 -110 8 -320z" fill="${hr}"/>`;
  if (c.style === 'ponytail') back = `<path d="M318 140 q80 40 46 220 q-30 -46 -54 -70z" fill="${hr}"/>`;
  if (c.style === 'bun') back = `<circle cx="230" cy="90" r="46" fill="${hr}"/>`;
  if (c.style === 'bald') front = `<path d="M134 214 q-6 -46 26 -70 M326 214 q6 -46 -26 -70" stroke="${hr}" stroke-width="22" fill="none" stroke-linecap="round"/>`;
  else if (c.style === 'curly') front = Array.from({ length: 15 }, (_, i) => { const a = Math.PI * 1.02 + i / 14 * Math.PI * .96; return `<circle cx="${230 + Math.cos(a) * 104}" cy="${212 + Math.sin(a) * 100}" r="34" fill="${hr}"/>`; }).join('');
  else front = `<path d="M124 226 q-8 -128 106 -134 q114 6 106 134 q-30 -74 -106 -80 q-76 6 -106 80z" fill="${hr}"/>`;
  const brow = c.style === 'bald' ? '#8A8A90' : hr;
  const eyes = `<ellipse cx="190" cy="236" rx="12" ry="15" fill="#17122E"/><ellipse cx="270" cy="236" rx="12" ry="15" fill="#17122E"/><circle cx="194" cy="230" r="4" fill="#fff"/><circle cx="274" cy="230" r="4" fill="#fff"/><path d="M172 206 q18 -10 36 -2 M252 204 q18 -8 36 2" stroke="${brow}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  const glasses = c.glasses ? `<g fill="none" stroke="#2E2A45" stroke-width="6"><circle cx="190" cy="236" r="30"/><circle cx="270" cy="236" r="30"/><path d="M220 236 h20"/></g>` : '';
  const ear = c.earrings ? `<circle cx="128" cy="276" r="9" fill="#FFD25A"/><circle cx="332" cy="276" r="9" fill="#FFD25A"/>` : '';
  const beard = c.beard ? `<path d="M134 234 q-4 140 96 146 q100 -6 96 -146 q-8 40 -26 62 q-70 26 -140 0 q-18 -22 -26 -62z" fill="${hr}" opacity=".92"/>` : '';
  const mouth = `<g class="mouth"><path class="m-shut" d="M206 310 q24 18 48 0" stroke="#7A2E3A" stroke-width="7" fill="none" stroke-linecap="round"/><g class="m-open"><ellipse cx="230" cy="314" rx="22" ry="15" fill="#5A1E2C"/><ellipse cx="230" cy="322" rx="12" ry="5" fill="#E8586E"/><rect x="214" y="301" width="32" height="6" rx="3" fill="#fff"/></g></g>`;
  const s = `${back}<path d="M50 560 q10 -170 180 -180 q170 10 180 180z" fill="${c.top}"/><path d="M182 392 q48 40 96 0 l-10 -40 h-76z" fill="${sk}"/><rect x="198" y="300" width="64" height="84" fill="${sk}"/>
    <ellipse cx="230" cy="240" rx="104" ry="118" fill="${sk}"/><ellipse cx="128" cy="248" rx="16" ry="26" fill="${sk}"/><ellipse cx="332" cy="248" rx="16" ry="26" fill="${sk}"/>
    <ellipse cx="166" cy="280" rx="20" ry="12" fill="#FF6F8A" opacity=".25"/><ellipse cx="294" cy="280" rx="20" ry="12" fill="#FF6F8A" opacity=".25"/>
    <path d="M226 250 q-10 34 4 40" stroke="#17122E" stroke-width="4" fill="none" opacity=".35"/>${front}${eyes}${glasses}${ear}${beard}${mouth}`;
  return `<svg class="bust ${cls}" viewBox="0 0 460 560" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}
const INES = { skin: '#C98B62', hair: '#22160F', style: 'curly', top: '#F2C14E', earrings: true };
const appStyle = a => Object.assign({ style: a.fem ? ({ lea: 'ponytail', florence: 'long', maude: 'bun' }[a.id] || 'long') : (a.id === 'karim' ? 'curly' : 'short'), top: { lea: '#2BB673', samuel: '#E2483D', karim: '#FF9F43', florence: '#3D7BE0', maude: '#9B5DE5', hugo: '#E05297' }[a.id] || '#3D7BE0', beard: a.id === 'hugo', glasses: a.id === 'maude' }, a);

/* ---- small job icons ---- */
const ICONS = {
  camp: '<path d="M8 40 L24 10 L40 40Z" fill="#fff"/><path d="M24 10 L24 40" stroke="#2BB673" stroke-width="3"/><path d="M19 40 L24 30 L29 40Z" fill="#2BB673"/>',
  sauveteur: '<circle cx="24" cy="24" r="15" fill="none" stroke="#fff" stroke-width="7"/><path d="M24 9 v6 M24 33 v6 M9 24 h6 M33 24 h6" stroke="#E2483D" stroke-width="7"/>',
  terrasse: '<path d="M14 8 h20 l-3 14 q-7 6 -14 0z" fill="#fff"/><path d="M24 22 v14 M16 38 h16" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><path d="M17 13 h14" stroke="#FF9F43" stroke-width="3"/>',
  velo: '<circle cx="13" cy="30" r="8" fill="none" stroke="#fff" stroke-width="4"/><circle cx="35" cy="30" r="8" fill="none" stroke="#fff" stroke-width="4"/><path d="M13 30 l8 -14 h10 l4 14 M21 16 l6 14" stroke="#fff" stroke-width="3.5" fill="none" stroke-linejoin="round"/>',
  boutique: '<circle cx="24" cy="24" r="16" fill="#fff"/><circle cx="24" cy="24" r="11" fill="none" stroke="#9B5DE5" stroke-width="1.5" opacity=".6"/><circle cx="24" cy="24" r="5" fill="#9B5DE5"/><circle cx="24" cy="24" r="1.6" fill="#fff"/>',
  cuisine: '<path d="M8 22 h26 v6 q0 8 -8 8 h-10 q-8 0 -8 -8z" fill="#fff"/><path d="M34 24 h8" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M16 16 q-3 -5 0 -9 M24 16 q-3 -5 0 -9" stroke="#fff" stroke-width="3" fill="none"/>',
};
const iconSVG = (id, size = 40) => `<svg class="jicon" viewBox="0 0 48 48" width="${size}" height="${size}" style="background:${JOB(id).color}">${ICONS[id]}</svg>`;
