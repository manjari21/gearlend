// Original gear illustrations. Every piece is drawn in a 200 x 200 box, then
// placed on the playing surface it belongs to (snow, ice, water, court...).
let artId = 0;

const stroke = (d, color, w, extra = '') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;

// Strings for rackets, clipped to an ellipse
function strings(cx, cy, rx, ry, gap, color) {
  const id = 'c' + ++artId;
  let d = '';
  for (let x = cx - rx; x <= cx + rx; x += gap) d += `M${x} ${cy - ry}V${cy + ry}`;
  for (let y = cy - ry; y <= cy + ry; y += gap) d += `M${cx - rx} ${y}H${cx + rx}`;
  return `<clipPath id="${id}"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/></clipPath>
    <g clip-path="url(#${id})"><path d="${d}" stroke="${color}" stroke-width="1.2" fill="none"/></g>`;
}

const paddle = (x, blade) => `
  <path d="M${x} 24V176" stroke="#2a2c3f" stroke-width="5"/>
  <path d="M${x - 9} 8Q${x} 0 ${x + 9} 8L${x + 7} 40Q${x} 48 ${x - 7} 40Z" fill="${blade}"/>
  <path d="M${x - 9} 192Q${x} 200 ${x + 9} 192L${x + 7} 160Q${x} 152 ${x - 7} 160Z" fill="${blade}"/>`;

