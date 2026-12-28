// Original gear illustrations. Every piece is drawn in a 200 x 200 box with one
// light source (top left), then placed in the scene it belongs to.
let artId = 0, defs = [], made = {};

// ---------- paint box ----------
// Colours can carry opacity and position: '#fff:.4@.2'
const stops = list => list.map((s, i) => {
  const [, c, o, at] = s.match(/^([^:@]+)(?::([\d.]+))?(?:@([\d.]+))?$/);
  return `<stop offset="${at ?? +(i / (list.length - 1)).toFixed(3)}" stop-color="${c}"${o ? ` stop-opacity="${o}"` : ''}/>`;
}).join('');
const define = (key, make) => { if (!made[key]) { const id = 'g' + ++artId; made[key] = `url(#${id})`; defs.push(make(id)); } return made[key]; };
const DIR = { r: [0, 0, 1, 0], d: [0, 0, 0, 1], dr: [0, 0, 1, 1], ur: [0, 1, 1, 0] };
// dir is a name (relative to the shape) or [x1, y1, x2, y2] in drawing units
const lin = (dir, ...c) => define('l' + dir + c, id => { const [a, b, x, y] = DIR[dir] || dir; return `<linearGradient id="${id}" x1="${a}" y1="${b}" x2="${x}" y2="${y}"${DIR[dir] ? '' : ' gradientUnits="userSpaceOnUse"'}>${stops(c)}</linearGradient>`; });
const rad = (x, y, r, ...c) => define('r' + [x, y, r] + c, id => `<radialGradient id="${id}" cx="${x}" cy="${y}" r="${r}">${stops(c)}</radialGradient>`);
const clip = d => define('c' + d, id => `<clipPath id="${id}"><path d="${d}"/></clipPath>`);
// Collects the gradients a drawing used and puts them in front of it
function sheet(draw) { const was = [defs, made]; defs = []; made = {}; const body = draw(), out = `<defs>${defs.join('')}</defs>${body}`; [defs, made] = was; return out; }

