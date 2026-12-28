{
// ---------- helpers ----------
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => '$' + (Number.isInteger(n) ? n : n.toFixed(2));
const cents = n => Math.round(n * 100) / 100;
const fmt = (n, o = { weekday: 'short', month: 'short', day: 'numeric' }) => day(n).toLocaleDateString('en-US', o);
const range = ([a, b]) => a === b ? fmt(a) : `${fmt(a)} to ${fmt(b)}`;
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const place = i => 'the ' + SPOTS[i].toLowerCase();
const surfaceName = id => SURFACES.find(s => s.id === id).name;

const PATHS = {
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M5 5l1.700 1.700M17.300 17.300L19 19M5 19l1.700-1.700M17.300 6.700L19 5', moon: 'M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500Z', x: 'M7 7l10 10M17 7L7 17',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM16 16l5 5', home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4Z', bag: 'M5 8h14l1 13H4ZM9 8V6a3 3 0 0 1 6 0v2',
  chat: 'M4 5h16v11H11l-5 4v-4H4Z', plus: 'M12 5v14M5 12h14', heart: 'M12 20C5 15 3 12 3 9a4.5 4.5 0 0 1 9-1.500A4.500 4.500 0 0 1 21 9c0 3-2 6-9 11Z',
  shield: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6ZM8.500 12l2.500 2.500 4.500-5', camera: 'M4 8h4l2-3h4l2 3h4v11H4ZM12 10a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7Z',
  check: 'M5 12l5 5 9-10', pin: 'M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11ZM12 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z', back: 'M14 5l-7 7 7 7', next: 'M10 5l7 7-7 7', clock: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16ZM12 8v4l3 2'
};
const icon = n => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${PATHS[n]}"/></svg>`;
const star = v => `<span class="star"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1l2.800 5.800 6.200.900-4.500 4.400 1.100 6.300L10 15.400 4.400 18.400l1.100-6.300L1 7.700l6.200-.900Z"/></svg>${v.toFixed(1)}</span>`;
const face = id => `<span class="face" style="background:${PEOPLE[id].color}" aria-hidden="true">${PEOPLE[id].name.replace('Dr. ', '').split(' ').map(x => x[0]).slice(0, 2).join('')}</span>`;

// ---------- state ----------
const KEY = 'gearlend-2', STAMP = TODAY.toDateString();
const fresh = () => ({
  stamp: STAMP, role: 'renter', lender: 'jason', dates: null, q: '', cat: '', max: 40, sort: 'best', free: false,
  watch: ['golf'], seen: false, tour: true, added: [], threads: {},
  rentals: [{ id: 'r1', item: 'bike', dates: [-9, -7], spot: 2, stage: 4, photos: [1, 1, 1], level: 0, cut: 0, stars: { renter: 4, lender: 5 } }]
});
let S = fresh();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
function load(hot) {
  try { const s = hot || JSON.parse(localStorage.getItem(KEY)); if (s && s.stamp === STAMP) S = { ...fresh(), ...s }; } catch {}
}

const all = () => [...S.added, ...LISTINGS];
const item = id => all().find(x => x.id === id);
const rental = id => S.rentals.find(x => x.id === id);
const latest = () => S.rentals.find(r => r.id !== 'r1');
const LIVE = r => ['declined', 'expired', 'cancelled'].indexOf(r.stage) < 0;
const busyDays = it => [...it.busy, ...S.rentals.filter(r => r.item === it.id && LIVE(r) && r.stage < 4).map(r => r.dates)];
const booked = (it, n) => busyDays(it).some(([a, b]) => n >= a && n <= b);
const noHandover = (it, n) => (it.off || []).includes(day(n).getDay());
const isBusy = (it, n) => booked(it, n) || noHandover(it, n);
// Days off only block pickup and return, not the days in between
const isFree = (it, [a, b]) => { if (noHandover(it, a) || noHandover(it, b)) return false; for (let n = a; n <= b; n++) if (booked(it, n)) return false; return true; };
const weekend = () => [WK, WK + 2];
const deposit = it => Math.max(10, Math.round(it.value * RULES.depositRate / 5) * 5);
function quote(it, [a, b]) {
  const days = b - a + 1, rent = days * it.price, fee = cents(rent * RULES.serviceFee);
  return { days, rent, fee, total: cents(rent + fee), hold: deposit(it) };
}
function toast(t, undo) {
  const el = $('#toast'); el.textContent = t; toast.undo = undo;
  if (undo) el.insertAdjacentHTML('beforeend', '<button data-act="undo">Undo</button>');
  el.className = 'on'; clearTimeout(toast.t); toast.t = setTimeout(() => el.className = '', undo ? 6000 : 3200);
}
const calm = Still;
// Count a money value from one number to the next
function roll(el, from, to) {
  if (!el || calm.matches || from == null || from === to) return;
  const t0 = performance.now(), step = t => { const k = Math.min(1, (t - t0) / 320); el.textContent = k < 1 ? '$' + (from + (to - from) * (1 - (1 - k) ** 3)).toFixed(2) : money(to); if (k < 1 && el.isConnected) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
const left = r => { const s = Math.max(0, Math.round(((r.at || Date.now()) + RULES.approvalHours * 36e5 - Date.now()) / 1000)); return [s / 3600, s / 60 % 60, s % 60].map(x => String(Math.floor(x)).padStart(2, '0')).join(':'); };
const monthOf = n => Math.max(0, (day(n).getFullYear() - TODAY.getFullYear()) * 12 + day(n).getMonth() - TODAY.getMonth());

// ---------- search ----------
const matches = (x, q) => q.split(/\s+/).every(t => `${x.title} ${x.gear} ${surfaceName(x.surface)} ${x.about}`.toLowerCase().includes(t.replace(/s$/, '')));
const combo = (id, ph, val = '') => `<div class="combo"><input id="${id}" type="search" role="combobox" aria-expanded="false" aria-controls="${id}-list" aria-autocomplete="list" placeholder="${ph}" value="${esc(val)}" autocomplete="off"><ul id="${id}-list" class="sug" role="listbox" aria-label="Suggestions" hidden></ul></div>`;
function suggestions(input) {
  const q = input.value.trim().toLowerCase(), ul = input.nextElementSibling;
  const places = q ? SURFACES.filter(s => s.name.toLowerCase().includes(q)) : [];
  const found = (q ? all().filter(x => matches(x, q)).sort((a, b) => b.title.toLowerCase().includes(q) - a.title.toLowerCase().includes(q)) : all().filter(x => isFree(x, weekend()))).slice(0, q ? 5 : 4);
  ul.innerHTML = (q ? '' : '<li class="sughead" role="presentation">Free this weekend</li>') + places.map(s => `<li role="option" aria-selected="false" data-act="cat" data-c="${s.id}"><span class="pic">${scene(s.id)}</span><span>All ${s.name.toLowerCase()} gear</span></li>`).join('')
    + found.map(x => `<li role="option" aria-selected="false" data-act="open" data-id="${x.id}"><span class="pic">${art(x.gear, x.surface)}</span><span>${esc(x.title)}</span><b>${money(x.price)}</b></li>`).join('')
    + (q && !found.length && !places.length ? '<li class="sughead" role="presentation">No gear matches that yet</li>' : '');
  [...ul.querySelectorAll('[role=option]')].forEach((li, i) => li.id = `${input.id}-o${i}`);
  ul.hidden = false; input.setAttribute('aria-expanded', 'true'); input.removeAttribute('aria-activedescendant');
}
function shut(input) { if (!input?.nextElementSibling) return; input.nextElementSibling.hidden = true; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); }
const go = h => { if (location.hash === '#' + h) render(); else location.hash = h; };

// ---------- shared pieces ----------
const inPick = n => S.dates && n >= S.dates[0] && n <= S.dates[1] ? ' pick' : '';
const strip = it => `<div class="strip" role="img" aria-label="${Array.from({ length: 7 }, (_, n) => fmt(n, { weekday: 'long' }) + (isBusy(it, n) ? ' not available' : ' free')).join(', ')}">${Array.from({ length: 7 }, (_, n) =>
  `<i ${isBusy(it, n) ? `class="no${inPick(n)}" title="${fmt(n)}: not available"` : `class="yes${inPick(n)}" title="${fmt(n)}: free. Click to book" data-act="cellday" data-id="${it.id}" data-n="${n}"`}>${fmt(n, { weekday: 'narrow' })}</i>`).join('')}</div>`;

function card(it, i = 0) {
  const p = PEOPLE[it.owner], q = S.dates && quote(it, S.dates), ok = !S.dates || isFree(it, S.dates), on = S.watch.includes(it.id);
  return `<article class="card${ok ? '' : ' taken'}" data-id="${it.id}" style="--i:${i}">
    <a href="#item-${it.id}" aria-label="${esc(it.title)}">${art(it.gear, it.surface)}</a>
    <button class="heart${on ? ' on' : ''}" data-act="watch" data-id="${it.id}" aria-pressed="${on}" aria-label="Save ${esc(it.title)}">${icon('heart')}</button>
    <h3><a href="#item-${it.id}">${esc(it.title)}</a></h3>
    <p class="sub">${esc(it.size)}, from ${esc(p.short)} ${star(p.rating)}</p>
    <p class="price"><b>${money(it.price)}</b> a day${q ? `<span>${ok ? money(q.total) + ' for your dates' : 'Not free on your dates'}</span>` : ''}</p>
    ${strip(it)}</article>`;
}

const dateOptions = () => {
  const o = [['', 'Any dates'], ['0-1', 'Today and tomorrow'], [weekend().join('-'), `This weekend, ${fmt(WK, { month: 'short', day: 'numeric' })} to ${fmt(WK + 2, { month: 'short', day: 'numeric' })}`], [`${WK + 7}-${WK + 9}`, 'Next weekend']];
  const cur = S.dates ? S.dates.join('-') : '';
  if (!o.some(x => x[0] === cur)) o.push([cur, range(S.dates)]);
  return o.map(([v, t]) => `<option value="${v}"${v === cur ? ' selected' : ''}>${t}</option>`).join('');
};

function calendar(it, month) {
  const first = new Date(TODAY.getFullYear(), TODAY.getMonth() + month, 1, 12), len = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const at = Math.round((first - TODAY) / 864e5);
  let c = '<span></span>'.repeat(first.getDay());
  for (let i = 0; i < len; i++) {
    const n = at + i, dead = n < 0 || isBusy(it, n), [a, b] = pick || [];
    c += `<button data-act="day" data-n="${n}" ${dead ? 'disabled' : ''} aria-label="${fmt(n, { weekday: 'long', month: 'long', day: 'numeric' })}${dead ? ', unavailable' : ''}" aria-pressed="${pick && n >= a && n <= b ? 'true' : 'false'}" class="${pick && n >= a && n <= b ? 'in' : ''}${n === a ? ' a' : ''}${n === b ? ' b' : ''}${n >= 0 && dead ? ' busy' : ''}">${i + 1}</button>`;
  }
  return `<div class="cal"><div class="calhead"><button data-act="month" data-d="-1" ${month ? '' : 'disabled'} aria-label="Previous month">${icon('back')}</button><b>${first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</b><button data-act="month" data-d="1" ${month > 4 ? 'disabled' : ''} aria-label="Next month">${icon('next')}</button></div>
    <div class="days">${'SMTWTFS'.split('').map(x => `<i>${x}</i>`).join('')}${c}</div></div>`;
}

// ---------- header, tabs, footer ----------
function chrome() {
  const lend = S.role === 'lender', me = lend ? S.lender : 'waverly', here = location.hash.slice(1).split('-')[0] || 'home';
  const todo = S.rentals.filter(r => lend ? item(r.item).owner === S.lender && (r.stage === 0 || r.stage === 3 && !r.claimed) : r.stage === 1 || r.stage === 3 && r.claimed && !r.review).length;
  const badge = todo ? `<em>${todo}</em>` : '';
  $('#top').innerHTML = `<div class="bar">
      <a class="logo" href="#home" aria-label="GearLend home"><svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="lgr" x2="0" y2="1"><stop stop-color="#ff5347"/><stop offset=".5" stop-color="#d4231c"/><stop offset="1" stop-color="#a5140d"/></linearGradient><linearGradient id="lgw" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity=".06"/></linearGradient><radialGradient id="lgy" cx=".35" cy=".3" r=".8"><stop stop-color="#fbffd0"/><stop offset=".45" stop-color="#d8f032"/><stop offset="1" stop-color="#9db50f"/></radialGradient></defs><rect width="64" height="64" rx="17" fill="url(#lgr)"/><path d="M17 1.500H47A15.500 15.500 0 0 1 62.500 17V24Q34 34 1.500 26V17A15.500 15.500 0 0 1 17 1.500Z" fill="url(#lgw)"/><path fill="none" stroke="#fff" stroke-width="8" d="M41 20.500A18 18 0 1 0 47.900 37H34"/><path fill="#fff" d="M35 28.500L23 37 35 45.500Z"/><circle cx="50.500" cy="16.500" r="6.500" fill="url(#lgy)"/></svg>GearLend</a>
      <form id="find" role="search"><label class="vh" for="q">Search gear</label>${combo('q', 'Search skis, tents', here === 'browse' ? S.q : '')}<kbd aria-hidden="true">/</kbd><button aria-label="Search">${icon('search')}</button></form>
      <nav class="links" aria-label="Account"><a href="#rentals"${/rental/.test(here) ? ' aria-current="page"' : ''}>${lend ? 'Lending' : 'Rentals'}${badge}</a><a href="#messages"${here === 'messages' ? ' aria-current="page"' : ''}>Messages</a><a href="#list"${here === 'list' ? ' aria-current="page"' : ''}>List gear</a><a href="#check"${here === 'check' ? ' aria-current="page"' : ''}>AI check</a></nav>
      <div class="side" role="group" aria-label="Choose whose side to see"><button data-act="role" data-r="renter" aria-pressed="${!lend}">Renter</button><button data-act="role" data-r="lender" aria-pressed="${lend}">Lender</button></div>
      <button id="theme" role="switch" aria-label="Dark mode" data-act="theme"><i>${icon('sun')}${icon('moon')}</i></button>
      <span class="me" title="Viewing as ${esc(PEOPLE[me].name)}">${face(me)}<span>${esc(PEOPLE[me].short)}</span></span></div>`;
  $('#tabs').innerHTML = [['home', 'home', 'Browse'], ['rentals', 'bag', lend ? 'Lending' : 'Rentals', badge], ['messages', 'chat', 'Messages'], ['list', 'plus', 'List gear'], ['check', 'shield', 'AI check']].map(([h, i, t, b = '']) => `<a href="#${h}"${here === h ? ' aria-current="page"' : ''}>${icon(i)}${t}${b}</a>`).join('');
  $('#foot').innerHTML = `<div><b>Rent, play, repeat.</b><p>Sports gear, shared across campus. People and listings shown are fictional, and no payments are taken.</p></div>
    <p>${MAKER.name ? `Designed by ${esc(MAKER.name)}<br>` : ''}${MAKER.linkedin ? `<a href="${esc(MAKER.linkedin)}">LinkedIn</a> ` : ''}${MAKER.portfolio ? `<a href="${esc(MAKER.portfolio)}">Portfolio</a> ` : ''}<a href="#about">About GearLend</a> <button data-act="motion" aria-pressed="${!calm.matches}">Animations ${calm.matches ? 'off' : 'on'}</button> <button data-act="reset">Start over</button></p>`;
}

// ---------- quick tour ----------
function tourStep() {
  const r = latest();
  if (S.rentals.some(x => x.id !== 'r1' && x.stage === 4)) return 5;
  if (!r || !LIVE(r)) return S.seen ? 1 : 0;
  return r.stage === 0 ? 2 : r.stage === 1 ? 3 : r.stage < 4 ? 4 : 5;
}
function tour() {
  const n = tourStep(), t = TOUR[n], el = $('#tour'), r = latest(), [p, id] = route();
  const there = n === 1 ? p === 'item' : n > 1 && n < 5 && p === 'rental' && id === r.id;
  document.body.classList.toggle('touring', S.tour);
  const how = !$('.dock', el) ? ' in' : tour.last !== n ? ' next' : ''; tour.last = n;
  if (!S.tour) { el.innerHTML = `<button class="reopen" data-act="tour">Quick tour</button>`; return; }
  el.innerHTML = `<div class="dock${there ? ' at' : ''}${how}"><div class="pips" aria-hidden="true">${TOUR.map((_, i) => `<i class="${i < n ? 'done' : i === n ? 'now' : ''}"></i>`).join('')}</div>
    <div class="say"><b>${t ? `Step ${n + 1} of 5: ${t.do}` : 'That’s a full rental, start to finish.'}</b><p>${t ? t.why : 'Next, try listing gear as a lender, or read about the thinking behind GearLend.'}</p></div>
    ${there ? '' : `<button class="go" data-act="${t ? 'step' : 'about'}">${t ? 'Take me there' : 'About GearLend'}</button>`}<button class="x" data-act="tour" aria-label="Hide the tour">Hide</button></div>`;
}

// ---------- pages ----------
let edited = false, wear = 2, pick = null, month = 0, spot = 0, shot = 'after', draft = null;
const BOX = ['0 0 400 300', '120 40 180 135', '110 130 180 135'];
const HERO = [['skis', 'skis', 'Skis'], ['basketball', 'basketball', 'Basketball'], ['tennis', 'tennis', 'Racket'], ['skates', 'skates', 'Skates']];

const pages = {
  home() {
    const free = all().filter(x => isFree(x, S.dates || weekend())).slice(0, 8);
    return `<section class="hero">
      ${panorama()}
      <div class="heroin"><div class="pitch"><h1>Rent sports gear from people on campus</h1><p>Skis for a weekend, a racket for an evening. Everyone here has a verified campus ID.</p>
        <form id="when"><label for="hq">What do you need?</label>${combo('hq', 'Try skis or tent')}<label for="hd">When?</label><select id="hd" data-field="dates">${dateOptions()}</select><button>See what’s free</button></form></div>
        <div class="kit">${HERO.map(([id, g, n], i) => `<a class="k-${g}" style="--i:${i}" href="#item-${id}">${cutout(g)}<span>${n} <b>${money(item(id).price)}</b> a day</span></a>`).join('')}</div></div></section>
    <nav class="surfaces" aria-label="Browse by surface">${SURFACES.map((s, i) => `<button data-act="cat" data-c="${s.id}" style="--i:${i}">${scene(s.id)}<span>${s.name} <small>${all().filter(x => x.surface === s.id).length}</small></span></button>`).join('')}</nav>
    <section class="wrap"><div class="head"><h2>${S.dates ? 'Free ' + range(S.dates) : 'Free this weekend'}</h2><a href="#browse">See all gear</a></div><div class="grid">${free.map(card).join('')}</div><p class="key"><i class="yes"></i> free <i class="no"></i> not available, for the next seven days</p></section>
    <section class="earn"><div class="wrap two"><div><h2>What could your closet earn?</h2><p>Pick something you own and how often you’d lend it. You keep the full daily price. Renters pay the service fee.</p><a class="btn yel" href="#list">List your gear</a></div>
      <div class="calc"><label for="eg">Your gear</label><select id="eg">${LISTINGS.slice().sort((a, b) => a.title.localeCompare(b.title)).map(x => `<option value="${x.id}"${x.id === 'snowboard' ? ' selected' : ''}>${esc(x.title)}</option>`).join('')}</select><label for="ed">Days lent each month: <b id="edn">6</b></label><input id="ed" type="range" min="1" max="20" value="6"><p class="sum" id="esum"></p></div></div></section>
    <section class="wrap"><h2>Photos at pickup, photos at return</h2><p class="lead">Drag the slider to compare photos, then pick a damage level to see what happens to the deposit. An AI photo check helps lenders spot what changed. <a href="#check">Try the AI check</a></p><div class="proof" id="proof"></div></section>`;
  },

  browse() {
    return `<section class="wrap browse"><h1 id="bh"></h1><details class="filters" ${innerWidth > 860 ? 'open' : ''}><summary>Filters</summary><div>
        <label for="fd">Dates</label><select id="fd" data-field="dates">${dateOptions()}</select>
        <fieldset><legend>Surface</legend>${[{ id: '', name: 'All gear' }, ...SURFACES].map(s => `<label class="opt"><input type="radio" name="cat" id="cat-${s.id || 'all'}" value="${s.id}"${S.cat === s.id ? ' checked' : ''}>${s.name}<small>${all().filter(x => !s.id || x.surface === s.id).length}</small></label>`).join('')}</fieldset>
        <label for="fm">Up to <b id="fmn">${money(S.max)}${S.max >= 40 ? '+' : ''}</b> a day</label><input id="fm" type="range" min="3" max="40" value="${S.max}">
        <label class="opt"><input type="checkbox" id="ff"${S.free ? ' checked' : ''}><span id="ffl"></span></label>
        <label class="opt"><input type="checkbox" id="fw"${S.saved ? ' checked' : ''}>Saved only</label>
        <button class="btn ghost" data-act="clear">Clear filters</button></div></details>
      <div><div class="sortrow"><p id="count" aria-live="polite"></p><label for="fs">Sort by</label><select id="fs">${[['best', 'Best match'], ['low', 'Lowest price'], ['high', 'Highest price'], ['rate', 'Lender rating']].map(([v, t]) => `<option value="${v}"${S.sort === v ? ' selected' : ''}>${t}</option>`).join('')}</select></div><div class="chips" id="chips"></div><div class="grid" id="results"></div></div></section>`;
  },

  item(id) {
    const it = item(id); if (!it) return pages.lost();
    const p = PEOPLE[it.owner];
    if (it.id === 'skis') S.seen = true;
    const more = all().filter(x => x.surface === it.surface && x.id !== it.id).slice(0, 4);
    return `<section class="wrap"><p class="crumb"><a href="#browse">All gear</a> / <button data-act="cat" data-c="${it.surface}">${surfaceName(it.surface)}</button></p>
      <div class="detail"><div class="show"><div class="stage" id="stage">${art(it.gear, it.surface)}</div><div class="thumbs" role="group" aria-label="Views">${['Whole item', 'Close-up, top', 'Close-up, base'].map((t, i) => `<button data-act="view" data-id="${it.id}" data-i="${i}" aria-pressed="${!i}" aria-label="${t}">${art(it.gear, it.surface, { box: BOX[i] })}</button>`).join('')}</div></div>
        <div class="buy" id="buy"></div>
        <div class="facts"><h1>${esc(it.title)}</h1><p class="spec">${esc(it.size)}. Condition: ${esc(it.cond.toLowerCase())}. Worth about ${money(it.value)} new.</p><p>${esc(it.about)}</p>
          <div class="owner">${face(it.owner)}<div><b>${esc(p.name)}</b><p>${esc(p.role)}. Campus ID verified.</p><p>${star(p.rating)} from ${p.rentals} rentals. Usually replies in ${p.reply}.</p></div>${S.role === 'renter' ? `<a class="btn ghost" href="#messages-${it.id}">Message</a>` : ''}</div>
          ${it.review ? `<blockquote><p>“${esc(it.review[1] ? it.review[2] : '')}”</p><cite>${esc(it.review[0])}, ${it.review[1]} of 5</cite></blockquote>` : ''}</div></div></section>
      ${more.length ? `<section class="wrap"><h2>More for ${surfaceName(it.surface).toLowerCase()}</h2><div class="grid">${more.map(card).join('')}</div></section>` : ''}`;
  },

  rentals() {
    const lend = S.role === 'lender', mine = S.rentals.filter(r => lend ? item(r.item).owner === S.lender : true);
    const row = (r, i) => { const it = item(r.item); return `<a class="row" href="#rental-${r.id}" style="--i:${i}">${art(it.gear, it.surface)}<div><b>${esc(it.title)}</b><p>${range(r.dates)}</p><p>${lend ? 'Rented by Waverly' : 'From ' + esc(PEOPLE[it.owner].short)}</p></div><span class="tag t${r.stage}">${status(r)}</span></a>`; };
    const open = mine.filter(r => LIVE(r) && r.stage < 4), past = mine.filter(r => !open.includes(r));
    const earned = mine.filter(r => LIVE(r) && r.stage > 0).reduce((s, r) => s + quote(item(r.item), r.dates).rent, 0);
    const owned = all().filter(x => x.owner === S.lender);
    return `<section class="wrap narrow"><h1>${lend ? `${esc(PEOPLE[S.lender].short)}’s lending` : 'Your rentals'}</h1>
      ${lend ? `<dl class="nums"><div><dt>Earned so far</dt><dd>${money(earned)}</dd></div><div><dt>Listings</dt><dd>${owned.length}</dd></div><div><dt>Requests waiting</dt><dd>${mine.filter(r => r.stage === 0).length}</dd></div></dl>` : ''}
      <h2>In progress</h2>${open.length ? open.map(row).join('') : `<div class="empty"><p>${lend ? 'No requests yet. Switch to the renter side and send one to see it land here.' : 'Nothing booked. Find something for the weekend.'}</p><a class="btn" href="${lend ? '#list' : '#browse'}">${lend ? 'List gear' : 'Browse gear'}</a></div>`}
      ${past.length ? `<h2>Past</h2>${past.map(row).join('')}` : ''}
      ${lend ? `<h2>Your listings</h2><div class="grid">${owned.map(card).join('')}</div>` : ''}</section>`;
  },

  rental(id) {
    const r = rental(id); if (!r) return pages.lost();
    const it = item(r.item), q = quote(it, r.dates), p = PEOPLE[it.owner], cut = cents(q.hold * (r.cut || 0) / 100);
    const live = LIVE(r), steps = ['Requested', 'Approved', 'Picked up', 'Returned', 'Deposit settled'];
    const hold = !live ? 'Never held' : r.stage === 0 ? 'Not held yet' : r.stage < 4 ? 'On hold, not charged' : cut ? `${money(cut)} to ${p.short}${cut < q.hold ? `, ${money(cents(q.hold - cut))} released` : ''}` : 'Released in full';
    return `<section class="wrap"><p class="crumb"><a href="#rentals">${S.role === 'lender' ? 'Lending' : 'Your rentals'}</a></p><h1>${esc(it.title)}</h1>
      ${live ? `<ol class="steps">${steps.map((s, i) => `<li class="${i < r.stage || r.stage === 4 ? 'done' : i === r.stage ? 'now' : ''}"${i === r.stage ? ' aria-current="step"' : ''}>${s}</li>`).join('')}</ol>` : ''}
      <div class="job"><div class="act" id="act">${action(r, it, q, p)}</div>
      <aside class="bill"><a href="#item-${it.id}">${art(it.gear, it.surface)}</a><p><b>${range(r.dates)}</b><br>${icon('pin')} ${SPOTS[r.spot]}</p>
        <dl><div><dt>${plural(q.days, 'day')} at ${money(it.price)}</dt><dd>${money(q.rent)}</dd></div><div><dt>Service fee</dt><dd>${money(q.fee)}</dd></div><div class="t"><dt>${!live ? 'Charged' : r.stage === 0 ? 'Due on approval' : 'Paid'}</dt><dd>${live ? money(q.total) : '$0'}</dd></div><div class="h"><dt>Deposit ${money(q.hold)}</dt><dd>${hold}</dd></div></dl>
        <a class="btn ghost" href="#messages-${it.id}">Message ${S.role === 'lender' ? 'Waverly' : esc(p.short)}</a></aside></div></section>`;
  },

  messages(id) {
    const ids = [...new Set([...(id && item(id) ? [id] : []), ...S.rentals.map(r => r.item), ...Object.keys(S.threads)])].filter(x => item(x) && (S.role === 'renter' || item(x).owner === S.lender));
    const cur = ids.includes(id) ? id : ids[0];
    if (!cur) return `<section class="wrap narrow"><h1>Messages</h1><div class="empty"><p>No conversations yet. Messages about your listings will show up here.</p></div></section>`;
    const it = item(cur), other = S.role === 'lender' ? 'waverly' : it.owner;
    return `<section class="wrap"><h1>Messages</h1><div class="chat${id ? ' open' : ''}"><nav aria-label="Conversations">${ids.map(x => `<a href="#messages-${x}"${x === cur ? ' aria-current="page"' : ''}>${face(S.role === 'lender' ? 'waverly' : item(x).owner)}<span><b>${esc(PEOPLE[S.role === 'lender' ? 'waverly' : item(x).owner].name)}</b>${esc(item(x).title)}</span></a>`).join('')}</nav>
      <div class="talk"><p class="about"><a href="#item-${cur}">${esc(it.title)}</a> with ${esc(PEOPLE[other].name)}</p><div id="log" aria-live="polite">${bubbles(cur)}</div>
      <div class="quick">${(S.role === 'lender' ? ['Yes, that works', 'See you at pickup'] : ['Is it still free this weekend?', 'Can we meet at 5 pm?', 'Will it fit me?']).map(t => `<button data-act="quick" data-id="${cur}">${t}</button>`).join('')}</div>
      <form id="say" data-id="${cur}"><label class="vh" for="msg">Message</label><input id="msg" placeholder="Write a message" autocomplete="off" maxlength="300"><button class="btn">Send</button></form></div></div></section>`;
  },

  list() {
    draft = draft || { gear: 'snowboard', title: 'Snowboard, great for beginners', size: '150 cm', cond: 'Good', value: 300, price: 13, spot: 0, off: [] };
    const kinds = { skis: 'Skis', snowboard: 'Snowboard', skates: 'Ice skates', hockey: 'Hockey stick', golf: 'Golf clubs', kayak: 'Kayak', sup: 'Paddleboard', tennis: 'Tennis racket', badminton: 'Badminton racket', basketball: 'Basketball', soccer: 'Soccer ball', tabletennis: 'Table tennis', climb: 'Climbing kit', tent: 'Tent', bike: 'Bike', yoga: 'Yoga mat' };
    const opt = (list, cur) => list.map(([v, t]) => `<option value="${v}"${String(v) === String(cur) ? ' selected' : ''}>${t}</option>`).join('');
    return `<section class="wrap"><h1>List your gear</h1><p class="lead">You’re listing as ${esc(PEOPLE[S.lender].name)}. It takes about a minute.</p><form class="lister" id="lister"><div class="fields">
      <fieldset><legend>What is it?</legend><div class="gears">${Object.entries(kinds).map(([k, t]) => `<label><input type="radio" id="g-${k}" name="gear" value="${k}"${k === draft.gear ? ' checked' : ''}>${cutout(k)}<span>${t}</span></label>`).join('')}</div></fieldset>
      <label for="lt">Title</label><input id="lt" name="title" required maxlength="60" value="${esc(draft.title)}">
      <div class="pair"><div><label for="ls">Size</label><input id="ls" name="size" maxlength="30" value="${esc(draft.size)}"></div><div><label for="lc">Condition</label><select id="lc" name="cond">${opt(['Like new', 'Very good', 'Good', 'Well used'].map(x => [x, x]), draft.cond)}</select></div></div>
      <label for="lv">What would it cost to replace? ($)</label><input id="lv" name="value" type="number" min="20" max="3000" required value="${draft.value}">
      <label for="lp">Price a day: <b id="lpn"></b></label><input id="lp" name="price" type="range" min="2" max="60" value="${draft.price}"><p class="hint" id="lh"></p>
      <label for="lo">Pickup spot</label><select id="lo" name="spot">${opt(SPOTS.map((s, i) => [i, s]), draft.spot)}</select>
      <fieldset><legend>Days you can’t hand it over</legend><div class="dow">${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d, i) => `<label><input type="checkbox" id="off-${i}" name="off" value="${i}"${draft.off.includes(i) ? ' checked' : ''}><span>${d}</span></label>`).join('')}</div></fieldset>
      <button class="btn big">Publish listing</button></div><div class="preview"><h2>How renters will see it</h2><div id="prev"></div></div></form></section>`;
  },

  about() {
    const bars = rows => rows.map(([n, v]) => `<div class="hb"><span>${n}</span><i style="width:${v / 7 * 60}%"></i><b>${v}</b></div>`).join('');
    return `<section class="wrap narrow about"><h1>About GearLend</h1><p class="lead">Good sports gear sits in closets while people nearby pay full price for a weekend. GearLend lets students and staff rent it from each other, with proof of condition at every handover.</p>
      <h2>Lenders worry about trust, renters about quality</h2><p>An early survey pointed at what to design first: proof of condition. The counts are small, so they guide the design rather than prove demand.</p><div class="bars"><div class="tray"><h3>Hardest part of renting</h3>${bars(SURVEY.renters)}</div><div class="tray"><h3>Hardest part of lending</h3>${bars(SURVEY.lenders)}</div></div><p class="hint">Number of mentions, spring 2025.</p>
      <h2>Decisions that shaped it</h2><dl class="changes"><div><dt>The deposit follows the gear’s value</dt><dd>A deposit tied to the rental fee would be a few dollars, which can’t cover a scratched pair of skis. It’s about 20% of what the gear is worth, and at least $10.</dd></div><div><dt>Availability comes first</dt><dd>Every card shows the next seven days, so renters don’t have to message owners just to learn what’s free.</dd></div><div><dt>A person decides damage claims</dt><dd>The AI photo check only points out changes. The lender decides and the renter can ask for a review.</dd></div><div><dt>The AI check was tested early</dt><dd>Testing showed what it can and can’t do, and that decided how much it’s allowed to say. <a href="#check">Try it and see the results</a></dd></div></dl>
      <h2>What would ship when</h2><dl class="changes"><div><dt>First release</dt><dd>Campus sign-in, listings, date booking, requests, messages, payment and deposit.</dd></div><div><dt>Next</dt><dd>Two-way ratings, plus syncing availability with lenders’ calendars.</dd></div><div><dt>Later</dt><dd>The AI photo check, once it’s tested on real gear photos, and an in-app wallet.</dd></div></dl>
      <h2>What’s running here</h2><p>The AI photo check is real: a small vision model runs on your device and reads this site’s drawings as photos. People, listings and replies are samples, you choose how the gear comes back, and nothing is charged. Your progress is saved on this device for the day.</p><p><a class="btn" href="#home">Start browsing</a></p></section>`;
  },
  check: () => `<section class="wrap"><h1>AI photo check</h1><p class="lead">It compares pickup and return photos and marks what changed. A person still decides what it means. It runs on your device, so photos are never uploaded.</p><div id="try"></div></section>
    <section class="wrap acc"><h2 id="ah"></h2><div id="acc"></div></section>`,
  lost: () => `<section class="wrap narrow"><h1>We couldn’t find that</h1><p>It may have been cleared when you started over.</p><a class="btn" href="#browse">Browse gear</a></section>`
};

const status = r => ({ 0: 'Waiting for approval', 1: 'Ready for pickup', 2: 'In use', 3: r.review ? 'In review' : r.claimed ? 'Claim sent' : 'Checking return', 4: 'Complete', declined: 'Declined', expired: 'Expired', cancelled: 'Cancelled' }[r.stage]);
const flip = (r, side) => `<div class="hand"><p>${side === 'lender' ? `This part is ${esc(PEOPLE[item(r.item).owner].short)}’s to do.` : 'This part is Waverly’s to do.'}</p><button class="btn" data-act="flip" data-id="${r.id}" data-r="${side}">Switch to ${side === 'lender' ? esc(PEOPLE[item(r.item).owner].short) : 'Waverly'}</button></div>`;

// ---------- AI photo check ----------
const LEVELS = ['No damage', 'Minor', 'Moderate', 'Severe'];
const levels = (act, on, extra = '', by = '') => `<div class="seg" role="group"${by ? ` aria-labelledby="${by}"` : ''}>${LEVELS.map((t, l) => `<button type="button" data-act="${act}" data-l="${l}" ${extra} aria-pressed="${l === on}">${t}</button>`).join('')}</div>`;
// The lender's own choice. The AI may preselect "no damage", never a deduction
const callOf = r => r.call ?? (r.claimed ? r.level : r.ai?.level === 0 ? 0 : undefined);
const agrees = (ai, level) => ai === (level ? 1 : 0);
let job = null; // { key, error } while a check runs
const aiWait = '<div class="aiwait"><p id="aistat" role="status">Starting the model</p><div class="split"><i id="aibar" style="width:4%"></i></div></div>';
const aiIntro = Vision.loaded ? '' : ' The first check downloads a model of about 24 MB.';
function aiBox(r) {
  if (job?.key === r.id && !job.error) return `<div class="ai"><b>AI photo check</b>${aiWait}</div>`;
  if (r.ai) return `<div class="ai"><b>AI photo check: ${Vision.SAYS[r.ai.level].toLowerCase()}</b><p>${r.ai.level === 1 ? 'It can’t judge how bad the damage is, so that part is up to you.' : 'It can be wrong, so compare the photos yourself.'} <a href="#check">See how accurate it is</a></p></div>`;
  return `<div class="ai row2"><div><b>AI photo check</b><p>${job?.key === r.id ? esc(job.error) : `Marks what changed between the two photos. Runs on this device.${Vision.loaded ? '' : aiIntro}`}</p></div><button class="btn" data-act="ai" data-id="${r.id}">${job?.key === r.id ? 'Try again' : 'Run the check'}</button></div>`;
}
// Runs one check and keeps the progress text current
async function examine(key, before, after) {
  job = { key }; const say = (t, w) => { const a = $('#aistat'), b = $('#aibar'); if (a) a.textContent = t; if (b) b.style.width = w + '%'; };
  try {
    const res = await Vision.check(await before(), await after(), (a, b) => say(b < 1 ? 'Starting the model' : `Downloading the model, ${Math.round(a)} of ${Math.round(b)} MB`, Math.max(4, a / b * 80)), () => say('Comparing the photos', 90));
    job = null; return res;
  } catch (e) { console.warn('AI check:', e); job = { key, error: location.protocol === 'file:' ? 'The AI check needs the hosted version of this site. You can still decide by comparing the photos.' : 'The model couldn’t load. Check your connection and try again, or decide by comparing the photos.' }; return null; }
}
function paint() {
  const [p, id] = route(), map = p === 'rental' ? rental(id)?.ai?.map : p === 'check' ? T.res?.map : null;
  document.querySelectorAll('.heat').forEach(c => map ? Vision.heat(c, map) : c.width = c.width);
}

// Try-it page: sample gear or the visitor's own photos
const T = { turn: 0, src: 'sample', gear: 'snowboard', level: 2, seed: 77, before: null, after: null, res: null, strict: Vision.CUTS[0] };
async function trySample() {
  const { gear, level, seed } = T, l = LISTINGS.find(x => x.gear === gear), turn = ++T.turn; T.res = null; job = null;
  const pair = await Promise.all([Photos.shoot(gear, l.surface, 0, seed), Photos.shoot(gear, l.surface, level, seed + 1)]);
  if (turn !== T.turn) return; // a newer choice replaced this one
  [T.before, T.after] = pair; tryView();
}
function tryView() {
  const el = $('#try'); if (!el) return;
  const own = T.src === 'own', full = T.before && T.after, busy = job?.key === 'try' && !job.error, R = T.res && Vision.SAYS[T.res.level];
  el.innerHTML = `<div class="trybar"><div class="seg two2" role="group" aria-label="Photos to compare"><button data-act="trysrc" data-s="sample" aria-pressed="${!own}">Sample gear</button><button data-act="trysrc" data-s="own" aria-pressed="${own}">Your photos</button></div>
      ${own ? '' : `<label class="vh" for="tg">Gear</label><select id="tg">${LISTINGS.map(l => `<option value="${l.gear}"${l.gear === T.gear ? ' selected' : ''}>${esc(l.title)}</option>`).join('')}</select>${levels('trylevel', T.level)}`}</div>
    <div class="pairs">${['before', 'after'].map((k, i) => `<figure><div class="frame${busy ? ' scan' : ''}">${T[k] ? `<canvas class="photo" data-k="${k}" role="img" aria-label="${i ? 'Return' : 'Pickup'} photo"></canvas>${i ? '<canvas class="heat"></canvas>' : ''}` : ''}${own ? `<label class="drop${T[k] ? ' has' : ''}" for="up-${k}">${icon('camera')}<span>${T[k] ? 'Change photo' : `Add ${i ? 'return' : 'pickup'} photo`}</span></label><input class="vh" type="file" accept="image/*" id="up-${k}" data-k="${k}">` : ''}</div><figcaption>${i ? 'Return' : 'Pickup'}</figcaption></figure>`).join('')}</div>
    <div class="ai" id="tryout">${busy ? `<b>AI photo check</b>${aiWait}` : R ? `<b class="big">${R}</b><p>${T.res.level ? 'Pink marks what changed. ' : 'It found nothing worth flagging. '}${own ? 'It hasn’t been tested on a proper set of real photos, so treat this as a rough guide.' : agrees(T.res.level, T.level) ? 'That matches how this sample was made.' : `This sample was made with ${RULES.bands[T.level].name.toLowerCase()}, so the AI got this one wrong.`}</p>${own ? '' : '<button class="btn ghost" data-act="tryagain">Retake these photos</button>'}`
      : `<p>${job?.error ? esc(job.error) : own && !full ? 'Add two photos of the same item from about the same spot. They stay on this device.' : `Ready to compare.${Vision.loaded ? '' : aiIntro}`}</p><button class="btn" data-act="tryrun" ${full ? '' : 'disabled'}>${job?.error ? 'Try again' : 'Run the check'}</button>`}</div>`;
  el.querySelectorAll('.photo').forEach(c => { c.width = 640; c.height = 480; c.getContext('2d').drawImage(T[c.dataset.k], 0, 0); });
  paint(); Motion.glide();
}

function action(r, it, q, p) {
  const lend = S.role === 'lender';
  if (r.stage === 0) return lend
    ? `<h2>Waverly would like to rent this</h2><div class="owner">${face('waverly')}<div><b>Waverly Lin</b><p>Graduate student. Campus ID verified.</p><p>${star(4.9)} from 6 rentals, all returned on time.</p></div></div><p>You’ll earn <b>${money(q.rent)}</b> for ${plural(q.days, 'day')}. A <b>${money(q.hold)}</b> deposit is held in case of damage.</p><div class="btns"><button class="btn big" data-act="approve" data-id="${r.id}">Approve</button><button class="btn ghost" data-act="decline" data-id="${r.id}">Decline</button></div>`
    : `<h2>Request sent to ${esc(p.short)}</h2><p>${icon('clock')} <b class="count" data-id="${r.id}">${left(r)}</b> left for ${esc(p.short)} to answer. If there’s no reply, the request expires and you pay nothing.</p>${flip(r, 'lender')}<div class="btns"><button class="btn ghost" data-act="expire" data-id="${r.id}">See what happens if it expires</button><button class="btn ghost" data-act="cancel" data-id="${r.id}">Cancel request</button></div>`;
  if (!LIVE(r)) {
    const alt = all().filter(x => x.id !== it.id && x.surface === it.surface && isFree(x, r.dates)), more = [...alt, ...all().filter(x => x.id !== it.id && !alt.includes(x) && isFree(x, r.dates))].slice(0, 3);
    return `<h2>${{ declined: `${esc(p.short)} declined this one`, expired: 'This request expired', cancelled: 'You cancelled this request' }[r.stage]}</h2><p>Nothing was charged and no deposit was held.</p><h3>Also free ${range(r.dates)}</h3><div class="grid">${more.map(card).join('')}</div>`;
  }
  if (r.stage === 1) {
    const n = r.photos.filter(Boolean).length;
    return `<h2>Take three photos at pickup</h2><p>Meet at ${place(r.spot)} on ${fmt(r.dates[0])}. Log the condition together before the gear changes hands.</p><p class="hint">Time skips ahead to pickup day.</p><div class="shots">${['Whole item', 'Close-up, top', 'Close-up, base'].map((t, i) => `<button data-act="snap" data-id="${r.id}" data-i="${i}" aria-pressed="${!!r.photos[i]}">${r.photos[i] ? art(it.gear, it.surface, { box: BOX[i] }) : icon('camera')}<span>${r.photos[i] ? t + ', saved' : t}</span></button>`).join('')}</div><button class="btn big" data-act="pickup" data-id="${r.id}" ${n < 3 ? 'disabled' : ''}>${n < 3 ? `${3 - n} more to go` : 'Confirm pickup'}</button>`;
  }
  if (r.stage === 2) return `<h2>Enjoy it. Due back ${fmt(r.dates[1])}</h2><p>Bring it to ${place(r.spot)}. The same three photos are taken again and compared with the originals.</p><fieldset class="pickdmg"><legend>Choose how it comes back</legend>${[0, 1, 2, 3].map(l => `<button data-act="return" data-id="${r.id}" data-l="${l}">${art(it.gear, it.surface, { damage: l, box: '90 50 220 165' })}<span>${RULES.bands[l].name}</span></button>`).join('')}</fieldset>`;
  if (r.stage === 3) {
    const call = callOf(r), C = RULES.bands[call || 0], c = cents(q.hold * r.cut / 100);
    const compare = `<div class="compare${job?.key === r.id && !job.error ? ' scan' : ''}" id="cmp">${art(it.gear, it.surface)}<div class="after">${art(it.gear, it.surface, { damage: r.level })}<canvas class="heat"></canvas></div><i></i><b>Pickup</b><b>Return</b><label class="vh" for="cut">Compare pickup and return photos</label><input id="cut" type="range" min="0" max="100" value="34"></div><p class="hint">Drag to compare.${r.ai?.level ? ' The AI marked what changed in pink.' : ''}</p>`;
    if (r.review) return `<h2>A reviewer is looking at this</h2>${compare}<p>Someone who isn’t part of the rental compares both sets of photos. The ${money(q.hold)} stays on hold until they decide.</p><div class="hand"><p>Skip ahead to the decision.</p><button class="btn" data-act="decide" data-id="${r.id}">See the decision</button></div>`;
    if (r.claimed) return lend ? `<h2>Claim sent for ${money(c)}</h2>${compare}<p>Waverly can accept it or ask for a review.</p>${flip(r, 'renter')}`
      : `<h2>${esc(p.short)} asked for ${money(c)} of your deposit</h2>${compare}<p>${esc(p.short)} chose ${C.name.toLowerCase()}, at ${r.cut}% of the deposit. ${r.ai ? `The AI check said “${Vision.SAYS[r.ai.level].toLowerCase()}”.` : `${esc(p.short)} decided without the AI check.`}</p><p>The other ${money(cents(q.hold - c))} comes back to you.</p><div class="btns"><button class="btn big" data-act="accept" data-id="${r.id}">Accept</button><button class="btn ghost" data-act="dispute" data-id="${r.id}">Ask for a review</button></div>`;
    if (!lend) return `<h2>${esc(p.short)} is checking the return</h2>${compare}<p>If all is well, your deposit is released, at the latest ${RULES.holdHours} hours after return. If ${esc(p.short)} proposes a deduction, you answer before anything is charged.</p>${flip(r, 'lender')}`;
    return `<h2>Has anything changed since pickup?</h2>${compare}${aiBox(r)}<h3 id="yc">Your decision</h3>${levels('call', call, `data-id="${r.id}"`, 'yc')}${call == null ? `<p class="hint">${r.ai ? 'Choose the level that fits what you see.' : 'Run the check for a second opinion, or choose a level yourself.'}</p>` : `${r.ai && !agrees(r.ai.level, call) ? '<p class="hint">This differs from the AI check. That’s fine, the decision is yours.</p>' : ''}${!call
      ? `<p>Waverly’s full deposit is released right away.</p><button class="btn big" data-act="release" data-id="${r.id}">Release ${money(q.hold)} deposit</button>`
      : `<p>For ${C.name.toLowerCase()} you can ask for ${C.min === C.max ? 'the full deposit' : `${C.min}% to ${C.max}% of the deposit`}.</p>${C.min === C.max ? '' : `<label for="claim">Your claim: <b id="cl">${C.min}% (${money(cents(q.hold * C.min / 100))})</b></label><input id="claim" type="range" min="${C.min}" max="${C.max}" value="${C.min}" data-hold="${q.hold}">`}<button class="btn big" data-act="claim" data-id="${r.id}">Send claim to Waverly</button>`}`}`;
  }
  const me = lend ? 'lender' : 'renter', given = r.stars[me], c = cents(q.hold * (r.cut || 0) / 100);
  return `<h2>All settled</h2><p>${c ? `${money(c)} of the deposit went to ${esc(p.short)}. ${c < q.hold ? `The remaining ${money(cents(q.hold - c))} was released.` : 'That’s the full deposit.'}` : `The full ${money(q.hold)} deposit was released.`}${!r.reviewed ? '' : r.final < r.call ? ` The reviewer found ${RULES.bands[r.final].name.toLowerCase()}, not ${RULES.bands[r.call].name.toLowerCase()}, and lowered the claim.` : r.final === 3 ? ' The reviewer agreed with the claim.' : ' The reviewer agreed with the damage level and used the lowest rate for it.'}</p><h3>${given ? 'Your rating' : `How was ${lend ? 'Waverly' : esc(p.short)}?`}</h3><div class="rate" role="group" aria-label="Rating">${[1, 2, 3, 4, 5].map(n => `<button data-act="rate" data-id="${r.id}" data-n="${n}" class="${given >= n ? 'on' : ''}" aria-pressed="${given === n}" aria-label="${plural(n, 'star')}"><svg viewBox="0 0 20 20"><path d="M10 1l2.800 5.800 6.200.900-4.500 4.400 1.100 6.300L10 15.400 4.400 18.400l1.100-6.300L1 7.700l6.200-.900Z"/></svg></button>`).join('')}</div><p>${given ? (r.stars[lend ? 'renter' : 'lender'] ? `${lend ? 'Waverly' : esc(p.short)} gave you ${r.stars[lend ? 'renter' : 'lender']} of 5.` : 'Thanks. Ratings appear once both people have left one.') : 'Both people rate each other, so good renters build a record too.'}</p><a class="btn" href="#browse">Find more gear</a>`;
}

// ---------- partial updates ----------
function results() {
  if (!$('#results')) return;
  const q = S.q.trim().toLowerCase();
  let L = all().filter(x => (!S.cat || x.surface === S.cat) && x.price <= (S.max >= 40 ? 1e9 : S.max) && (!S.saved || S.watch.includes(x.id)) && (!S.free || isFree(x, S.dates || weekend()))
    && (!q || matches(x, q)));
  const by = { low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, rate: (a, b) => PEOPLE[b.owner].rating - PEOPLE[a.owner].rating }[S.sort];
  if (by) L = L.slice().sort(by); else if (S.dates) L = [...L.filter(x => isFree(x, S.dates)), ...L.filter(x => !isFree(x, S.dates))];
  $('#bh').textContent = q ? `Results for “${S.q.trim()}”` : S.cat ? surfaceName(S.cat) : S.saved ? 'Saved gear' : 'All gear';
  $('#count').textContent = plural(L.length, 'listing'); $('#ffl').textContent = S.dates ? 'Only gear free on my dates' : 'Only gear free this weekend';
  $('#chips').innerHTML = [[q, 'q', `“${esc(S.q.trim())}”`], [S.cat, 'cat', S.cat && surfaceName(S.cat)], [S.dates, 'dates', S.dates && range(S.dates)], [S.max < 40, 'max', `Up to ${money(S.max)}`], [S.free, 'free', S.dates ? 'Free on my dates' : 'Free this weekend'], [S.saved, 'saved', 'Saved']].filter(c => c[0]).map(([, k, t]) => `<button data-act="unchip" data-k="${k}" aria-label="Remove filter: ${t}">${t}${icon('x')}</button>`).join('');
  Motion.flip($('#results'), () => $('#results').innerHTML = L.length ? L.map(card).join('') : `<div class="empty"><p>Nothing matches. Try other dates or a higher price.</p><button class="btn" data-act="clear">Clear filters</button></div>`);
}
function buyBox(id) {
  const it = item(id), el = $('#buy'); if (!it || !el) return;
  const q = pick && quote(it, pick), lend = S.role === 'lender', own = it.owner === S.lender;
  el.innerHTML = `<p class="price"><b>${money(it.price)}</b> a day</p>${lend ? `<p>${own ? 'This is your listing.' : 'You’re viewing as a lender.'} Switch to the renter side to request it.</p><button class="btn big" data-act="role" data-r="renter">Switch to renter</button>` : `
    <div class="fast" role="group" aria-label="Quick dates">${[['This weekend', weekend()], ['Next weekend', [WK + 7, WK + 9]], ['A week', [WK, WK + 6]]].map(([t, d]) => `<button data-act="fast" data-a="${d[0]}" data-b="${d[1]}" aria-pressed="${!!pick && pick[0] === d[0] && pick[1] === d[1]}" ${isFree(it, d) ? '' : 'disabled title="Booked for part of this"'}>${t}</button>`).join('')}</div>
    ${calendar(it, month)}<p class="hint">${pick ? `${range(pick)}. Tap a day to change.` : 'Tap your first day, then your last.'}</p>
    <label for="sp">Pickup spot</label><select id="sp">${SPOTS.map((s, i) => `<option value="${i}"${i === spot ? ' selected' : ''}>${s}</option>`).join('')}</select>
    ${q ? `<dl><div><dt>${plural(q.days, 'day')} at ${money(it.price)}</dt><dd>${money(q.rent)}</dd></div><div><dt>Service fee (10%)</dt><dd>${money(q.fee)}</dd></div><div class="t"><dt>You pay</dt><dd id="total">${money(q.total)}</dd></div><div class="h"><dt>${icon('shield')} Deposit hold</dt><dd>${money(q.hold)}, returned</dd></div></dl>` : ''}
    <button class="btn big" data-act="request" data-id="${it.id}" ${q ? '' : 'disabled'}>${q ? 'Request to rent' : 'Choose dates'}</button><p class="hint">You’re only charged if ${esc(PEOPLE[it.owner].short)} approves. No real payment is taken here.</p>`}`;
  if (q) roll($('#total'), buyBox.last, q.total);
  buyBox.last = q ? q.total : null;
}
const thread = id => S.threads[id] || (S.threads[id] = [{ by: item(id).owner, t: 'Hi! Happy to answer anything about this. Pickup is easy most evenings.' }]);
const bubbles = id => thread(id).map(m => `<p class="${m.by === (S.role === 'lender' ? S.lender : 'waverly') ? 'mine' : ''}">${esc(m.t)}</p>`).join('');
function send(id, text) {
  text = text.trim(); if (!text) return;
  const lend = S.role === 'lender', me = lend ? S.lender : 'waverly', other = lend ? 'waverly' : item(id).owner;
  thread(id).push({ by: me, t: text }); save(); $('#log').innerHTML = bubbles(id); $('#log').lastElementChild.classList.add('new');
  setTimeout(() => { if ($('#say')?.dataset.id === id) { $('#log').insertAdjacentHTML('beforeend', '<p class="typing new" aria-label="Typing"><i></i><i></i><i></i></p>'); $('#log').scrollTop = 1e6; } }, 300);
  setTimeout(() => {
    const t = text.toLowerCase(), it = item(id);
    const mine = S.rentals.find(r => r.item === id && LIVE(r) && r.stage < 4);
    const a = lend ? 'Great, thank you!' : mine && /free|avail|weekend/.test(t) ? (mine.stage ? `You’re all set for ${range(mine.dates)}.` : `I have your request for ${range(mine.dates)}. I’ll answer it soon.`) : /free|avail|weekend/.test(t) ? (isFree(it, weekend()) ? 'Yes, it’s free this weekend. Send a request and I’ll approve it.' : 'It’s taken this weekend, but the calendar shows what’s open.') : /fit|size/.test(t) ? `It’s listed as ${it.size}. We can check the fit at pickup.` : /meet|pm|am|pick/.test(t) ? `That works. I’ll be at ${place(mine ? mine.spot : it.spot)}.` : 'Sounds good. Let me know if anything else comes up.';
    thread(id).push({ by: other, t: a }); save();
    if ($('#say')?.dataset.id === id) { $('#log').innerHTML = bubbles(id); $('#log').lastElementChild.classList.add('new'); $('#log').scrollTop = 1e6; }
  }, 1300);
  $('#log').scrollTop = 1e6;
}
// Home page: try each damage level and see where the deposit goes
function proof() {
  const el = $('#proof'); if (!el) return;
  const it = item('snowboard'), hold = deposit(it), B = RULES.bands[wear], lo = cents(hold * B.min / 100), hi = cents(hold * B.max / 100), x = $('#cmp')?.style.getPropertyValue('--x') || '34%';
  el.innerHTML = `<div class="compare" id="cmp" style="--x:${x}">${art('snowboard', 'snow')}<div class="after">${art('snowboard', 'snow', { damage: wear })}</div><i></i><b>Pickup</b><b>Return</b><label class="vh" for="cut">Compare pickup and return photos</label><input id="cut" type="range" min="0" max="100" value="${parseFloat(x)}"></div>
    <div class="verdict"><h3 id="pl">How did it come back?</h3><div class="seg" role="group" aria-labelledby="pl">${[0, 1, 2, 3].map(l => `<button data-act="level" data-l="${l}" aria-pressed="${l === wear}">${['No damage', 'Minor', 'Moderate', 'Severe'][l]}</button>`).join('')}</div>
    <div class="split" aria-hidden="true"><i style="width:${B.max}%"></i></div>
    <p class="big">${!wear ? `All ${money(hold)} goes back to the renter` : lo === hi ? `The lender can claim the full ${money(hold)}` : `The lender can claim ${money(lo)} to ${money(hi)}`}</p>
    <p>${wear ? `That’s ${B.min === B.max ? '100%' : `${B.min}% to ${B.max}%`} of a ${money(hold)} deposit. The renter can accept or ask for a review before anything is charged.` : `The deposit is a hold, not a charge. It’s released ${RULES.holdHours} hours after return, or sooner if the lender confirms.`}</p></div>`;
}
// How well the check did on gear it wasn't tuned on
function accuracy() {
  const el = $('#acc'); if (!el) return;
  const cut = T.strict, m = [0, 1, 2, 3].map(() => [0, 0]);
  AI_RESULTS.test.forEach(([, l, s]) => m[l][s >= cut ? 1 : 0]++);
  const sum = (a, b) => a + b, bad = m.slice(1).flat().reduce(sum), found = bad - m[1][0] - m[2][0] - m[3][0], clean = m[0].reduce(sum), alarms = clean - m[0][0];
  const missed = {}; AI_RESULTS.practice.forEach(([g, l, s]) => { if (l && s < Vision.CUTS[0]) missed[g] = 1; });
  const std = AI_RESULTS.test.filter(([, l, s]) => l && s >= Vision.CUTS[0]).length;
  $('#ah').textContent = `It caught ${std} of ${bad} damaged items in testing`;
  const cells = m.map((row, l) => `<tr><th scope="row">${RULES.bands[l].name}</th>${row.map((n, k) => `<td class="${!n ? 'zero' : agrees(k, l) ? 'hit' : 'miss'}">${n}</td>`).join('')}</tr>`).join('');
  if (!$('.mx')) el.innerHTML = `<div><p>${AI_RESULTS.test.length} photo pairs of 8 kinds of gear it wasn’t tuned on, with small changes in angle and light.</p><table class="mx"><thead><tr><td></td>${Vision.SAYS.map(t => `<th scope="col">${t}</th>`).join('')}</tr></thead><tbody></tbody></table><p class="hint">Rows show the real condition, columns show what the AI said. Green is right, red is wrong.</p></div>
    <div class="tune"><h3>Tuning is a product choice</h3><p>A sensitive check bothers honest renters. A relaxed one leaves lenders with the bill. Drag to see the trade-off.</p><label for="strict">How much change counts as damage</label><input id="strict" type="range" min="0.1" max="8" step="0.05" value="${cut}"><dl><div><dt>Damage missed</dt><dd id="ms"></dd></div><div><dt>False alarms</dt><dd id="fa"></dd></div></dl>
    <h3>Where it falls short</h3><p>It was tested on this site’s drawings, not real photos, so real results will differ. It missed damage on ${Object.keys(missed).map(g => ({ skis: 'skis', kayak: 'kayaks', bike: 'bikes', soccer: 'soccer balls', hockey: 'hockey sticks', snowboard: 'snowboards', basketball: 'basketballs', tabletennis: 'table tennis bats' }[g])).join(', ').replace(/, ([^,]*)$/, ' and $1')} while it was being tuned. It also couldn’t judge how bad damage was, often rating a moderate mark as severe, so it only says whether it found something.</p></div>`;
  $('.mx tbody').innerHTML = cells; $('#ms').textContent = `${bad - found} of ${bad}`; $('#fa').textContent = `${alarms} of ${clean}`;
}
function earn() {
  const g = $('#eg'); if (!g) return; const it = item(g.value), d = +$('#ed').value;
  $('#edn').textContent = d; $('#esum').innerHTML = `<b>${money(it.price * d)}</b> a month, at ${money(it.price)} a day`;
}
function lister() {
  const f = $('#lister'); if (!f) return;
  const v = Math.min(3000, Math.max(20, +f.value.value || 20)), sug = Math.min(60, Math.max(2, Math.round(v * .045)));
  draft = { gear: f.gear.value, title: f.title.value, size: f.size.value, cond: f.cond.value, value: v, price: +f.price.value, spot: +f.spot.value, off: [...f.querySelectorAll('[name=off]:checked')].map(x => +x.value) };
  $('#lpn').textContent = money(draft.price);
  $('#lh').innerHTML = `Suggested for gear at this value: ${money(sug)} a day. <button type="button" data-act="suggest" data-p="${sug}">Use ${money(sug)}</button>`;
  $('#prev').innerHTML = card({ ...draft, id: 'preview', title: draft.title || 'Your title', surface: LISTINGS.find(x => x.gear === draft.gear).surface, owner: S.lender, busy: [] }) + `<p>Deposit held from each renter: <b>${money(deposit(draft))}</b></p>`;
  $('#prev').inert = true;
}

// ---------- actions ----------
const freshPhotos = () => [0, 0, 0];
function openItem(id, dates) { S.dates = dates || S.dates; go('item-' + id); }
function settle(r, cut) { r.cut = cut; r.stage = 4; }
const acts = {
  watch(d) { const was = S.watch; S.watch = was.includes(d.id) ? was.filter(x => x !== d.id) : [...was, d.id]; document.querySelectorAll(`.heart[data-id="${d.id}"]`).forEach(b => { const on = S.watch.includes(d.id); b.classList.toggle('on', on); b.classList.toggle('pop', on); b.setAttribute('aria-pressed', on); }); S.watch.includes(d.id) ? toast('Saved') : toast('Removed from saved', () => { S.watch = was; render(1); }); },
  cat(d) { S.cat = d.c; S.q = ''; S.saved = false; go('browse'); },
  clear() { const { q, cat, max, free, saved, dates } = S; Object.assign(S, { q: '', cat: '', max: 40, free: false, saved: false, dates: null }); render(1); toast('Filters cleared', () => { Object.assign(S, { q, cat, max, free, saved, dates }); render(1); }); },
  unchip(d) { S[d.k] = { q: '', cat: '', dates: null, max: 40, free: false, saved: false }[d.k]; render(1); $('#fs').focus({ preventScroll: true }); },
  undo() { const f = toast.undo; $('#toast').className = ''; toast.undo = null; if (f) f(); },
  motion() { Still.toggle(); render(1); $('#foot [data-act=motion]')?.focus({ preventScroll: true }); toast(calm.matches ? 'Animations are off' : 'Animations are on'); },
  theme(d, el) { Motion.theme(() => { Theme.toggle(); Theme.sync(); }, el); },
  open(d) { go('item-' + d.id); },
  cellday(d) { openItem(d.id, [+d.n, +d.n]); },
  view(d, el) { const it = item(d.id); const s = $('#stage'); s.classList.add('zoom'); s.innerHTML = art(it.gear, it.surface, { box: BOX[d.i] }); document.querySelectorAll('.thumbs button').forEach(b => b.setAttribute('aria-pressed', b === el)); },
  fast(d) { pick = S.dates = [+d.a, +d.b]; month = monthOf(pick[0]); buyBox(route()[1]); $(`.fast [data-a="${d.a}"][data-b="${d.b}"]`)?.focus(); },
  level(d) { wear = +d.l; proof(); Motion.glide(); $(`[data-act=level][data-l="${d.l}"]`)?.focus({ preventScroll: true }); },
  role(d) {
    S.role = d.r; const [p, id] = route(), it = p === 'rental' ? rental(id) && item(rental(id).item) : p === 'messages' && id ? item(id) : null;
    if (d.r === 'lender' && it) S.lender = it.owner;
    if (d.r === 'renter' && p === 'list') go('home'); else render(1);
    toast(`Now viewing as ${PEOPLE[d.r === 'lender' ? S.lender : 'waverly'].name}`); },
  flip(d) { S.role = d.r; if (d.r === 'lender') S.lender = item(rental(d.id).item).owner; render(); toast(`Now viewing as ${PEOPLE[d.r === 'lender' ? S.lender : 'waverly'].name}`); },
  month(d) { month = Math.max(0, month + +d.d); buyBox(route()[1]); },
  day(d) {
    const n = +d.n, it = item(route()[1]);
    pick = pick && pick[0] === pick[1] && n > pick[0] && isFree(it, [pick[0], n]) ? [pick[0], n] : [n, n];
    S.dates = pick; buyBox(it.id); $(`#buy [data-n="${n}"]`)?.focus();
  },
  request(d) {
    const r = { id: 'r' + Date.now().toString(36), item: d.id, dates: pick, spot, stage: 0, at: Date.now(), photos: freshPhotos(), level: 0, cut: 0, stars: {} };
    S.rentals.unshift(r); S.role = 'renter'; go('rental-' + r.id); toast('Request sent');
  },
  approve(d) { rental(d.id).stage = 1; render(); toast('Approved. Waverly has been told.'); },
  decline(d) { rental(d.id).stage = 'declined'; S.role = 'renter'; render(); },
  expire(d) { rental(d.id).stage = 'expired'; render(); },
  cancel(d) { rental(d.id).stage = 'cancelled'; render(); toast('Request cancelled', () => { const r = rental(d.id); if (r && isFree(item(r.item), r.dates)) { r.stage = 0; render(); } else toast('Those dates have been taken since'); }); },
  snap(d) { rental(d.id).photos[d.i] = 1; render(1); const b = $(`[data-act=snap][data-i="${d.i}"]`); b?.classList.add('fresh'); b?.focus(); },
  pickup(d) { rental(d.id).stage = 2; render(); toast('Pickup logged'); },
  return(d) { Object.assign(rental(d.id), { stage: 3, level: +d.l }); S.role = 'lender'; S.lender = item(rental(d.id).item).owner; render(); toast(`Returned. Now viewing as ${PEOPLE[S.lender].name}`); },
  claim(d) { const r = rental(d.id); r.call = callOf(r); r.cut = +($('#claim')?.value || 100); r.claimed = true; render(); },
  call(d) { rental(d.id).call = +d.l; render(1); $(`#act [data-act=call][data-l="${d.l}"]`)?.focus({ preventScroll: true }); },
  async ai(d) {
    const r = rental(d.id), it = item(r.item), shot = (l, s) => () => Photos.shoot(it.gear, it.surface, l, s), run = examine(r.id, shot(0, 501), shot(r.level, 502 + r.level));
    render(1); const res = await run; if (res) { r.ai = res; r.call = undefined; save(); }
    if (route()[1] === r.id) { render(1); $('#act .ai')?.scrollIntoView({ block: 'nearest' }); }
  },
  trysrc(d) { if (T.src === d.s) return; T.src = d.s; T.turn++; T.before = T.after = T.res = null; job = null; if (d.s === 'sample') trySample(); else tryView(); },
  trylevel(d) { T.level = +d.l; T.seed += 2; trySample().then(() => $(`[data-act=trylevel][data-l="${d.l}"]`)?.focus({ preventScroll: true })); },
  tryagain() { T.seed += 2; trySample().then(() => acts.tryrun()); },
  async tryrun() { const a = T.before, b = T.after, run = examine('try', async () => a, async () => b); tryView(); const res = await run; if (T.before === a && T.after === b) { T.res = res; tryView(); } },
  release(d) { settle(rental(d.id), 0); render(); toast('Deposit released'); },
  accept(d) { settle(rental(d.id), rental(d.id).cut); render(); },
  dispute(d) { rental(d.id).review = true; render(); },
  // The reviewer goes by what actually happened, never above the claim
  decide(d) { const r = rental(d.id); r.call = callOf(r); r.final = Math.min(r.call, r.level); r.reviewed = true; settle(r, RULES.bands[r.final].min); render(); },
  rate(d) { rental(d.id).stars[S.role] = +d.n; render(1); },
  quick(d, el) { send(d.id, el.textContent); },
  suggest(d) { $('#lp').value = d.p; lister(); Motion.glide(); },
  tour() { S.tour = !S.tour; tour(); },
  about() { go('about'); },
  reset() { const was = S; S = { ...fresh(), role: 'renter' }; draft = null; edited = false; pick = null; save(); go('home'); render(); toast('Back to the start', () => { S = was; render(); }); },
  step() {
    const n = tourStep(), r = latest();
    if (n < 2) { S.role = 'renter'; pick = null; return openItem('skis', isFree(item('skis'), weekend()) ? weekend() : null); }
    S.role = n === 2 || (r.stage === 3 && !r.claimed) ? 'lender' : 'renter'; if (S.role === 'lender') S.lender = item(r.item).owner;
    go('rental-' + r.id);
  }
};

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
  e.preventDefault(); acts[b.dataset.act](b.dataset, b); save(); tour();
});
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target;
  if (f.id === 'find') { S.q = $('#q').value; S.cat = ''; S.saved = false; go('browse'); }
  if (f.id === 'when') { S.q = $('#hq').value; S.cat = ''; S.saved = false; S.free = !!S.dates; go('browse'); }
  if (f.id === 'say') { send(f.dataset.id, $('#msg').value); $('#msg').value = ''; }
  if (f.id === 'lister') {
    lister(); if (!draft.title.trim()) return $('#lt').focus();
    const id = 'mine' + Date.now().toString(36);
    S.added.unshift({ ...draft, id, surface: LISTINGS.find(x => x.gear === draft.gear).surface, owner: S.lender, busy: [], about: 'New listing.' });
    draft = null; edited = false; S.role = 'lender'; go('item-' + id); toast('Your listing is live');
  }
  save();
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.field === 'dates') { S.dates = t.value ? t.value.split('-').map(Number) : null; pick = null; if ($('#results')) results(); else if (route()[0] === 'home') { const y = scrollY, q = $('#hq').value; render(1); $('#hq').value = q; $('#hd').focus({ preventScroll: true }); scrollTo(0, y); } }
  if (t.matches('.combo input')) suggestions(t);
  if (t.id === 'tg') { T.gear = t.value; T.seed += 2; trySample().then(() => $('#tg')?.focus({ preventScroll: true })); }
  if (t.id === 'strict') { T.strict = +t.value; accuracy(); }
  if (t.type === 'file' && t.files[0]) createImageBitmap(t.files[0]).then(b => {
    const c = document.createElement('canvas'), k = Math.max(640 / b.width, 480 / b.height); c.width = 640; c.height = 480;
    c.getContext('2d').drawImage(b, (640 - b.width * k) / 2, (480 - b.height * k) / 2, b.width * k, b.height * k); T[t.dataset.k] = c; T.res = null; job = null; tryView();
  }, () => toast('That file isn’t a photo this browser can open. Try a JPG or PNG.'));
  if (t.name === 'cat') { S.cat = t.value; results(); }
  if (t.id === 'fm') { S.max = +t.value; $('#fmn').textContent = money(S.max) + (S.max >= 40 ? '+' : ''); results(); }
  if (t.id === 'ff') { S.free = t.checked; results(); }
  if (t.id === 'fw') { S.saved = t.checked; results(); }
  if (t.id === 'fs') { S.sort = t.value; results(); }
  if (t.id === 'sp') spot = +t.value;
  if (t.id === 'cut') $('#cmp').style.setProperty('--x', t.value + '%');
  if (t.id === 'claim') $('#cl').textContent = `${t.value}% (${money(cents(t.dataset.hold * t.value / 100))})`;
  if (t.id === 'eg' || t.id === 'ed') earn();
  if (t.closest('#lister')) {
    // Fill in sensible details for the chosen gear until the person types their own
    if (t.name === 'gear' && !edited) { const x = LISTINGS.find(l => l.gear === t.value), f = $('#lister'); f.title.value = x.title; f.size.value = x.size; f.cond.value = x.cond; f.value.value = x.value; f.price.value = x.price; }
    if (['title', 'size', 'value', 'price'].includes(t.name)) edited = true;
    lister();
  }
  save();
});