const GEAR = {
  skis: () => {
    const ski = x => `<g transform="translate(${x} 100)">
      <path d="M0-92C10-92 12-76 11-62L7 0 11 72Q11 88 0 88-11 88-11 72L-7 0-11-62C-12-76-10-92 0-92Z" fill="#d9ef3a"/>
      <path d="M0-92C10-92 12-76 11-62L7 0 11 72Q11 88 0 88Z" fill="#b4ca1f"/>
      <path d="M-10-54H10L9-38H-9Z" fill="#23309b"/><path d="M-9 44H9L10 58H-10Z" fill="#23309b"/>
      <rect x="-8" y="-14" width="16" height="12" rx="3" fill="#1d1f33"/><rect x="-8" y="16" width="16" height="16" rx="3" fill="#1d1f33"/>
      <path d="M-4-2V16M4-2V16" stroke="#8d90a6" stroke-width="3"/></g>`;
    return `<g transform="rotate(26 100 100)">${ski(82)}${ski(118)}</g>`;
  },
  snowboard: () => {
    const id = 'c' + ++artId;
    const p = 'M72 40Q72 8 100 8 128 8 128 40 120 100 128 160 128 192 100 192 72 192 72 160 80 100 72 40Z';
    const bind = (y, r) => `<g transform="translate(100 ${y}) rotate(${r})"><rect x="-27" y="-11" width="54" height="22" rx="10" fill="#1d1f33"/><path d="M-12-11V11M10-11V11" stroke="#8d90a6" stroke-width="5"/></g>`;
    return `<g transform="rotate(-28 100 100)"><clipPath id="${id}"><path d="${p}"/></clipPath><path d="${p}" fill="#23309b"/>
      <g clip-path="url(#${id})"><circle cx="100" cy="24" r="42" fill="#f2703d"/><circle cx="100" cy="24" r="24" fill="#ffd166"/><path d="M60 200L92 132 108 156 124 126 150 200Z" fill="#fff"/><path d="M108 156L124 126 150 200H120Z" fill="#cfd6f5"/></g>
      ${bind(72, 12)}${bind(126, -8)}</g>`;
  },
  skates: () => `
    <path d="M60 30L108 26Q110 74 122 90 156 98 166 116 172 132 164 140L58 140Q48 116 56 88 64 62 60 30Z" fill="#fdfdff"/>
    <path d="M60 30L76 29Q80 70 70 96 64 122 70 140H58Q48 116 56 88 64 62 60 30Z" fill="#d3d8e6"/>
    <path d="M58 24L110 20 111 34 60 38Z" fill="#23309b"/>
    ${stroke('M92 44L110 50M92 58L112 62M94 72L116 76M100 86L122 88', '#8d90a6', 3)}
    <path d="M56 138H166L164 148H56Z" fill="#1d1f33"/>
    <path d="M70 148H88L84 164H72ZM132 148H152L148 164H134Z" fill="#8d90a6"/>
    <path d="M48 162H166Q178 160 180 148L186 150Q184 172 166 172H48Z" fill="#b9bfd0"/><path d="M48 168H166Q180 167 184 154 184 172 166 172H48Z" fill="#7d8398"/>`,
  hockey: () => `
    ${stroke('M160 12L88 146Q80 162 62 164L30 166', '#e0b070', 11)}
    ${stroke('M163 13L91 147', '#b98544', 3)}
    ${stroke('M160 12L142 46', '#1d1f33', 12)}
    ${stroke('M74 162L30 166', '#1d1f33', 13)}
    ${stroke('M66 157L64 169M54 159L53 171M42 160L41 172', '#5a5d75', 2)}
    <path d="M116 150V162Q140 176 166 162V150Z" fill="#0f1020"/><ellipse cx="141" cy="150" rx="25" ry="11" fill="#33364f"/>`,
  golf: () => {
    const shaft = (r, head) => `<g transform="rotate(${r} 100 190)"><path d="M100 14V150" stroke="#c3c8d6" stroke-width="4"/><path d="M100 10V56" stroke="#1d1f33" stroke-width="9" stroke-linecap="round"/>${head}</g>`;
    const iron = '<path d="M96 146H104L107 156Q128 156 134 172 120 184 96 176Z" fill="#dfe3ec"/><path d="M107 156Q128 156 134 172 120 184 110 180Z" fill="#9aa0b4"/>';
    const wood = '<path d="M96 144H105L108 154Q138 150 144 170 136 190 106 184 92 180 94 164Z" fill="#23309b"/><path d="M94 170Q92 180 106 184 136 190 144 170 124 178 94 170Z" fill="#151d66"/>';
    return `<g transform="translate(-10 0)">${shaft(-22, iron)}${shaft(2, iron)}${shaft(24, wood)}</g>
      <circle cx="34" cy="70" r="13" fill="#fff"/><path d="M28 66h.1M35 63h.1M41 68h.1M31 74h.1M38 75h.1" stroke="#b9bfd0" stroke-width="3" stroke-linecap="round"/>`;
  },
  kayak: () => `<g transform="rotate(42 100 100)">
      <path d="M92-6Q124 46 124 100 124 154 92 206 60 154 60 100 60 46 92-6Z" fill="#f7a823"/>
      <path d="M92-6Q124 46 124 100 124 154 92 206Z" fill="#dd8412"/>
      <path d="M92 14Q112 56 112 100 112 144 92 186 72 144 72 100 72 56 92 14Z" fill="#ffc04d"/>
      <ellipse cx="92" cy="104" rx="16" ry="30" fill="#1d1f33"/><path d="M80 118Q92 106 104 118L102 130H82Z" fill="#4a4e6b"/>
      ${stroke('M80 52L104 66M104 52L80 66M82 152H102', '#1d1f33', 2.5)}${paddle(144, '#fff')}</g>`,
  sup: () => `<g transform="rotate(-38 100 100)">
      <path d="M92-4Q126 26 124 112 122 176 108 202H76Q62 176 60 112 58 26 92-4Z" fill="#fff"/>
      <path d="M92-4Q126 26 124 112 122 176 108 202H92Z" fill="#dbe6ee"/>
      <path d="M92-4Q112 12 119 48H65Q72 12 92-4Z" fill="#f2703d"/>
      <rect x="70" y="84" width="44" height="82" rx="10" fill="#1c8fa8"/>${stroke('M78 100H106M78 114H106M78 128H106M78 142H106', '#157287', 2.5)}
      <path d="M148 20V160" stroke="#2a2c3f" stroke-width="5"/><path d="M140 20H156" stroke="#2a2c3f" stroke-width="7" stroke-linecap="round"/><path d="M138 152H158L160 188Q148 200 136 188Z" fill="#f2703d"/></g>`,
  tennis: () => `<g transform="rotate(38 100 100)">
      ${strings(100, 54, 38, 50, 8, '#fff')}<ellipse cx="100" cy="54" rx="40" ry="52" fill="none" stroke="#23309b" stroke-width="8"/>
      ${stroke('M78 98L98 138M122 98L102 138', '#23309b', 7)}${stroke('M86 112H114', '#fff', 4)}
      <rect x="92" y="134" width="16" height="66" rx="5" fill="#1d1f33"/>${stroke('M93 148L107 154M93 162L107 168M93 176L107 182', '#5a5d75', 2)}</g>
      <circle cx="152" cy="146" r="19" fill="#d9ef3a"/>${stroke('M138 134Q152 144 144 163M166 133Q156 146 168 157', '#fff', 3)}`,
  badminton: () => `<g transform="rotate(-36 100 100)">
      ${strings(92, 40, 30, 38, 6, '#fff')}<ellipse cx="92" cy="40" rx="32" ry="40" fill="none" stroke="#d4231c" stroke-width="5"/>
      ${stroke('M92 80V146', '#8d90a6', 4)}<rect x="86" y="142" width="12" height="58" rx="4" fill="#23309b"/></g>
      <g transform="rotate(30 60 150)"><path d="M36 112H84L70 156H50Z" fill="#fff"/>${stroke('M44 112L55 156M60 112V156M76 112L65 156M41 128H79', '#c3c8d6', 2)}<path d="M50 154H70Q72 174 60 174 48 174 50 154Z" fill="#e0b070"/><path d="M50 154H70V159H50Z" fill="#d4231c"/></g>`,
  basketball: () => `<circle cx="100" cy="100" r="76" fill="#ee7a2b"/><path d="M100 24A76 76 0 0 1 100 176 96 96 0 0 0 150 43 76 76 0 0 0 100 24Z" fill="#cf5f17"/>
      ${stroke('M100 24V176M24 100H176M46 47Q82 100 46 153M154 47Q118 100 154 153', '#1d1f33', 4.5)}<circle cx="100" cy="100" r="76" fill="none" stroke="#1d1f33" stroke-width="3"/>`,
  soccer: () => {
    const id = 'c' + ++artId;
    const pent = (cx, cy, r, a) => Array.from({ length: 5 }, (_, i) => { const t = (a + i * 72) * Math.PI / 180; return (cx + r * Math.cos(t)).toFixed(1) + ',' + (cy + r * Math.sin(t)).toFixed(1); }).join(' ');
    let s = '', l = '';
    for (let i = 0; i < 5; i++) {
      const a = -90 + i * 72, t = a * Math.PI / 180, x = 100 + 72 * Math.cos(t), y = 100 + 72 * Math.sin(t);
      s += `<polygon points="${pent(x, y, 25, a + 180)}" fill="#1d1f33"/>`;
      l += `M${100 + 26 * Math.cos(t)} ${100 + 26 * Math.sin(t)}L${100 + 48 * Math.cos(t)} ${100 + 48 * Math.sin(t)}`;
    }
    return `<clipPath id="${id}"><circle cx="100" cy="100" r="74"/></clipPath><circle cx="100" cy="100" r="74" fill="#fff"/><g clip-path="url(#${id})"><path d="M150 30A90 90 0 0 1 60 170 80 80 0 0 0 180 160V30Z" fill="#dfe3ec"/>${s}<polygon points="${pent(100, 100, 27, -90)}" fill="#1d1f33"/>${stroke(l, '#1d1f33', 3)}</g><circle cx="100" cy="100" r="74" fill="none" stroke="#1d1f33" stroke-width="2.5"/>`;
  },
  tabletennis: () => {
    const bat = (r, x, c, d) => `<g transform="translate(${x} 0) rotate(${r} 100 100)"><path d="M91 104H109L112 176Q100 184 88 176Z" fill="#e0b070"/><path d="M100 104H109L112 176Q106 180 100 180Z" fill="#b98544"/><circle cx="100" cy="66" r="46" fill="${c}"/><path d="M100 20A46 46 0 0 1 100 112 60 60 0 0 0 100 20Z" fill="${d}"/><path d="M70 100Q100 112 130 100L112 122H88Z" fill="#e0b070"/></g>`;
    return bat(-34, -22, '#2a2c3f', '#1d1f33') + bat(28, 22, '#d4231c', '#a81812') + '<circle cx="100" cy="172" r="14" fill="#fff"/><path d="M106 160A14 14 0 0 1 98 186 16 16 0 0 0 106 160Z" fill="#dfe3ec"/>';
  },
  climb: () => {
    const coil = [58, 47, 36].map((r, i) => `<ellipse cx="78" cy="116" rx="${r}" ry="${r * .92}" fill="none" stroke="${i % 2 ? '#f7a823' : '#f2703d'}" stroke-width="11"/><ellipse cx="78" cy="116" rx="${r}" ry="${r * .92}" fill="none" stroke="#23309b" stroke-width="4" stroke-dasharray="5 13"/>`).join('');
    return `${coil}${stroke('M66 58Q78 90 92 170', '#f2703d', 12)}
      <path d="M104 96Q102 40 148 36 194 40 194 96Z" fill="#fff"/><path d="M148 36Q194 40 194 96H164Q168 60 148 36Z" fill="#d3d8e6"/><path d="M98 94H200V104Q148 112 98 104Z" fill="#d4231c"/>
      ${stroke('M124 60V80M140 54V80M158 54V80', '#8d90a6', 5)}
      ${stroke('M140 138Q140 122 156 122H166Q182 122 180 138L174 176Q170 188 158 186 148 184 146 174Z', '#c3c8d6', 8)}${stroke('M142 142L147 172', '#d4231c', 8)}`;
  },
  tent: () => `
    ${stroke('M100 34L8 158M100 34L192 158', '#fff', 2)}
    <path d="M100 36L26 156H174Z" fill="#f2703d"/><path d="M100 36L174 156H118Z" fill="#c94f1f"/>
    <path d="M100 36Q82 110 66 156H118Q112 100 100 36Z" fill="#1d1f33"/><path d="M100 36Q82 110 66 156H82Q94 110 100 36Z" fill="#ffc04d"/>
    <path d="M18 156H182V162H18Z" fill="#8a3514"/>${stroke('M8 152V166M192 152V166', '#c3c8d6', 5)}`,
  bike: () => {
    const wheel = x => `<circle cx="${x}" cy="126" r="38" fill="none" stroke="#14152a" stroke-width="7"/><circle cx="${x}" cy="126" r="33" fill="none" stroke="#dfe3ec" stroke-width="2"/>${stroke(Array.from({ length: 6 }, (_, i) => { const t = i * Math.PI / 6; return `M${x - 32 * Math.cos(t)} ${126 - 32 * Math.sin(t)}L${x + 32 * Math.cos(t)} ${126 + 32 * Math.sin(t)}`; }).join(''), '#c3c8d6', 1)}<circle cx="${x}" cy="126" r="5" fill="#8d90a6"/>`;
    return `${wheel(46)}${wheel(154)}${stroke('M46 126L76 70 138 66 92 126 46 126M92 126L70 56M154 126L134 50', '#d9ef3a', 7)}
      ${stroke('M54 54H86', '#14152a', 9)}${stroke('M134 50L130 42 150 38Q164 40 156 54', '#14152a', 6)}<circle cx="92" cy="126" r="12" fill="none" stroke="#dfe3ec" stroke-width="5"/>${stroke('M92 126L104 144M98 146H112', '#dfe3ec', 4)}`;
  },
  yoga: () => `<g transform="rotate(-24 100 100)"><path d="M34 74H164V134H34Z" fill="#7b4bb3"/><path d="M34 108H164V134H34Z" fill="#5d3590"/><path d="M34 74H164V84H34Z" fill="#9a6dcc"/>
      <ellipse cx="164" cy="104" rx="16" ry="30" fill="#b48fdd"/>${stroke('M164 80Q174 84 174 104 174 124 164 126 155 124 155 104 156 90 164 90 170 92 170 104 169 116 164 116', '#5d3590', 3)}
      <path d="M58 72H70V136H58ZM120 72H132V136H120Z" fill="#f7a823"/>${stroke('M64 74Q94 30 126 74', '#f7a823', 6)}</g>`
};