const path = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
const stroke = (d, color, w, extra = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const ell = (x, y, a, b = a) => `M${x - a} ${y}a${a} ${b} 0 1 0 ${2 * a} 0a${a} ${b} 0 1 0 ${-2 * a} 0Z`;
const box = (x, y, w, h, r) => `M${x + r} ${y}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}h${-(w - 2 * r)}q${-r} 0 ${-r} ${-r}v${-(h - 2 * r)}q0 ${-r} ${r} ${-r}Z`;

// A solid form: base colour, graphics, soft edge shading, then a light rim
const solid = (d, fill, k = 1, inside = '') => `<path d="${d}" fill="${fill}"/><g clip-path="${clip(d)}">${inside}<g fill="none" stroke="#070a26" stroke-opacity=".085" transform="translate(${-1.6 * k} ${-2 * k})">${[18, 11, 6].map(w => `<path d="${d}" stroke-width="${w * k}"/>`).join('')}</g><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="${2.6 * k}" transform="translate(${.9 * k} ${1.1 * k})"/></g>`;
// A round bar: rope, frame, shaft
const tube = (d, lo, mid, hi, w) => stroke(d, lo, w) + `<g transform="translate(${-w * .06} ${-w * .1})">${stroke(d, mid, w * .72)}</g><g transform="translate(${-w * .14} ${-w * .2})">${stroke(d, hi, w * .2, 'opacity=".9"')}</g>`;
// Glossy ball lighting over whatever is on the ball
const orb = (x, y, r) => path(ell(x, y, r), rad(.36, .3, .74, '#fff:.42@0', '#fff:0@.38', '#050620:0@.55', '#050620:.3@.82', '#050620:.62@1'))
  + `<g transform="translate(${x - r * .36} ${y - r * .46}) rotate(-34)">${path(ell(0, 0, r * .34, r * .18), rad(.5, .5, .5, '#fff:.9', '#fff:0'))}</g>`
  + stroke(`M${x + r * .28} ${y + r * .87}A${r * .92} ${r * .92} 0 0 0 ${x + r * .87} ${y + r * .3}`, '#fff', r * .035, 'opacity=".45"');
const steel = dir => lin(dir, '#6d7590', '#f6f8fd@.22', '#aab2c8@.45', '#fff@.62', '#848ca6');

// Strings for rackets, clipped to the frame
function strings(cx, cy, rx, ry, gap) {
  let d = '';
  for (let x = cx - rx + gap / 2; x <= cx + rx; x += gap) d += `M${x} ${cy - ry}V${cy + ry}`;
  for (let y = cy - ry + gap / 2; y <= cy + ry; y += gap) d += `M${cx - rx} ${y}H${cx + rx}`;
  return `<g clip-path="${clip(ell(cx, cy, rx, ry))}">${path(ell(cx, cy, rx, ry), '#fff', 'opacity=".14"')}<path d="${d}" stroke="#1a2050" stroke-opacity=".35" stroke-width="1.3" transform="translate(.8 1)"/><path d="${d}" stroke="#fff" stroke-width="1.15"/></g>`;
}
const tennisBall = (x, y, r) => `<g>${path(ell(x, y, r), '#d8f032')}<g clip-path="${clip(ell(x, y, r))}">${stroke(`M${x - r * .95} ${y - r * .75}Q${x + r * .1} ${y} ${x - r * .55} ${y + r}M${x + r * .75} ${y - r}Q${x} ${y - r * .05} ${x + r} ${y + r * .62}`, '#fff', r * .15)}</g>${orb(x, y, r)}</g>`;

const GEAR = {
  skis: () => {
    const S = 'M0-94C9-94 12-80 11-64L7-4 10 70Q11 90 0 90-11 90-10 70L-7-4-11-64C-12-80-9-94 0-94Z';
    const ski = x => `<g transform="translate(${x} 100)">${solid(S, lin('r', '#9fb714', '#eaff52@.35', '#cde62b@.7', '#93a912'), .7,
      path('M-14-58L14-68V-46L-14-34Z', lin('r', '#1b2690', '#4658e0', '#17206f')) + path('M-14-30L14-42V-38L-14-26Z', '#fff') + path('M-14 42L14 54V80L-14 66Z', lin('r', '#1b2690', '#4658e0', '#17206f')) + path('M-14 36L14 48V51L-14 39Z', '#fff') + path('M-12-96H12V-82Q0-76-12-82Z', '#0f1440') + path('M-7-90L-3-90 -2 88-6 88Z', '#fff', 'opacity=".28"'))}
      ${solid(box(-8, -19, 16, 17, 4), lin('d', '#4a4f6e', '#171a30'), .5)}${path('M-5-1H5V17H-5Z', steel('r'))}${solid(box(-8.500, 15, 17, 21, 4), lin('d', '#e6473c', '#8d130c'), .5)}${path(box(-4.500, 20, 9, 5, 2), '#14162b')}</g>`;
    return `<g transform="rotate(26 100 100)">${ski(80)}${ski(119)}</g>`;
  },
  snowboard: () => {
    const p = 'M72 42Q71 6 100 6 129 6 128 42 121 100 128 158 129 194 100 194 71 194 72 158 79 100 72 42Z';
    const bind = (y, r) => `<g transform="translate(100 ${y}) rotate(${r})">${path(ell(1, 5, 31, 14), rad(.5, .5, .5, '#03051c:.6', '#03051c:0'))}${solid(box(-28, -11, 56, 22, 10), lin('d', '#565b7c', '#14162c'), .7)}${solid(box(-15, -14, 8, 28, 3.500), steel('d'), .35)}${solid(box(6, -14, 8, 28, 3.500), steel('d'), .35)}${path(box(-3, -4, 6, 8, 2), '#d8f032')}</g>`;
    return `<g transform="rotate(-28 100 100)">${solid(p, lin('d', '#1b2a9e', '#2b48d8@.45', '#111a66'), 1,
      path('M60 0H140V84H60Z', lin('d', '#ff5a3c', '#ff9a4d@.55', '#ffd27a')) + path(ell(100, 52, 17), lin('d', '#fff6d8', '#ffd166')) + path('M60 84L80 60 92 74 108 54 124 76 140 62V112H60Z', lin('d', '#5a3fb0', '#2b2f9e')) + path('M80 60L87 69 80 73 74 67ZM108 54L117 66 108 71 101 63Z', '#fff', 'opacity=".9"')
      + path('M60 200L92 134 106 156 122 128 150 200Z', lin('d', '#fff', '#b9c9f5')) + path('M106 156L122 128 150 200H118Z', '#8fa4e6', 'opacity=".75"') + path('M78 6L88 4 92 196 80 196Z', '#fff', 'opacity=".2"'))}${bind(76, 12)}${bind(126, -8)}</g>`;
  },
  skates: () => {
    const boot = 'M60 32Q84 34 108 26 110 72 121 88 154 96 166 114 173 130 165 141L58 141Q47 116 55 88 63 62 60 32Z';
    return `${solid(boot, lin('dr', '#ffffff', '#f3f5fb@.45', '#b9c2da'), 1.1, path('M56 28L80 30Q83 72 72 98 66 124 74 144H50Q44 116 54 88 62 62 56 28Z', '#8e9abc', 'opacity=".4"') + stroke('M76 34Q82 74 70 100 65 122 72 142M121 88Q112 100 116 141M126 128Q148 120 168 126', '#9aa5c4', 1.6, 'opacity=".9"') + path('M88 34L106 29Q108 74 120 90L104 100Q90 74 88 34Z', '#d6dcec'))}
    ${solid('M57 25Q84 26 111 17L113 35Q86 42 58 40Z', lin('r', '#1b2690', '#4a5dea@.4', '#161f70'), .6)}
    ${tube('M90 48L110 54M91 62L112 67M94 76L116 80M99 90L122 91', '#7b84a3', '#f4f6fc', '#fff', 4)}
    ${stroke('M110 54Q126 46 122 38M110 54Q128 60 134 52', '#e9edf8', 2.6)}
    ${solid('M55 138H167Q170 144 164 150H57Q52 146 55 138Z', lin('d', '#3a3f5e', '#0e1023'), .5)}
    ${path('M70 149H90L85 165H73ZM131 149H153L148 165H134Z', steel('r'))}
    ${solid('M46 163H164Q177 161 179 149L187 151Q186 175 166 175H52Q46 172 46 163Z', lin('d', '#fbfcff', '#98a2bd@.5', '#5d6682'), .5)}${stroke('M52 166H164Q176 165 181 155', '#fff', 1.4, 'opacity=".95"')}`;
  },
  hockey: () => {
    const puck = 'M112 150V163Q141 181 170 163V150Z';
    return `${tube('M162 10L90 144Q82 160 64 163L30 166', '#0c1030', lin([162, 10, 30, 166], '#3548d6', '#1b2690@.4', '#2c3fd0@.7', '#1a2488'), '#a9b6ff', 13)}
    ${tube('M162 10L143 45', '#08091a', '#2c2f48', '#8a90b4', 14)}${stroke('M156 14L166 19M151 23L161 28M146 32L156 37', '#666c92', 1.6)}
    ${stroke('M118 92L108 111', '#d8f032', 9)}${stroke('M116 91L106 110', '#fff', 2, 'opacity=".7"')}
    ${tube('M76 161Q70 163 60 164L30 167', '#0a0b1c', '#2b2e48', '#7f86ad', 16)}${stroke('M69 154L67 171M58 156L57 173M47 157L46 174M36 158L36 175', '#666c92', 1.8)}
    ${path(puck, lin('r', '#05060f', '#4b5070@.3', '#10122a@.7', '#000'))}${stroke('M113 156Q141 174 169 156', '#6d7398', 1.2, 'stroke-dasharray="1.500 3"')}${path(ell(141, 150, 29, 12.500), lin('dr', '#6d7398', '#262941@.5', '#14162b'))}${stroke('M114 148Q124 138 146 138', '#fff', 1.6, 'opacity=".6"')}`;
  },
  golf: () => {
    const shaft = (r, head) => `<g transform="rotate(${r} 100 190)">${path('M97.500 52H102.500L102 152H98Z', steel('r'))}${solid('M94 10Q100 4 106 10L104 60H96Z', lin('r', '#0d0f22', '#565c80@.35', '#15172c'), .45)}${stroke('M96 22H104M96 30H104M96 38H104M97 46H103', '#7a81a6', 1)}${head}</g>`;
    const iron = solid('M95 146H105L108 156Q130 155 137 171 124 186 95 177Z', lin('dr', '#ffffff', '#c3cbdf@.45', '#6f7893'), .6, stroke('M104 164L130 163M104 168L131 168M104 172L128 173', '#5d6682', 1.1)) + path(box(95.500, 138, 9, 7, 2), '#d4231c');
    const wood = solid('M95 144H105L108 154Q142 148 149 170 140 193 106 187 90 182 93 164Z', lin('dr', '#5d70ff', '#2334b8@.4', '#0c1250'), .8, path('M92 172Q120 182 150 168V200H90Z', '#080c3a', 'opacity=".5"')) + `<g transform="rotate(8 118 163)">${path(ell(118, 163, 13, 4), rad(.5, .5, .5, '#fff:.85', '#fff:0'))}</g>` + path(box(95.500, 137, 9, 7, 2), '#d8f032');
    let dots = ''; for (let i = 0; i < 26; i++) { const a = i * 2.4, q = 2.9 * Math.sqrt(i); dots += `M${(36 + q * Math.cos(a)).toFixed(1)} ${(170 + q * Math.sin(a)).toFixed(1)}h.1`; }
    return `<g transform="translate(-10 0)">${shaft(-22, iron)}${shaft(2, iron)}${shaft(24, wood)}</g>${path(ell(36, 170, 16), '#fbfcff')}${stroke(dots, '#b4bdd4', 2.1)}${orb(36, 170, 16)}`;
  },
  kayak: () => {
    const hull = 'M92-8Q127 46 127 100 127 154 92 208 57 154 57 100 57 46 92-8Z', deck = 'M92 10Q114 56 114 100 114 146 92 190 70 146 70 100 70 56 92 10Z';
    const blade = (y, t) => `<g transform="translate(150 ${y}) scale(1 ${t})">${solid('M-3 0Q-14-14-10-34-6-46 1-46 11-42 11-26 11-8 3 0Z', lin('dr', '#fff', '#dfe6f5@.5', '#8f9bbd'), .5, path('M-14-46H14V-34H-14Z', '#e2382f'))}</g>`;
    return `<g transform="rotate(42 100 100)">${solid(hull, lin('r', '#c25a05', '#ffae2e@.3', '#ff9a1a@.6', '#a34503'), 1.2)}
      ${solid(deck, lin('r', '#ffc24d', '#ffe39a@.35', '#ffb233@.7', '#e58a10'), .7, path('M88 8L93 8 91 192 86 192Z', '#fff', 'opacity=".35"'))}
      ${path(ell(92, 104, 21, 36), lin('d', '#40465f', '#0f1122'))}${path(ell(92, 105, 16.500, 31), lin('d', '#02030c', '#23273f'))}${solid('M79 116Q92 102 105 116L103 134Q92 139 81 134Z', lin('d', '#e6473c', '#8d130c'), .6)}${stroke('M74 84Q92 60 110 84', '#8c94b8', 1.8, 'opacity=".8"')}
      ${stroke('M80 40L105 58M104 40L79 58M78 58H106', '#14162b', 2.2)}${path(ell(92, 163, 9, 11), lin('d', '#40465f', '#0f1122'))}${stroke('M86 158Q92 152 98 158', '#8c94b8', 1.4)}
      ${path('M147.500 26H152.500V174H147.500Z', steel('r'))}${path('M146.500 74H153.500V88H146.500ZM146.500 112H153.500V126H146.500Z', '#14162b')}${blade(44, 1)}${blade(156, -1)}</g>`;
  },
  sup: () => {
    const b = 'M92-6Q129 26 126 112 124 178 108 204H76Q60 178 58 112 55 26 92-6Z';
    return `<g transform="rotate(-38 100 100)">${solid(b, lin('r', '#c5d6e6', '#ffffff@.3', '#eef5fb@.65', '#9db4cb'), 1.2,
      path('M50-10H134V44Q92 66 50 44Z', lin('d', '#ff4d33', '#ff9a4d')) + path('M50 44Q92 66 134 44V52Q92 74 50 52Z', '#ffd166') + path('M50 178Q92 160 134 178V210H50Z', lin('d', '#ff9a4d', '#e2382f')) + path('M70 0L78-4 74 206 66 206Z', '#fff', 'opacity=".35"'))}
      ${solid(box(69, 82, 46, 82, 11), lin('dr', '#35c3d8', '#1490ac@.5', '#0a5f7a'), .7, stroke('M66 94H118M66 104H118M66 114H118M66 124H118M66 134H118M66 144H118M66 154H118', '#0b6a86', 2, 'opacity=".6"'))}${solid(box(86, 119, 12, 6, 3), lin('d', '#40465f', '#0f1122'), .3)}
      ${path('M147 22H152V152H147Z', lin('r', '#0b0d1e', '#596089@.4', '#14162b'))}${solid(box(139, 14, 21, 9, 4.500), lin('d', '#40465f', '#0f1122'), .4)}${solid('M147 146H152Q163 158 162 180 158 200 149.500 200 141 200 137 180 136 158 147 146Z', lin('dr', '#ff9a4d', '#f2542f@.5', '#a8250f'), .6)}</g>`;
  },
  tennis: () => `<g transform="rotate(38 100 100)">${strings(100, 54, 38, 49, 7.6)}
      ${tube('M80 97Q92 116 97 140M120 97Q108 116 103 140', '#0d1452', '#2a3cc8', '#9fb0ff', 7.5)}${tube(ell(100, 54, 40, 51), '#0d1452', lin([60, 0, 140, 110], '#5468f5', '#2434b4@.5', '#3448d8'), '#b9c5ff', 9)}
      ${stroke('M62 40Q66 14 92 5', '#d8f032', 5)}${stroke('M138 68Q134 94 108 103', '#fff', 4)}${tube('M85 108Q100 114 115 108', '#0d1452', '#2a3cc8', '#9fb0ff', 6)}
      ${solid(box(91, 134, 18, 68, 6), lin('r', '#0b0d1e', '#565d85@.35', '#1a1d36@.7', '#07081a'), .6, stroke('M88 142L112 150M88 153L112 161M88 164L112 172M88 175L112 183M88 186L112 194', '#7a82ab', 1.5))}${solid(box(89, 196, 22, 8, 3), lin('d', '#e6473c', '#8d130c'), .4)}</g>${tennisBall(154, 148, 21)}`,
  badminton: () => `<g transform="rotate(-36 100 100)">${strings(92, 40, 30, 38, 5.6)}${tube(ell(92, 40, 32, 40), '#6d0d08', lin([60, 0, 124, 80], '#ff6a5c', '#d4231c@.5', '#f04438'), '#ffd0c9', 6.5)}
      ${path('M90 80H94L94.500 146H89.500Z', steel('r'))}${path(box(87, 78, 10, 9, 3), '#14162b')}${solid(box(85, 142, 14, 60, 5), lin('r', '#141c6b', '#5668f0@.35', '#1c2896@.7', '#0c1250'), .5, stroke('M82 150L102 158M82 161L102 169M82 172L102 180M82 183L102 191', '#a9b6ff', 1.3))}</g>
      <g transform="rotate(30 60 150)">${path('M32 108Q60 100 88 108L71 156H49Z', lin('r', '#c3cce0', '#ffffff@.3', '#f1f4fb@.6', '#a4aec9'))}${stroke('M41 107L53 156M51 105L57 156M60 104V156M69 105L63 156M79 107L67 156', '#8b96b5', 1.4)}${stroke('M38 124Q60 118 82 124M44 140Q60 135 76 140', '#5d6b93', 1.6)}${path('M32 108Q34 100 41 107 45 98 51 105 55 97 60 104 65 97 69 105 75 98 79 107 86 100 88 108Q60 100 32 108Z', '#fff')}
      ${solid('M49 154H71Q74 178 60 178 46 178 49 154Z', lin('r', '#d9a35e', '#ffe2b4@.35', '#c98a42'), .6)}${path('M48.500 153H71.500V160H48.500Z', lin('r', '#8d130c', '#f04438@.4', '#8d130c'))}</g>`,
  basketball: () => {
    const seam = 'M100 22V178M22 100H178M45 44Q84 100 45 156M155 44Q116 100 155 156';
    const grain = define('grain', id => `<pattern id="${id}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><circle cx="1.300" cy="1.300" r=".85" fill="#5e2003" fill-opacity=".34"/><circle cx="3.700" cy="3.500" r=".8" fill="#ffd9b0" fill-opacity=".3"/></pattern>`);
    return `${path(ell(100, 100, 78), rad(.38, .32, .75, '#ffab5c', '#f27f2a@.4', '#cf5510@.78', '#8b3206'))}${path(ell(100, 100, 78), grain)}<g clip-path="${clip(ell(100, 100, 78))}">${stroke(seam, '#ffc48f', 6.4, 'opacity=".35" transform="translate(1.200 1.400)"')}${stroke(seam, '#24100a', 4.6)}</g>${orb(100, 100, 78)}`;
  },
  soccer: () => {
    const pent = (cx, cy, r, a) => 'M' + Array.from({ length: 5 }, (_, i) => { const t = (a + i * 72) * Math.PI / 180; return (cx + r * Math.cos(t)).toFixed(1) + ' ' + (cy + r * Math.sin(t)).toFixed(1); }).join('L') + 'Z';
    let s = '', l = ''; const dark = lin('dr', '#4a5180', '#14162b');
    for (let i = 0; i < 5; i++) {
      const a = -90 + i * 72, t = a * Math.PI / 180, x = 100 + 73 * Math.cos(t), y = 100 + 73 * Math.sin(t), u = (a + 36) * Math.PI / 180, v = [100 + 55 * Math.cos(u), 100 + 55 * Math.sin(u)];
      s += path(pent(x, y, 25, a + 180), dark); l += `M${100 + 27 * Math.cos(t)} ${100 + 27 * Math.sin(t)}L${100 + 48 * Math.cos(t)} ${100 + 48 * Math.sin(t)}`;
      for (const k of [-1, 1]) { const e = (a + (k < 0 ? 0 : 72)) * Math.PI / 180, z = e - k * .3; l += `M${v[0]} ${v[1]}L${100 + 62 * Math.cos(z)} ${100 + 62 * Math.sin(z)}`; } l += `M${v[0]} ${v[1]}L${100 + 80 * Math.cos(u)} ${100 + 80 * Math.sin(u)}`;
    }
    return `${path(ell(100, 100, 76), '#fbfcff')}<g clip-path="${clip(ell(100, 100, 76))}">${stroke(l, '#a9b3cd', 2.4)}${s}${path(pent(100, 100, 28, -90), dark)}${stroke(pent(100, 100, 28, -90), '#8089b8', 1, 'opacity=".7"')}</g>${orb(100, 100, 76)}`;
  },
  tabletennis: () => {
    const bat = (r, x, a, b, c) => `<g transform="translate(${x} 0) rotate(${r} 100 100)">${solid('M91 100H109L113 178Q100 187 87 178Z', lin('r', '#a86a2c', '#ffdca6@.35', '#e0a45c@.6', '#8f5519'), .6, stroke('M97 112L95 182M104 112L106 182', '#a86a2c', 1.1, 'opacity=".6"'))}${path(ell(101.5, 68, 48), '#7c4a18')}${solid(ell(100, 66, 47), rad(.35, .28, .85, a, b, c), .9, `<g transform="rotate(-32 80 44)">${path(ell(80, 42, 26, 9), rad(.5, .5, .5, '#fff:.55', '#fff:0'))}</g>`)}${solid('M66 98Q100 114 134 98L113 126H87Z', lin('d', '#f2c07c', '#b87a36'), .5)}</g>`;
    return bat(-34, -22, '#5d6488', '#262a44', '#0c0e20') + bat(28, 22, '#ff6a5c', '#d4231c', '#7d0e08') + path(ell(100, 172, 15.5), '#fffaf0') + orb(100, 172, 15.5);
  },
  climb: () => {
    const coil = [60, 49, 38].map((r, i) => { const d = ell(76, 116, r, r * .92), a = i % 2; return tube(d, a ? '#8a4a00' : '#8d1f0a', a ? '#ffab2e' : '#f2542f', '#ffe2c4', 12.5) + stroke(d, a ? '#d4231c' : '#23309b', 3.6, 'stroke-dasharray="4 11"'); }).join('');
    return `${coil}${tube('M64 60Q78 92 92 172', '#8d1f0a', '#f2542f', '#ffe2c4', 13)}${stroke('M64 60Q78 92 92 172', '#23309b', 3.8, 'stroke-dasharray="4 11"')}
      ${solid('M102 98Q98 38 148 33 198 38 196 98Z', lin('dr', '#ffffff', '#eef2fa@.45', '#a6b1cd'), 1.1, path('M148 28Q200 36 200 100H168Q172 58 148 28Z', '#8e9abc', 'opacity=".3"') + path('M140 30H154L156 100H140Z', lin('d', '#f04438', '#b3180f')))}
      ${[['M116 60L132 52V72L118 80Z'], ['M164 52L180 60 180 80 166 72Z']].map(([d]) => path(d, lin('d', '#0c0e20', '#474d70'))).join('')}
      ${solid('M96 94Q148 86 202 94V104Q148 116 96 104Z', lin('d', '#3a3f5e', '#0e1023'), .5)}${stroke('M116 108Q124 130 140 134M182 108Q176 124 168 128', '#23273f', 3.4)}
      ${tube('M138 142Q138 124 156 124H168Q184 124 182 142L176 178Q172 191 158 189 147 187 145 176Z', '#5d6682', '#d3dae9', '#fff', 9.5)}${tube('M140 146L145.500 174', '#8d130c', '#f04438', '#ffc9c2', 9)}`;
  },
  tent: () => {
    const body = 'M20 158Q40 58 100 42 160 58 180 158Z';
    return `${stroke('M100 42L2 164M150 78L198 164', '#f4f6fc', 1.6, 'opacity=".85"')}
    ${solid(body, lin('dr', '#ffb05a', '#f2682f@.4', '#b5360f'), 1.2, path('M100 40Q152 60 186 160H124Q128 90 100 40Z', '#7f1f05', 'opacity=".38"') + path('M12 160Q34 58 100 40 62 76 56 160Z', '#ffd49a', 'opacity=".38"'))}
    ${path('M100 46Q78 92 70 158H122Q122 92 100 46Z', lin('d', '#5a1c08', '#ffcf6b@.62', '#fff0bd'))}${path('M78 158Q90 140 104 144 116 146 118 158Z', lin('d', '#4658e0', '#1b2690'))}${path(ell(97, 116, 4.5, 6), '#fff8dc')}${stroke('M97 72V110', '#5a1c08', 1.2)}
    ${solid('M100 46Q78 92 70 158H84Q74 120 100 46Z', lin('r', '#ff9a4d', '#c4430f'), .5)}${solid('M100 46Q124 92 124 158H112Q118 110 100 46Z', lin('r', '#ff9a4d', '#c4430f'), .5)}
    ${tube('M20 158Q40 58 100 42 160 58 180 158', '#5d6682', '#dbe2f0', '#fff', 4.4)}${tube('M56 158Q66 74 100 42 140 76 148 158', '#5d6682', '#dbe2f0', '#fff', 3)}
    ${solid('M72 54Q100 30 130 56 116 66 100 62 84 66 72 54Z', lin('d', '#5668f0', '#1b2690'), .7)}
    ${path('M14 156H186L190 165H10Z', lin('d', '#7a2408', '#3b0f02'))}${stroke('M2 158V170M198 158V170', '#cfd6e6', 4)}`;
  },
  bike: () => {
    const wheel = x => `${path(ell(x, 128, 38.5), '#fff', 'opacity=".08"')}${stroke(Array.from({ length: 9 }, (_, i) => { const t = i * Math.PI / 9 + .1; return `M${(x - 33 * Math.cos(t)).toFixed(1)} ${(128 - 33 * Math.sin(t)).toFixed(1)}L${(x + 33 * Math.cos(t)).toFixed(1)} ${(128 + 33 * Math.sin(t)).toFixed(1)}`; }).join(''), '#dfe6f4', .9)}${stroke(ell(x, 128, 33), '#aab4cd', 3.4)}${stroke(ell(x, 128, 33.6), '#fff', 1.1)}${stroke(ell(x, 128, 38), '#0a0b1a', 7.4)}${stroke(`M${x - 34} 110A38 38 0 0 1 ${x + 6} 91`, '#7a82ab', 1.8)}${path(ell(x, 128, 5.5), steel('d'))}`;
    const F = (d, w = 8) => tube(d, '#6f820a', '#d3ec2e', '#fbffd0', w);
    return `${wheel(44)}${wheel(156)}${F('M44 128L76 74M44 128H92', 5.5)}${tube('M156 128L139 66', '#5d6682', '#dbe2f0', '#fff', 6.5)}${F('M76 76L136 70M92 128L138 74M92 128L72 62')}${F('M136 54L140 76', 10)}
      ${path('M70 46H74L76 68H72Z', steel('r'))}${solid('M46 44Q62 36 90 44 92 50 84 51L66 54Q48 54 46 44Z', lin('d', '#565c80', '#0e1023'), .6)}
      ${tube('M136 54L132 44 154 38Q168 40 160 56', '#07081a', '#2f3350', '#9aa2c8', 7)}${stroke('M44 128Q66 118 92 118M44 132Q66 140 92 140', '#3a3f5e', 1.8)}
      ${path(ell(92, 128, 13), steel('dr'))}${path(ell(92, 128, 8.5), '#14162b')}${path(ell(92, 128, 4), steel('d'))}${tube('M92 128L104 148', '#5d6682', '#dbe2f0', '#fff', 5)}${solid(box(97, 146, 18, 6, 2.5), lin('d', '#40465f', '#0f1122'), .3)}`;
  },
  yoga: () => `<g transform="rotate(-24 100 100)">${solid('M34 70H166V138H34Q22 128 22 104 22 80 34 70Z', lin('d', '#7a3fd0', '#c79bff@.2', '#8d55dd@.48', '#4a1f8c'), 1.1, stroke('M20 82H170M20 126H170', '#fff', 1, 'opacity=".18"'))}
      ${path(ell(165, 104, 18, 34), lin('dr', '#e6d2ff', '#a675e8@.6', '#6a35b5'))}${stroke('M165 76Q178 82 178 104 178 128 165 132 153 128 153 104 154 86 165 84 173 88 173 104 172 120 165 122 158 118 158 104 159 94 165 93 169 96 169 104', '#4a1f8c', 2.6)}
      ${[56, 120].map(x => solid(`M${x} 69H${x + 13}V139H${x}Z`, lin('d', '#e08a10', '#ffe0a0@.22', '#ffb02e@.5', '#a85c00'), .5)).join('')}${path('M54 96H71V110H54ZM118 96H135V110H118Z', lin('d', '#40465f', '#0f1122'))}${tube('M63 72Q94 24 127 72', '#8a4a00', '#ffb02e', '#ffe9bd', 7.5)}</g>`
};

// ---------- scenes, 400 x 300 ----------
const pine = (x, y, h, c) => `<path d="M${x} ${y - h}L${x + h * .22} ${y - h * .58}H${x + h * .12}L${x + h * .3} ${y - h * .26}H${x + h * .15}L${x + h * .36} ${y}H${x - h * .36}L${x - h * .15} ${y - h * .26}H${x - h * .3}L${x - h * .12} ${y - h * .58}H${x - h * .22}Z" fill="${c}"/>`;
const glow = (x, y, a, b, c, o) => path(ell(x, y, a, b), rad(.5, .5, .5, `${c}:${o}`, `${c}:${o * .4}@.45`, `${c}:0`));
const SURFACE = {
  snow: () => path('M0 0H400V300H0Z', lin('d', '#3f8fe0', '#8cc6f3@.42', '#e3f3fd@.75')) + glow(318, 52, 130, 130, '#fff6dc', .95)
    + path('M0 176L46 122 84 156 138 88 190 150 226 116 282 170 330 104 400 168V230H0Z', lin('d', '#c3dcf4', '#e8f3fc'))
    + path('M0 210L58 150 96 186 156 116 214 184 262 146 318 200 368 152 400 178V260H0Z', lin('d', '#6f9fd6', '#b9d5ef')) + path('M156 116L180 144 164 152 152 142 138 156 122 156ZM58 150L74 165 60 172 50 166 40 168ZM262 146L278 162 264 168 246 160ZM368 152L384 166 370 172 354 166Z', '#fff')
    + [[18, 226, 34], [40, 230, 26], [352, 224, 38], [376, 230, 28], [330, 230, 22]].map(a => pine(...a, '#2f5f97')).join('')
    + path('M0 224Q90 186 200 214T400 206V300H0Z', lin('d', '#ffffff', '#cfe3f5')) + stroke('M-10 296Q110 236 230 262T420 226M-10 306Q110 246 230 272T420 236', '#a9c8e6', 3) + path('M0 262Q70 236 150 262T270 300H0Z', '#fff', 'opacity=".6"'),
  ice: () => path('M0 0H400V300H0Z', lin('d', '#0a1c44', '#1c4c92@.5', '#3b7cc4')) + [40, 104, 168, 232, 296, 360].map(x => glow(x, 26, 46, 40, '#cfe8ff', .95) + path(box(x - 15, 22, 30, 5, 2.5), '#fff')).join('')
    + path('M0 88H400V146H0Z', '#dff0ff', 'opacity=".16"') + stroke('M66 88V146M134 88V146M202 88V146M270 88V146M338 88V146', '#fff', 1.6, 'opacity=".45"') + path('M0 144H400V178H0Z', lin('d', '#ffffff', '#c9d8ea')) + path('M0 144H400V149H0Z', '#d4231c') + path('M0 172H400V178H0Z', '#f2b21a')
    + path('M0 178H400V300H0Z', lin('d', '#bfe0f5', '#f3fbff@.4', '#a8d2ee')) + path('M52 178H78L36 300H-14Z', '#2e5fc4', 'opacity=".75"') + path('M318 178H334L392 300H362Z', '#d4231c', 'opacity=".8"') + stroke(ell(196, 252, 112, 30), '#2e5fc4', 4, 'opacity=".55"')
    + [104, 168, 232, 296].map(x => path(`M${x - 9} 178H${x + 9}L${x + 14} 300H${x - 14}Z`, lin('d', '#fff:.75', '#fff:0'))).join('') + stroke('M20 214L84 200M286 284L360 262M120 292L168 282', '#fff', 1.6, 'opacity=".8"'),
  water: () => path('M0 0H400V160H0Z', lin('d', '#3aa3e0', '#a5dbf5@.6', '#fff0d2')) + glow(296, 112, 130, 96, '#fff3cf', 1) + path(ell(296, 108, 15), '#fffbe9')
    + path('M0 132Q50 96 110 118T220 112 320 124 400 104V170H0Z', lin('d', '#7fb9c4', '#b7dcdc')) + path('M0 150Q40 120 92 138T190 142 260 152H0ZM250 154Q320 124 400 138V160H250Z', lin('d', '#2f7f86', '#5aa7a4')) + [[20, 150, 26], [36, 152, 20], [58, 150, 28], [366, 152, 28], [384, 154, 22], [344, 154, 18]].map(a => pine(...a, '#1d5f69')).join('')
    + path('M0 152H400V300H0Z', lin('d', '#8fd4e6', '#2b9cc9@.32', '#0a5789')) + path('M270 152H322L352 300H238Z', lin('d', '#fff6d8:.85', '#fff6d8:0@.8')) + stroke('M24 178Q44 171 64 178T104 178M150 170Q166 165 182 170T214 170M20 216Q50 206 80 216T140 216M268 206Q290 198 312 206T356 206M210 250Q250 238 290 250T370 250M10 266Q50 254 90 266T170 266', '#e8fbff', 2.2, 'opacity=".7"') + stroke('M282 164H310M276 176H316M286 188H306M272 226H322', '#fff', 2.4, 'opacity=".75"'),
  court: () => path('M0 0H400V120H0Z', lin('d', '#2c1a3a', '#7a3b34')) + [58, 153, 248, 343].map(x => glow(x, 34, 66, 56, '#ffe1b0', .85) + path(box(x - 24, 16, 48, 30, 4), lin('d', '#fff8e6', '#ffd48c'))).join('') + path('M0 104H400V122H0Z', lin('d', '#b3180f', '#7a0f09'))
    + path('M0 120H400V300H0Z', lin('d', '#a8642a', '#e8ab60@.45', '#c98538')) + stroke(Array.from({ length: 15 }, (_, i) => `M${200 + (i - 7) * 26} 120L${200 + (i - 7) * 74} 300`).join(''), '#8a4d1b', 1.3, 'opacity=".55"') + stroke('M0 142H400M0 170H400M0 206H400M0 252H400', '#8a4d1b', 1, 'opacity=".28"')
    + path('M146 120H254L300 214H100Z', '#c42018', 'opacity=".82"') + stroke('M146 120L100 214H300L254 120', '#fff', 3.6) + stroke('M132 214A68 22 0 0 0 268 214M-4 262Q200 316 404 262', '#fff', 4) + [58, 153, 248, 343].map(x => { const k = (x - 200) * .5; return path(`M${x - 17} 120H${x + 17}L${x + k + 32} 262H${x + k - 32}Z`, lin('d', '#fff3d6:.55', '#fff3d6:0')); }).join(''),
  field: () => path('M0 0H400V160H0Z', lin('d', '#3f9be6', '#a9dcf8@.6', '#fff3d3')) + glow(76, 70, 120, 100, '#fff6d6', .95) + `<g fill="#fff" opacity=".85">${path(ell(250, 52, 34, 9), '#fff') + path(ell(268, 44, 22, 11), '#fff') + path(ell(340, 80, 28, 7), '#fff')}</g>`
    + path('M0 134Q30 104 62 124 84 98 118 122 150 100 182 126 214 102 250 124 284 96 318 124 352 100 400 122V166H0Z', lin('d', '#4f9d57', '#2d7a48')) + path('M0 146Q40 124 84 142T180 142 280 142 400 138V170H0Z', lin('d', '#2f7d45', '#1f6238'))
    + path('M0 156H400V300H0Z', lin('d', '#4fae58', '#2f8c43')) + [0, 2, 4, 6, 8].map(i => path(`M${40 + i * 40 - 20} 156H${60 + i * 40 - 20}L${-250 + i * 112.5 + 90} 300H${-250 + i * 112.5}Z`, '#8fdb7c', 'opacity=".38"')).join('') + stroke('M-6 196H406', '#fff', 3) + stroke('M80 300Q200 214 320 300', '#fff', 4.4) + path('M0 156H400V166H0Z', lin('d', '#143f27:.5', '#143f27:0')),
  trail: () => path('M0 0H400V220H0Z', lin('d', '#6fb6c9', '#cfe8dd@.55', '#fff1d0')) + glow(214, 104, 150, 100, '#fff5d8', .95)
    + path('M0 150L60 96 104 128 168 66 236 132 290 92 344 134 400 100V220H0Z', lin('d', '#8fbfc0', '#c5dfd2')) + path('M168 66L190 88 176 92 166 86 152 92 146 88ZM60 96L74 108 60 112 48 108Z', '#fff', 'opacity=".9"') + path('M0 178Q70 128 150 164T300 152 400 164V240H0Z', lin('d', '#5b9c8c', '#8dbfa5'))
    + [[8, 206, 60], [34, 210, 46], [58, 208, 66], [86, 212, 40], [306, 210, 44], [332, 208, 64], [362, 212, 52], [390, 208, 70]].map(a => pine(...a, lin('d', '#2f7468', '#1c4f4b'))).join('') + path('M0 204Q100 184 200 204T400 200V300H0Z', lin('d', '#4f8a5a', '#24513c')) + path('M176 204Q214 212 190 232 140 262 170 300H292Q250 262 232 236 226 214 206 203Z', lin('d', '#efd6a4', '#c39a62')) + pine(-2, 300, 86, '#143c36') + pine(404, 304, 98, '#143c36')
};
const scene = id => `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${sheet(SURFACE[id])}</svg>`;

// Where wear shows up on each piece (in gear coordinates)
const DAMAGE_AT = { skis: [99, 58, .6], snowboard: [98, 101, .95], skates: [98, 118], hockey: [124, 78, .55], golf: [118, 168, .8], kayak: [121, 65, .8], sup: [80, 70], tennis: [130, 64, 1], badminton: [58, 56, .8], basketball: [122, 74], soccer: [122, 74], tabletennis: [142, 74], climb: [120, 88, .8], tent: [48, 134], bike: [112, 100, .6], yoga: [96, 104] };

function damageMark(gear, level) {
  if (!level) return '';
  const [x, y, k = 1] = DAMAGE_AT[gear];
  const marks = {
    1: () => stroke('M-10 6L8-8M-4 9L11-3M-9-1L0-8', '#15172c', 2.2, 'opacity=".55" transform="translate(.9 1.100)"') + stroke('M-10 6L8-8M-4 9L11-3M-9-1L0-8', '#fff', 1.9),
    2: () => stroke('M-15-3L-24-7M14-8L23-13M12 3L20 9M-4 6L-8 15', '#0b0c1c', 1.7) + path('M-16-3Q-9-9-2-6 5-13 15-8 9-3 13 3 5 3 2 9-4 4-12 7-9 1-16-3Z', lin('dr', '#020209', '#3a3154')) + stroke('M-12 7Q-9 1-16-3M-12 7Q-4 4 2 9 5 3 13 3', '#fff', 1.4, 'opacity=".8"'),
    3: () => path('M-25-10L-8-5-2-15 6-3 25-7 11 6 17 15-2 9-13 15-10 4Z', lin('dr', '#010108', '#2c3050')) + stroke('M-25-10L-10 4-13 15-2 9 17 15 11 6 25-7', '#fff', 1.4, 'opacity=".7"') + stroke('M-25-10L-37-17M25-7L38-12M17 15L24 26M-13 15L-21 24', '#0a0b1c', 2.8)
  };
  return `<g transform="translate(${x} ${y}) scale(${k})">${marks[level]()}</g>`;
}

// How far to lower each piece so it stands near its shadow
const REST = { tent: 30, bike: 32, hockey: 28, skates: 22, climb: 12, yoga: 14 };

// Full picture: gear in its scene, with a soft light behind and a shadow below
function art(gear, surface, o = {}) {
  return `<svg class="art" viewBox="${o.box || '0 0 400 300'}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${sheet(() => `${SURFACE[surface]()}${glow(200, 142, 168, 142, '#ffffff', .5)}${path(ell(200, 280, 116, 13), rad(.5, .5, .5, '#050820:.55', '#050820:.22@.55', '#050820:0'))}<g class="lift"><g transform="translate(75 ${22 + (REST[gear] || 0)}) scale(1.25)">${GEAR[gear]()}${damageMark(gear, o.damage)}</g></g>`)}</svg>`;
}
// Gear alone
const cutout = gear => `<svg viewBox="-14 -14 228 228" aria-hidden="true">${sheet(() => `<g class="lift">${GEAR[gear]()}</g>`)}</svg>`;

// Home page panorama: dusk over the mountains and the lake. The sky colours
// come from the stylesheet, so they follow the theme.
const panorama = () => `<svg class="pano" viewBox="0 0 1440 760" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${sheet(() => {
  let stars = ''; for (let i = 0; i < 70; i++) stars += `M${(i * 211) % 1440} ${(i * 97) % 300}h.1`;
  return path('M0 0H1440V760H0Z', lin('d', 'var(--sky1)', 'var(--sky2)@.34', 'var(--sky3)@.56', 'var(--sky4)@.72')) + stroke(stars, 'var(--star)', 2.2) + glow(980, 500, 560, 330, '#ffd9a0', .9) + path(ell(980, 470, 62), lin('d', '#fffdf2', '#ffdf9e'), 'class="sun"')
    + `<g opacity=".34">${[[1230, 250, 170, 8], [1170, 236, 90, 10], [700, 196, 130, 6]].map(([x, y, a, b]) => path(ell(x, y, a, b), '#fff')).join('')}</g>`
    + path('M0 520L120 420 210 480 340 350 470 470 560 410 690 500 800 440 900 510 1040 400 1150 480 1290 340 1440 470V640H0Z', 'var(--far)')
    + path('M340 350L470 470 440 540H380L392 440ZM800 440L900 510 880 560H810L826 500ZM1040 400L1150 480 1130 540H1060L1076 470ZM1290 340L1440 470V540H1330L1340 430ZM560 410L690 500 680 560H590L600 480ZM120 420L210 480 190 550H130L146 480Z', '#7a1230', 'opacity=".18"') + path('M0 580L110 500 190 550 330 430 440 540 540 490 680 570 860 540 1010 560 1130 480 1240 540 1350 450 1440 520V680H0Z', 'var(--mid)') + path('M330 430L440 540 430 610H350L372 520 346 482ZM1350 450L1440 520V610H1366L1384 540 1360 490ZM110 500L190 550 180 610H128L134 560 112 532ZM1130 480L1240 540 1230 610H1150L1158 560 1134 514ZM540 490L680 570 660 610H560L572 550Z', '#0a0f3c', 'opacity=".22"') + path('M330 430L372 471 346 482 326 468 302 486 276 476ZM1350 450L1388 482 1360 490 1342 480 1318 492 1306 482ZM110 500L138 524 112 532 90 522ZM1130 480L1160 506 1134 514 1108 504Z', '#fff', 'opacity=".82"')
    + path('M0 610H1440V760H0Z', lin('d', 'var(--lake1)', 'var(--lake2)')) + path('M900 610H1060L1190 760H770Z', lin('d', '#fff0c4:.85', '#fff0c4:0')) + stroke('M930 628H1034M906 648H1052M944 668H1020M880 692H1080M920 720H1046', '#fff8e0', 3.4, 'opacity=".8"') + stroke('M90 650H210M300 676H470M1180 660H1330M600 700H760M130 720H290M1240 716H1400', '#fff', 2.4, 'opacity=".28"')
    + [[-6, 640, 150], [46, 634, 104], [92, 640, 128], [146, 632, 84], [190, 636, 66], [1262, 634, 80], [1310, 640, 124], [1366, 634, 98], [1420, 642, 158]].map(a => pine(...a, 'var(--near)')).join('') + path('M0 598Q150 602 330 636L250 652Q120 668 0 660ZM1440 596Q1300 602 1160 634L1230 652Q1330 668 1440 662Z', 'var(--near)');
})}</svg>`;