// ---------- router ----------
const route = () => { const h = location.hash.slice(1) || 'home', i = h.indexOf('-'); return i < 0 ? [h] : [h.slice(0, i), h.slice(i + 1)]; };
let lastItem = null;
function render(stay) {
  const [p, id] = route();
  if (p === 'item' && item(id)) {
    const it = item(id);
    if (lastItem !== id) { month = 0; spot = it.spot; }
    pick = S.dates && isFree(it, S.dates) ? S.dates : null; lastItem = id;
    if (pick) month = monthOf(pick[0]); buyBox.last = null;
  }
  if (p === 'list') S.role = 'lender';
  chrome();
  $('#main').innerHTML = (Object.hasOwn(pages, p) ? pages[p] : pages.lost)(id);
  if (p === 'item') buyBox(id);
  if (p === 'check') { tryView(); accuracy(); if (!T.before && T.src === 'sample') trySample(); }
  results(); earn(); proof(); paint(); lister(); tour(); save(); Theme.sync(); Motion.glide();
  const h = $('#main h1'); document.title = p === 'home' || !h ? 'GearLend' : h.textContent + ' | GearLend';
  $('#main').classList.toggle('rise', stay !== 1);
  if (stay !== 1) { scrollTo(0, 0); if (render.ran) $('#main').focus({ preventScroll: true }); }
  render.ran = true;
}