// Playing surfaces, 400 x 300
const SURFACE = {
  snow: `<path fill="#d3e6f2" d="M0 0H400V300H0Z"/><path fill="#e4f0f8" d="M0 0H400V120Q300 90 200 130T0 110Z"/>${stroke('M-10 250Q90 150 210 210T420 120M-10 266Q90 166 210 226T420 136', '#b2cfe2', 4)}`,
  ice: `<path fill="#e9f4fb" d="M0 0H400V300H0Z"/><path fill="#d4231c" d="M330 0H346V300H330Z"/><circle cx="150" cy="150" r="118" fill="none" stroke="#2e5fc4" stroke-width="6"/>${stroke('M20 40L120 20M260 270L310 230M40 270L90 250', '#c6dcea', 2)}`,
  water: `<path fill="#1878a6" d="M0 0H400V300H0Z"/><path fill="#1f8bbd" d="M0 0H400V130Q300 170 200 130T0 140Z"/>${stroke('M20 60Q50 44 80 60T140 60M260 240Q290 224 320 240T380 240M250 44Q275 30 300 44T350 44M30 236Q55 222 80 236T130 236', '#7cc7e6', 4)}`,
  court: `<path fill="#e2a95f" d="M0 0H400V300H0Z"/><path stroke="#d0934a" stroke-width="2" d="M0 30H400M0 60H400M0 90H400M0 120H400M0 150H400M0 180H400M0 210H400M0 240H400M0 270H400M90 0V30M260 30V60M140 60V90M330 90V120M60 120V150M300 150V180M180 180V210M350 210V240M100 240V270M240 270V300"/><path fill="none" stroke="#fff" stroke-width="7" d="M0 262H400M46 0V300"/><path fill="none" stroke="#d4231c" stroke-width="6" d="M400 40A150 150 0 0 0 400 300"/>`,
  field: `<path fill="#3c8f4b" d="M0 0H400V300H0Z"/><path fill="#469e56" d="M0 0H80V300H0ZM160 0H240V300H160ZM320 0H400V300H320Z"/><path fill="none" stroke="#fff" stroke-width="7" d="M0 40H400M290 40A90 90 0 0 0 400 160"/>`,
  trail: `<path fill="#565a78" d="M0 0H400V300H0Z"/>${stroke('M-10 90Q90 30 180 80T410 50M-10 130Q90 70 190 120T410 90M-10 230Q120 170 220 230T410 190M-10 270Q120 210 220 270T410 230', '#6d7292', 4)}`
};

// Where wear shows up on each piece (in gear coordinates)
const DAMAGE_AT = { skis: [94, 70, .55], snowboard: [98, 98], skates: [96, 116], hockey: [116, 95, .5], golf: [100, 164], kayak: [121, 65, .8], sup: [80, 66], tennis: [130, 64, 1], badminton: [58, 56, .8], basketball: [100, 82], soccer: [122, 74], tabletennis: [140, 72], climb: [148, 78], tent: [58, 134], bike: [106, 68], yoga: [96, 104] };

function damageMark(gear, level) {
  if (!level) return '';
  const [x, y, k = 1] = DAMAGE_AT[gear];
  const marks = {
    1: stroke('M-9 5L7-7M-4 8L10-3', '#fff', 2.4) + stroke('M-8 6L8-6', '#3a3d55', 1.2),
    2: '<path d="M-13-4L-4-11 6-8 13 1 5 10-6 8Z" fill="#14152a" opacity=".85"/>' + stroke('M-13-4L-4-3 4-8M-4-3L5 10', '#fff', 1.6),
    3: '<path d="M-24-10L-8-4-2-14 6-2 24-6 10 6 16 14-2 8-12 14-10 4Z" fill="#0d0e1c"/>' + stroke('M-24-10L-34-16M24-6L36-10M16 14L22 24', '#0d0e1c', 3)
  };
  return `<g transform="translate(${x} ${y}) scale(${k})">${marks[level]}</g>`;
}

// Full picture: gear on its surface
function art(gear, surface, o = {}) {
  return `<svg class="art" viewBox="${o.box || '0 0 400 300'}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${SURFACE[surface]}<g transform="translate(75 25) scale(1.25)"><g class="lift">${GEAR[gear]()}</g>${damageMark(gear, o.damage)}</g></svg>`;
}
// Gear alone, for the hero
const cutout = gear => `<svg viewBox="-12 -12 224 224" aria-hidden="true"><g class="lift">${GEAR[gear]()}</g></svg>`;