// Opening a card grows its picture into the item page, where supported
let morph = null;
addEventListener('hashchange', () => { const pic = morph?.isConnected && route()[0] === 'item' ? morph : null; morph = null; Motion.page(render, pic); });

// ---------- pointer and keyboard touches ----------
document.addEventListener('click', e => { const a = e.target.closest('.card a[href^="#item-"], .card [data-act=cellday]'); morph = a ? a.closest('.card').querySelector('a') : null; }, true);
document.addEventListener('focusin', e => { if (e.target.matches('.combo input')) suggestions(e.target); if (e.target.matches('.days button')) stretch(e.target); });
document.addEventListener('focusout', e => { if (e.target.matches('.combo input')) shut(e.target); });
document.addEventListener('mousedown', e => { if (e.target.closest('.sug')) e.preventDefault(); });
document.addEventListener('keydown', e => {
  const t = e.target;
  if (e.key === '/' && !e.ctrlKey && !e.metaKey && !t.matches('input:not([type=range],[type=checkbox],[type=radio]),select,textarea')) { e.preventDefault(); $('#q').focus(); $('#q').select(); return; }
  if (!t.matches?.('.combo input')) return;
  const ul = t.nextElementSibling, o = [...ul.querySelectorAll('[role=option]')], cur = o.findIndex(x => x.getAttribute('aria-selected') === 'true');
  if (e.key === 'Escape' && !ul.hidden) { e.preventDefault(); shut(t); }
  if (e.key === 'Enter' && !ul.hidden && cur >= 0) { e.preventDefault(); o[cur].click(); }
  if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && o.length) {
    e.preventDefault(); if (ul.hidden) return suggestions(t);
    const n = (cur + (e.key === 'ArrowDown' ? 1 : cur < 0 ? 0 : -1) + o.length) % o.length;
    o.forEach((x, i) => x.setAttribute('aria-selected', i === n)); t.setAttribute('aria-activedescendant', o[n].id); o[n].scrollIntoView({ block: 'nearest' });
  }
});
// Preview the range while choosing the last day
function stretch(b) {
  const it = item(route()[1]), n = +b.dataset.n, on = pick && pick[0] === pick[1] && n > pick[0] && isFree(it, [pick[0], n]);
  document.querySelectorAll('.days button').forEach(x => x.classList.toggle('hov', !!on && +x.dataset.n > pick[0] && +x.dataset.n <= n));
}
document.addEventListener('pointerover', e => { const b = e.target.closest?.('.days button'); if (b) stretch(b); else if ($('.days .hov')) document.querySelectorAll('.hov').forEach(x => x.classList.remove('hov')); });
if (matchMedia('(hover: hover)').matches) document.addEventListener('pointermove', e => {
  const k = $('.kit'); if (!k || calm.matches || !e.target.closest('.hero')) return;
  k.style.setProperty('--px', (e.clientX / innerWidth - .5).toFixed(3)); k.style.setProperty('--py', (e.clientY / innerHeight - .5).toFixed(3));
});
addEventListener('scroll', () => $('#top').classList.toggle('up', scrollY > 8), { passive: true });
setInterval(() => document.querySelectorAll('.count').forEach(el => {
  const r = rental(el.dataset.id); if (!r) return;
  if (r.at && Date.now() > r.at + RULES.approvalHours * 36e5) { r.stage = 'expired'; render(1); } else el.textContent = left(r);
}), 1000);

const hot = window.claude?.hot;
hot?.snapshot?.(() => S);
const start = d => { load(d && d.stamp ? d : null); render(); };
if (hot?.ready) hot.ready(start); else start(hot?.data);
}
