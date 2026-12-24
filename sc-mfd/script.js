// SPDX-License-Identifier: Apache-2.0
// Builds the MFD from layout.js. Buttons use LibreShard's declarative mode: data-key (press) or
// data-hold (held while the finger is on it). With the Star Citizen connector (telemetry.js), a tap
// button also gets data-action while the connector is connected: it wins over data-key, so the
// button runs the game action through the connector, and goes back to its key when it isn't.
// A button whose game default is a mouse input (mouse in layout.js) sends it with Shard.pointer.

const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};

/* ---------- Texts (strings.js) ---------- */
// The same lookup LibreShard uses: ?lang= from the viewer, else the browser; exact language, then its
// base, then English. Shard.t() isn't there yet when this script runs (shard-api.js comes after).
const LANG = (new URLSearchParams(location.search).get('lang') || navigator.language || 'en').toLowerCase();
const t = (key, vars = {}) => {
  const all = window.SHARD_STRINGS || {};
  const table = [LANG, LANG.split('-')[0], 'en'].map((l) => all[l]).find((s) => s && key in s);
  const text = table ? table[key] : key;
  return text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
};
document.documentElement.lang = LANG.split('-')[0];
// LibreShard fills these too when it loads; doing it here also covers opening the shard on its own
document.querySelectorAll('[data-i18n]').forEach((e) => { e.textContent = t(e.dataset.i18n); });
document.querySelectorAll('[data-i18n-aria]').forEach((e) => { e.setAttribute('aria-label', t(e.dataset.i18nAria)); });

/* ---------- Saved settings (the viewer keeps them through Shard.save) ---------- */
const settings = {
  theme: 'rsi',
  fontScale: 1,
  tab: null,
  view: 'cockpit', // 'cockpit' (panels, cockpit.js) | 'full' (every section)
  order: {}, // mode id → the titles of its sections in the chosen order
  useApi: true, // run tap buttons through the Star Citizen connector while it's connected
  autoTab: true, // switch tabs with what the player does in the game
  shipTheme: true, // while in a ship, the colors of its maker (the chosen theme stays in `theme`)
  // Cockpit mode, per layout (phone, tablet, wide, strip, bar), tab and variant (keys, tlm): what the
  // user put in each slot, pinned panels, how many at once; whether the game has ever connected (the
  // telemetry panels from then on, for good); the ships that used mining or salvage
  cockpit: { slots: {}, pins: {}, count: {}, ever: false, learned: {} },
};
const save = () => { if (window.Shard && Shard.save) Shard.save(settings); };

/* ---------- Short key label (as in the game's keybinding menu) ---------- */
const KEY_LABEL = {
  alt: 'LALT', ralt: 'RALT', ctrl: 'LCTRL', rctrl: 'RCTRL', shift: 'LSHIFT', backspace: 'BKSP',
  pageup: 'PGUP', pagedown: 'PGDN', numpadplus: 'NUM+', numpaddiv: 'NUM/', insert: 'INS', delete: 'DEL',
  comma: ',', period: '.', slash: '/', semicolon: ';', apostrophe: "'", lbracket: '[', rbracket: ']', backslash: '\\',
};
const keyLabel = (combo) => combo.split('+')
  .map((p) => KEY_LABEL[p] || (p.startsWith('numpad') ? 'NUM' + p.slice(6) : p.toUpperCase()))
  .join('+');

/* ---------- Mouse buttons (layout.js mouse) ---------- */
// The game's mouse input → what Shard.pointer sends, and its label
const MOUSE = {
  mouse1: { button: 'left', label: 'LMB' },
  mouse3: { button: 'middle', label: 'MMB' },
  mwheel_up: { wheel: -1, label: 'WHEEL ▲' }, // scroll() counts down as positive
};
const pointer = () => (window.Shard && Shard.pointer) || null;

// A mouse button sends its input unless the connector runs its action (data-action: the viewer
// sends that) or the telemetry says the game is in another operator mode (mode-off).
function wireMouse(btn, b) {
  const m = MOUSE[b.mouse];
  const idle = () => !!btn.dataset.action || btn.classList.contains('mode-off') || !pointer();
  if (!b.hold) {
    btn.addEventListener('click', () => {
      if (idle()) return;
      if (m.wheel) pointer().scroll(0, m.wheel);
      else pointer().click(m.button);
    });
    return;
  }
  // Held while the finger is on it, like data-hold; the release also comes if the finger slides off
  let down = null;
  const release = () => {
    if (down === null) return;
    const p = pointer();
    down = null;
    if (p) p.up(m.button);
  };
  btn.addEventListener('pointerdown', (e) => {
    if (down !== null || idle()) return;
    down = e.pointerId;
    try { btn.setPointerCapture(e.pointerId); } catch { /* not capturable */ }
    pointer().down(m.button);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    btn.addEventListener(type, (e) => { if (e.pointerId === down) release(); });
  }
}

/* ---------- Game Telemetry (telemetry.js), through the Star Citizen connector ---------- */
const TLM = window.MFD_TELEMETRY;
// status: the connector's (connectorStatus), 'unsupported' before LibreShard 0.8, null if not approved
const live = { status: null, state: {}, actions: null, autoFrom: null, seen: false, place: {}, placeTimer: null };
const connected = () => live.status === 'connected';

// Whether a connector action runs now: on in the settings, connected, and the action assigned on
// the PC (null in Shard.actions() if the user removed it or the connector is missing)
const apiReady = (id) => settings.useApi && connected() && !!live.actions && live.actions[id] != null;

// Puts or takes away a button's data-action. A guarded button only has it while armed, like its key.
function applyApi(btn) {
  const id = btn.dataset.api;
  if (!id) return;
  const ready = apiReady(id);
  const on = ready && !btn.classList.contains('mode-off') && (!btn.classList.contains('guard') || btn.classList.contains('armed'));
  if (on) btn.dataset.action = id;
  else delete btn.dataset.action;
  // A hold button with api: true (layout.js) is a tap of the action while it runs, and holds its key
  // otherwise: the viewer gives data-action the tap, but a data-hold would still hold the key
  if (btn.dataset.holdKey) {
    if (on) btn.removeAttribute('data-hold');
    else btn.setAttribute('data-hold', btn.dataset.holdKey);
  }
  if (btn.dataset.holdKey || btn.dataset.mouseHold) btn.classList.toggle('is-hold', !on);
  btn.classList.toggle('via-api', ready);
}

/* ---------- Buttons ---------- */
const GUARD_MS = 4000; // how long a guarded button stays armed

function makeButton(b) {
  const btn = el('button', 'mfd-btn');
  if (b.tone) btn.classList.add('tone-' + b.tone);
  if (b.span) btn.style.gridColumn = 'span ' + b.span;
  if (b.i) btn.append(el('i', 'i i-' + b.i));

  const txt = el('span', 'txt');
  txt.append(el('span', 'lbl', b.l));
  if (b.guard) txt.append(el('span', 'sub', t('tapToArm')));
  else if (b.hint) txt.append(el('span', 'sub', t(b.hint)));
  btn.append(txt);

  const meta = el('span', 'meta');
  if (b.hold) meta.append(el('span', 'tag', typeof b.hold === 'string' ? 'HOLD · ' + b.hold : 'HOLD'));
  // Its game action, for the telemetry (telemetry.js): what lights it, a count, the connector's action
  const game = b.a.split('/')[1];
  btn.dataset.game = game;
  if (TLM.count[game]) meta.append(el('span', 'val'));
  if ((!b.hold || b.api) && TLM.actions[game]) btn.dataset.api = TLM.prefix + TLM.actions[game][0];
  if (b.hold && btn.dataset.api && b.k) btn.dataset.holdKey = b.k;
  meta.append(el('span', 'kb', b.mouse ? MOUSE[b.mouse].label : keyLabel(b.k)));
  if (btn.dataset.api) meta.append(el('span', 'kb-api', 'TLM'));
  btn.append(meta);

  if (b.bind) btn.title = t('bindTitle', { key: keyLabel(b.k) });
  const attr = b.hold ? 'data-hold' : 'data-key';
  if (b.hold) btn.classList.add('is-hold');

  if (b.mouse) {
    btn.dataset.mouse = b.mouse;
    if (b.hold) btn.dataset.mouseHold = '1';
    wireMouse(btn, b);
    applyApi(btn);
    return btn;
  }

  if (!b.guard) {
    btn.setAttribute(attr, b.k);
    applyApi(btn);
    return btn;
  }

  // Guarded: the first tap arms the button and only the next one sends the key. The attribute is set
  // and removed in a setTimeout, so shard-api's listener (on document, it runs after this one)
  // doesn't act on the arming tap.
  btn.classList.add('guard');
  let timer;
  const sub = txt.querySelector('.sub');
  const disarm = () => {
    clearTimeout(timer);
    btn.removeAttribute(attr);
    btn.classList.remove('armed');
    applyApi(btn);
    sub.textContent = t('tapToArm');
  };
  btn.addEventListener('click', () => {
    if (btn.classList.contains('armed')) return setTimeout(disarm, 0);
    setTimeout(() => {
      btn.setAttribute(attr, b.k);
      btn.classList.add('armed');
      applyApi(btn);
      sub.textContent = b.hold ? t('holdToRun') : t('tapToRun');
      timer = setTimeout(disarm, GUARD_MS);
    }, 0);
  });
  // While held it doesn't disarm: without data-hold, shard-api wouldn't send the 'up'
  btn.addEventListener('pointerdown', () => { if (btn.classList.contains('armed')) clearTimeout(timer); });
  const rearm = () => {
    if (!btn.classList.contains('armed')) return;
    clearTimeout(timer);
    timer = setTimeout(disarm, GUARD_MS);
  };
  btn.addEventListener('pointerup', rearm);
  btn.addEventListener('pointercancel', rearm);
  return btn;
}

function makeScreen(s) {
  const sc = el('section', 'screen' + (s.cols >= 3 ? ' dense' : '') + (s.status ? ' is-status' : ''));
  sc.dataset.id = s.title; // identifies the section when saving the order
  const head = el('header', 'screen-head');
  head.append(el('span', 'grip'), el('span', 'code', s.code), el('h3', null, s.title));
  head.addEventListener('pointerdown', (e) => startDrag(e, sc));
  sc.append(head);

  if (s.status) {
    sc.append(makeStatus());
    renderStatus(sc);
    return sc;
  }

  const body = el('div', 'screen-body');
  body.style.gridTemplateColumns = 'repeat(' + s.cols + ', 1fr)';
  for (const b of s.items) body.append(b ? makeButton(b) : el('div', 'cell-empty'));
  sc.append(body);

  if (s.readout === 'quantum') {
    sc.append(makeQuantumReadout());
    renderStatus(sc);
  }
  if (s.note) sc.append(el('p', 'screen-note', t(s.note)));
  return sc;
}

/* ---------- Ship status and quantum readout (Game Telemetry) ---------- */
// Each value is an element with data-v (what it shows) filled by renderStatus(). Labels stay in
// English, like the game's own displays.
const GAUGES = [
  ['SPD', 'flight.speed', 'm/s'], ['AGL', 'flight.radar-altitude', 'm'], ['ALT', 'flight.altitude', 'm'],
  ['V/S', 'flight.vertical-speed', 'm/s'], ['HDG', 'flight.heading', '°'], ['G', 'flight.g', ''],
];
const BARS = [['HULL', 'ship.health'], ['SHLD', 'shields.level'], ['H₂', 'fuel.hydrogen'], ['QT', 'fuel.quantum'], ['BOOST', 'flight.boost']];
const WARNINGS = [['PWR', 'pwr'], ['WPN', 'wpn'], ['THR', 'thr'], ['SHLD', 'shld'], ['COOL', 'cool'], ['QDRV', 'qdrv'], ['RADR', 'radr'], ['PROX', 'prox'], ['HIT', 'hit'], ['MISL', 'misl']];
const FACES = [['F', 'front'], ['B', 'back'], ['L', 'left'], ['R', 'right']];

function makeStatus() {
  const box = el('div', 'sts');
  const ship = el('div', 'sts-ship');
  const name = el('b');
  name.dataset.v = 'ship.name';
  const maker = el('span');
  maker.dataset.v = 'ship.manufacturer';
  ship.append(name, maker);

  const gauges = el('div', 'sts-gauges');
  for (const [label, key, unit] of GAUGES) {
    const g = el('div', 'gauge');
    const v = el('b');
    v.dataset.v = key;
    g.append(el('span', 'g-l', label), v, el('small', null, unit));
    gauges.append(g);
  }

  const bars = el('div', 'sts-bars');
  for (const [label, key] of BARS) {
    const row = el('div', 'bar');
    const track = el('span', 'bar-track');
    const fill = el('span', 'bar-fill');
    fill.dataset.bar = key;
    track.append(fill);
    const v = el('b');
    v.dataset.v = key;
    v.dataset.unit = '%';
    row.append(el('span', 'g-l', label), track, v);
    bars.append(row);
  }

  const faces = el('div', 'sts-faces');
  for (const [label, side] of FACES) {
    const f = el('div', 'face');
    const v = el('b');
    v.dataset.v = 'shields.' + side;
    v.dataset.unit = '%';
    f.append(el('span', 'g-l', 'SHD ' + label), v);
    faces.append(f);
  }

  const warn = el('div', 'sts-warn');
  for (const [label, key] of WARNINGS) {
    const w = el('span', 'ann', label);
    w.dataset.ann = 'warn.' + key;
    warn.append(w);
  }

  box.append(ship, gauges, bars, faces, warn, el('p', 'sts-off'));
  return box;
}

function makeQuantumReadout() {
  const r = el('div', 'qt-readout');
  const state = el('b');
  state.dataset.qt = 'state';
  const detail = el('span');
  detail.dataset.qt = 'detail';
  const dest = el('span', 'qt-dest');
  dest.dataset.v = 'quantum.destination';
  dest.dataset.empty = '';
  r.append(state, detail, dest);
  return r;
}

const fmt = (v, unit = '') => {
  if (typeof v !== 'number') return typeof v === 'string' && v ? v : '—';
  return Math.round(v).toLocaleString('en-US') + unit;
};
const oneDecimal = new Set(['flight.vertical-speed', 'flight.g']);
const clock = (sec) => (typeof sec === 'number' ? Math.floor(sec / 60) + ':' + String(Math.round(sec % 60)).padStart(2, '0') : '');

// Fills the status values and quantum readouts inside `root` (all of them by default)
function renderStatus(root = document) {
  const s = live.state;
  // Without a ship (or while the game is away) the box keeps its size and says why, so the buttons
  // under it never move under a finger
  const why = !connected() ? t(TLM_TEXT[live.status] || 'tlm.waiting') : s['ship.present'] ? '' : t('tlm.statusOff');
  root.querySelectorAll('.sts').forEach((box) => {
    box.classList.toggle('off', !!why);
    box.querySelector('.sts-off').textContent = why;
  });
  root.querySelectorAll('[data-v]').forEach((e) => {
    const k = e.dataset.v;
    // The radar altitude far from any surface (space, quantum travel) means nothing: a dash
    const v = k === 'flight.radar-altitude' && s[k] > TLM.aglMax ? null : s[k];
    if (v === null || v === undefined || v === '') e.textContent = e.dataset.empty ?? '—';
    else e.textContent = typeof v === 'number' && oneDecimal.has(k) ? v.toFixed(1) : fmt(v, typeof v === 'number' ? e.dataset.unit || '' : '');
  });
  root.querySelectorAll('[data-bar]').forEach((e) => {
    const v = s[e.dataset.bar];
    e.style.width = (typeof v === 'number' ? Math.max(0, Math.min(100, v)) : 0) + '%';
    e.classList.toggle('low', typeof v === 'number' && v <= 25);
  });
  root.querySelectorAll('[data-ann]').forEach((e) => { e.dataset.state = s[e.dataset.ann] || 'none'; });
  root.querySelectorAll('.qt-readout').forEach((r) => {
    const q = s['quantum.state'];
    r.dataset.state = (connected() && q) || 'none'; // 'none' hides it but keeps its place
    r.querySelector('[data-qt="state"]').textContent = 'QT ' + (q || '').toUpperCase();
    let detail = '';
    if (q === 'aligning' || q === 'idle') detail = 'SPOOL ' + fmt(s['quantum.spool'], '%') + ' · CAL ' + fmt(s['quantum.calibration'], '%');
    else if (q === 'traveling') detail = 'ETA ' + clock(s['quantum.eta']) + (typeof s['quantum.distance'] === 'number' ? ' · ' + fmt(s['quantum.distance'], ' km') : '');
    r.querySelector('[data-qt="detail"]').textContent = detail;
  });
}

/* ---------- Cockpit panels (panels.js) ---------- */
// Each button is one from layout.js ('SCREEN::LABEL'), so keys, hold and guard are identical
function findButton(mode, ref) {
  const [title, label] = ref.split('::');
  const screen = mode.screens.find((s) => s.title === title);
  return screen && screen.items.find((b) => b && b.l === label);
}

function makePanelButton(modeId, it) {
  const mode = MODES.find((m) => m.id === modeId);
  const base = mode && findButton(mode, it.ref);
  if (!base) { console.warn('[cockpit] not found', modeId, it.ref); return null; }
  const btn = makeButton({ ...base, ...it.over });
  btn.classList.add('cbtn', 'shape-' + it.s);
  btn.classList.toggle('wide', it.w >= it.h * 2 && it.h === 1);
  btn.classList.toggle('big', it.w >= 2 && it.h >= 2); // main actions: bigger, with a glow
  // A tile with state (telemetry.js): its name goes small on top and the state big under it
  if (TLM.state[btn.dataset.game]) btn.querySelector('.txt').after(el('span', 'st'));
  // Panels show no key, only the hold tag (if any)
  const meta = btn.querySelector('.meta');
  meta.querySelector('.kb').remove();
  if (!meta.children.length) meta.remove();
  return btn;
}

/* ---------- Pages (game modes) ---------- */
const MODES = window.MFD_LAYOUT;
let cockpit = null; // created below, once the functions it uses exist
const tabs = $('tabs');
const pages = $('pages');
const pageOf = (id) => $('page-' + id);

MODES.forEach((mode, n) => {
  const tab = el('button', 'tab-btn');
  tab.setAttribute('role', 'tab');
  tab.dataset.target = mode.id;
  tab.append(el('span', 'tab-n', String(n + 1).padStart(2, '0')), el('span', 'tab-l', mode.label));
  tab.addEventListener('click', () => {
    showPage(mode.id);
    settings.tab = mode.id;
    save();
  });
  tabs.append(tab);

  // Empty for now: start() builds the pages once the saved settings are read. The page is the tab's
  // own scroll area and .cols holds the sections in columns (style.css)
  const page = el('div', 'page');
  page.id = 'page-' + mode.id;
  page.setAttribute('role', 'tabpanel');
  page.append(el('div', 'cols'));
  pages.append(page);
});
const colsOf = (id) => pageOf(id).firstElementChild;

// Draws the mode's sections in the saved order; any not in it go last
function buildPage(mode) {
  const want = Array.isArray(settings.order[mode.id]) ? settings.order[mode.id] : [];
  const rank = (s) => { const i = want.indexOf(s.title); return i < 0 ? want.length : i; };
  const screens = mode.screens.map((s, i) => ({ s, i })).sort((a, b) => rank(a.s) - rank(b.s) || a.i - b.i);
  colsOf(mode.id).replaceChildren(...screens.map(({ s }) => makeScreen(s)));
}

// Each tab scrolls on its own; switching or changing the view starts at the top
function scrollToTop() {
  pageOf(currentTab).scrollTop = 0;
  pages.scrollTop = 0;
}

// The full view's tab; the Cockpit shows the same one
let currentTab = MODES[0].id;
function markPage(id) {
  currentTab = id;
  tabs.querySelectorAll('.tab-btn').forEach((tb) => {
    const on = tb.dataset.target === id;
    tb.classList.toggle('active', on);
    tb.setAttribute('aria-selected', String(on));
    // The bar scrolls sideways when the tabs don't fit: keep the active one in sight
    if (on) tb.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  });
  pages.querySelectorAll('.page').forEach((p) => p.classList.toggle('active', p.id === 'page-' + id));
  scrollToTop();
}
function showPage(id) {
  if (!pageOf(id)) id = MODES[0].id;
  markPage(id);
  if (cockpit) cockpit.setTab(id);
}
markPage(currentTab);

/* ---------- View: full or Cockpit ---------- */
function applyView() {
  const ck = settings.view === 'cockpit';
  document.body.classList.toggle('cockpit', ck);
  $('view-btn').setAttribute('aria-pressed', String(ck));
  $('cockpit-toggle').checked = ck;
  cockpit.show(ck, currentTab);
  if (!ck) scrollToTop();
}
function setView(view) {
  if (view === 'cockpit' && editing) setEditing(false); // moving sections only exists in the full view
  settings.view = view;
  applyView();
  save();
}
$('view-btn').addEventListener('click', () => setView(settings.view === 'cockpit' ? 'full' : 'cockpit'));
$('cockpit-toggle').addEventListener('change', (e) => setView(e.target.checked ? 'cockpit' : 'full'));

/* ---------- Moving sections (drag by the header) ---------- */
let editing = false;

function setEditing(on) {
  editing = on;
  document.body.classList.toggle('editing', on);
  $('edit-bar').hidden = !on;
  $('edit-toggle').checked = on;
}

function startDrag(e, screen) {
  if (!editing || e.button > 0) return;
  e.preventDefault();
  const head = e.currentTarget;
  const page = screen.parentElement; // the tab's .cols
  const content = page.parentElement; // the tab's scroll area (.page)
  const r = screen.getBoundingClientRect();
  const dx = e.clientX - r.left, dy = e.clientY - r.top;

  // The placeholder keeps the section's place while the section follows the finger
  const ph = el('div', 'screen-ph');
  ph.style.height = r.height + 'px';
  screen.before(ph);
  Object.assign(screen.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', margin: '0' });
  screen.classList.add('dragging');
  try { head.setPointerCapture(e.pointerId); } catch {}

  const move = (ev) => {
    screen.style.left = ev.clientX - dx + 'px';
    screen.style.top = ev.clientY - dy + 'px';
    // Scroll the page when the finger nears the top or bottom edge
    const cr = content.getBoundingClientRect();
    if (ev.clientY < cr.top + 50) content.scrollTop -= 14;
    else if (ev.clientY > cr.bottom - 50) content.scrollTop += 14;

    // What's under the finger, not counting the dragged section itself
    const target = document.elementsFromPoint(ev.clientX, ev.clientY)
      .map((n) => n.closest('.screen, .screen-ph'))
      .find((n) => n && n !== screen);
    if (!target || target === ph || target.parentElement !== page) return;
    const tr = target.getBoundingClientRect();
    if (ev.clientY < tr.top + tr.height / 2) { if (target.previousElementSibling !== ph) target.before(ph); }
    else if (target.nextElementSibling !== ph) target.after(ph);
  };
  const end = () => {
    head.removeEventListener('pointermove', move);
    head.removeEventListener('pointerup', end);
    head.removeEventListener('pointercancel', end);
    ph.replaceWith(screen);
    screen.removeAttribute('style');
    screen.classList.remove('dragging');
    settings.order[content.id.slice(5)] = [...page.children].map((c) => c.dataset.id);
    save();
  };
  head.addEventListener('pointermove', move);
  head.addEventListener('pointerup', end);
  head.addEventListener('pointercancel', end);
}

/* ---------- Text size ---------- */
// The MFD's CSS is all in rem, so changing the root font size is enough
const FONT_SCALES = [['S', 0.85], ['M', 1], ['L', 1.15], ['XL', 1.3]];

function applyFont() {
  document.documentElement.style.fontSize = 16 * settings.fontScale + 'px';
  $('font-scale').querySelectorAll('button').forEach((b) => b.setAttribute('aria-checked', String(Number(b.dataset.v) === settings.fontScale)));
}
for (const [label, v] of FONT_SCALES) {
  const b = el('button', null, label);
  b.setAttribute('role', 'radio');
  b.dataset.v = v;
  b.style.fontSize = 0.8 * v + 'rem';
  b.addEventListener('click', () => { settings.fontScale = v; applyFont(); save(); });
  $('font-scale').append(b);
}

/* ---------- Theme by ship maker ---------- */
// Theme id (style.css), name, and the three-letter code shown on its color swatch.
// Only the names refer to the game's makers: there are no logos or other game artwork.
const MAKERS = [
  ['rsi', 'RSI', 'RSI'],
  ['aegis', 'Aegis', 'AEG'],
  ['anvil', 'Anvil', 'ANV'],
  ['aopoa', 'Aopoa', 'AOP'],
  ['argo', 'ARGO', 'ARG'],
  ['banu', 'Banu', 'BNU'],
  ['consolidated', 'C. Outland', 'CO'],
  ['crusader', 'Crusader', 'CRU'],
  ['drake', 'Drake', 'DRK'],
  ['esperia', 'Esperia', 'ESP'],
  ['gatac', 'Gatac', 'GTC'],
  ['kruger', 'Kruger', 'KRG'],
  ['misc', 'MISC', 'MSC'],
  ['origin', 'Origin', 'ORI'],
  ['tumbril', 'Tumbril', 'TMB'],
];
const grid = $('theme-grid');

function applyTheme(id) {
  const maker = MAKERS.find((m) => m[0] === id);
  if (!maker) return;
  shown = id;
  document.documentElement.setAttribute('data-theme', id);
  for (const sw of ['theme-swatch', 'settings-theme-swatch']) $(sw).textContent = maker[2];
  $('theme-name').textContent = maker[1];
  $('settings-theme-name').textContent = maker[1];
  grid.querySelectorAll('.maker').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.theme === id)));
}

// The theme of the ship you're in: by the maker's name the game sends (ship.manufacturer), or by the
// class prefix when there's none. Makers without a theme here (Mirai, Greycat, Vanduul…) give null.
const MAKER_WORDS = [['roberts', 'rsi'], ['aegis', 'aegis'], ['anvil', 'anvil'], ['aopoa', 'aopoa'], ['argo', 'argo'],
  ['banu', 'banu'], ['consolidated', 'consolidated'], ['crusader', 'crusader'], ['drake', 'drake'], ['esperia', 'esperia'],
  ['gatac', 'gatac'], ['kruger', 'kruger'], ['musashi', 'misc'], ['misc', 'misc'], ['origin', 'origin'], ['tumbril', 'tumbril']];
const CLASS_PREFIX = { rsi: 'rsi', aegs: 'aegis', anvl: 'anvil', xian: 'aopoa', xnaa: 'aopoa', argo: 'argo', banu: 'banu',
  cnou: 'consolidated', crus: 'crusader', drak: 'drake', espr: 'esperia', gama: 'gatac', krig: 'kruger', misc: 'misc',
  orig: 'origin', tmbl: 'tumbril' };
function shipMaker(s) {
  if (!s || !s['ship.present']) return null;
  const name = String(s['ship.manufacturer'] || '').toLowerCase();
  if (name) { const m = MAKER_WORDS.find(([w]) => name.includes(w)); return m ? m[1] : null; }
  const cls = String(s['ship.class'] || '').toLowerCase().split('_')[0];
  return CLASS_PREFIX[cls] || null;
}
// The ship in which the user picked a theme by hand: their pick stays until they leave it
let shown = null, heldIn = null;
const shipKey = (s) => (s && s['ship.present'] && (s['ship.class'] || s['ship.name'])) || null;
function refreshTheme() {
  const s = connected() ? live.state : null;
  const key = shipKey(s);
  if (heldIn && heldIn !== key) heldIn = null;
  const maker = settings.shipTheme && !heldIn ? shipMaker(s) : null;
  const id = maker || settings.theme;
  if (id !== shown) applyTheme(id);
}

// One card per maker; each carries its data-theme to show its colors
for (const [id, name, code] of MAKERS) {
  const b = el('button', 'maker');
  b.dataset.theme = id;
  const sw = el('span', 'swatch', code);
  sw.setAttribute('aria-hidden', 'true');
  b.append(sw, el('span', null, name));
  b.addEventListener('click', () => {
    settings.theme = id;
    heldIn = settings.shipTheme && connected() && shipMaker(live.state) ? shipKey(live.state) : null;
    refreshTheme();
    save();
    closeModal($('theme-modal'));
  });
  grid.append(b);
}

/* ---------- Dialogs (settings and maker) ---------- */
function openModal(m) {
  m.hidden = false;
  const selected = m.querySelector('[aria-pressed="true"]');
  if (selected) selected.scrollIntoView({ block: 'nearest' });
}
function closeModal(m) { m.hidden = true; }

document.querySelectorAll('.modal').forEach((m) => {
  m.addEventListener('click', (e) => { if (e.target === m) closeModal(m); });
  m.querySelector('.modal-close').addEventListener('click', () => closeModal(m));
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  document.querySelectorAll('.modal:not([hidden])').forEach(closeModal);
});

$('theme-btn').addEventListener('click', () => openModal($('theme-modal')));
$('settings-btn').addEventListener('click', () => openModal($('settings-modal')));
$('settings-theme').addEventListener('click', () => {
  closeModal($('settings-modal'));
  openModal($('theme-modal'));
});

$('edit-toggle').addEventListener('change', (e) => {
  if (e.target.checked && settings.view === 'cockpit') setView('full'); // sections move in the full view
  setEditing(e.target.checked);
  if (editing) closeModal($('settings-modal')); // so the sections can be dragged
});
$('edit-done').addEventListener('click', () => setEditing(false));

$('reset-tab').addEventListener('click', () => {
  delete settings.order[currentTab];
  buildPage(MODES.find((m) => m.id === currentTab));
  save();
});
$('reset-all').addEventListener('click', () => {
  settings.order = {};
  MODES.forEach(buildPage);
  save();
});

/* ---------- Live: the connector's state on the buttons, the status and the tab ---------- */
// What the indicator and the settings say for each connector status
const TLM_TEXT = {
  connected: 'tlm.connected', disconnected: 'tlm.waiting', connecting: 'tlm.waiting', error: 'tlm.error',
  missing: 'tlm.missing', disabled: 'tlm.off', stopped: 'tlm.off', crashed: 'tlm.error', unsupported: 'tlm.unsupported',
};

function renderLive() {
  const s = live.state;
  const on = connected();
  document.body.classList.toggle('tlm-on', on);
  // The status screen and the quantum readout appear the first time the game connects and stay
  // while it comes and goes (a restart, a crash), so the layout only changes when the user turns
  // the connector off, removes it or takes this shard's permission away
  if (on) live.seen = true;
  else if (!live.status || ['missing', 'disabled', 'stopped', 'unsupported'].includes(live.status)) live.seen = false;
  document.body.classList.toggle('tlm-seen', live.seen);
  // The Cockpit switches to its telemetry panels the first time the game connects, for good
  if (on && !settings.cockpit.ever) {
    settings.cockpit.ever = true;
    save();
    cockpit.render();
  }
  // Where the player is, for the tab and the side bar (TLM.place). Seated without a vehicle, look
  // again when its grace ends, in case no new state comes before.
  if (!on) live.place = {};
  const where = on ? TLM.place(s, live.place, Date.now()) : null;
  clearTimeout(live.placeTimer);
  const ends = live.place.since != null ? live.place.since + TLM.seatGrace - Date.now() : -1;
  if (on && ends >= 0) live.placeTimer = setTimeout(renderLive, ends + 50);
  cockpit.live(on ? s : null, where);
  decorateButtons(document);
  renderStatus();
  const text = t(TLM_TEXT[live.status] || (live.status ? 'tlm.starting' : 'tlm.none'));
  $('tlm-btn').dataset.state = on ? 'on' : live.status === 'error' || live.status === 'crashed' ? 'error' : 'off';
  $('tlm-btn').title = text;
  $('tlm-status').textContent = text;
  refreshTheme();
  followGame(where);
}

// A tile's tones (telemetry.js state), as classes t-on, t-off…
const TONES = ['on', 'off', 'warn', 'danger', 'busy'];

// Lights, dims, counts, tile states and connector actions of the buttons inside `root`
function decorateButtons(root) {
  const s = live.state;
  const on = connected();
  root.querySelectorAll('.mfd-btn[data-game]').forEach((btn) => {
    const g = btn.dataset.game;
    const lit = TLM.lit[g];
    btn.classList.toggle('lit', on && !!lit && lit(s) === true);
    const dim = TLM.dim[g];
    btn.classList.toggle('dim', on && !!dim && dim(s) === true);
    // A button for one operator mode (telemetry.js modeOnly) is off in the others
    const need = TLM.modeOnly[g];
    btn.classList.toggle('mode-off', on && !!need && s['player.mode'] != null && !need.includes(s['player.mode']));
    const count = TLM.count[g];
    const val = btn.querySelector('.val');
    if (count && val) val.textContent = on && typeof count(s) === 'number' ? String(count(s)) : '';
    const st = btn.querySelector('.st');
    if (st) {
      const r = on ? TLM.state[g](s) : undefined;
      btn.classList.toggle('has-st', !!r);
      for (const tone of TONES) btn.classList.toggle('t-' + tone, !!r && r[1] === tone);
      st.textContent = r ? r[0] : '';
    }
    applyApi(btn);
  });
}

// Switches to the tab for what the player is doing when that changes, so a tab picked by hand stays
// until the player sits down, stands up or changes operator mode. It only changes the screen.
// `where` is TLM.place's state, or null without the game.
function followGame(where) {
  const tab = where ? TLM.tabFor(where) : null;
  if (tab === live.autoFrom) return;
  live.autoFrom = tab;
  if (tab && settings.autoTab && !editing && !cockpit.editing && tab !== currentTab) showPage(tab);
}

function onLive(v) {
  if (!v || typeof v !== 'object') return;
  live.status = (v.connectorStatus || {})[TLM.connector] || null;
  live.state = live.status === 'connected' ? (v.connectors || {})[TLM.connector] || {} : {};
  renderLive();
}

// LibreShard 0.8 and newer: the connector's state (if the user approved it) and the actions' targets
async function startTelemetry() {
  if (!window.Shard || typeof Shard.state !== 'function' || typeof Shard.onState !== 'function') {
    live.status = 'unsupported';
    renderLive();
    return;
  }
  if (typeof Shard.onActions === 'function') Shard.onActions((a) => { live.actions = a; renderLive(); });
  Shard.onState(onLive);
  try { live.actions = await Shard.actions(); } catch {}
  onLive(await Shard.state().catch(() => ({})));
}

$('tlm-btn').addEventListener('click', () => openModal($('settings-modal')));
$('api-toggle').addEventListener('change', (e) => { settings.useApi = e.target.checked; renderLive(); save(); });
$('ship-theme-toggle').addEventListener('change', (e) => { settings.shipTheme = e.target.checked; heldIn = null; refreshTheme(); save(); });
function setFollow(value) {
  settings.autoTab = value;
  $('auto-toggle').checked = value;
  live.autoFrom = null; // turning it on follows the game at once
  renderLive();
  save();
}
$('auto-toggle').addEventListener('change', (e) => setFollow(e.target.checked));

/* ---------- Cockpit mode (cockpit.js) ---------- */
cockpit = window.createCockpit({
  t, el, MODES,
  data: () => settings.cockpit,
  save,
  button: makePanelButton,
  decorate: decorateButtons,
  onTab(id) { markPage(id); settings.tab = id; save(); },
  follow: () => settings.autoTab,
  setFollow,
  fullView: () => setView('full'),
  openTheme: () => openModal($('theme-modal')),
  openSettings: () => openModal($('settings-modal')),
});

/* ---------- Startup (behind the loading screen, boot.js) ---------- */
const Boot = window.Boot || { part() {}, done() {}, finish() {}, styles: Promise.resolve() };
// A frame, or 100 ms if frames are paused (a hidden iframe gets no requestAnimationFrame)
const nextFrame = () => new Promise((resolve) => { requestAnimationFrame(() => resolve()); setTimeout(resolve, 100); });
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Images to have decoded before the MFD shows (none here: this shard draws everything with CSS)
const PRELOAD = [];

// shard-api.js is injected after this script: Shard exists from DOMContentLoaded on
async function loadSaved() {
  if (document.readyState === 'loading') await new Promise((resolve) => document.addEventListener('DOMContentLoaded', resolve, { once: true }));
  if (!window.Shard || !Shard.load) return;
  const data = await Promise.race([Shard.load().catch(() => null), wait(2500).then(() => null)]);
  if (!data || typeof data !== 'object') return;
  if (typeof data.theme === 'string') settings.theme = data.theme;
  if (FONT_SCALES.some(([, v]) => v === data.fontScale)) settings.fontScale = data.fontScale;
  if (typeof data.tab === 'string') settings.tab = data.tab;
  if (data.view === 'full' || data.view === 'cockpit') settings.view = data.view;
  else if (data.view === 'compact') settings.view = 'cockpit'; // SC MFD 3.x and 4.x's minimal mode
  const ck = data.cockpit;
  if (ck && typeof ck === 'object') {
    for (const k of ['slots', 'pins', 'count', 'learned']) if (ck[k] && typeof ck[k] === 'object' && !Array.isArray(ck[k])) settings.cockpit[k] = ck[k];
    settings.cockpit.ever = ck.ever === true;
  }
  if (data.order && typeof data.order === 'object') settings.order = data.order;
  if (typeof data.useApi === 'boolean') settings.useApi = data.useApi;
  if (typeof data.autoTab === 'boolean') settings.autoTab = data.autoTab;
  if (typeof data.shipTheme === 'boolean') settings.shipTheme = data.shipTheme;
}

async function preload(srcs) {
  let n = 0;
  await Promise.all(srcs.map(async (src) => {
    const img = new Image();
    img.src = src;
    try { await img.decode(); } catch {}
    n++;
    Boot.part('assets', n / srcs.length, t('boot.assets', { n, total: srcs.length }));
  }));
}

// Draws one icon of each kind behind the loading screen so their masks are decoded before the first
// tab switch, instead of popping in then
async function warmIcons() {
  const names = new Set();
  for (const mode of MODES) for (const s of mode.screens) for (const b of s.items) if (b && b.i) names.add(b.i);
  for (const p of Object.values(window.MFD_PANELS.panels)) for (const it of p.items) if (it && it.over && it.over.i) names.add(it.over.i);
  for (const tab of Object.values(window.MFD_PANELS.tabs)) names.add(tab.icon);
  const box = el('div');
  box.setAttribute('aria-hidden', 'true');
  box.style.cssText = 'position:fixed;left:0;top:0;display:flex;flex-wrap:wrap;width:100vw;opacity:0.01;pointer-events:none;';
  for (const name of names) {
    const i = el('i', 'i i-' + name);
    i.style.cssText = 'width:48px;height:48px;';
    box.append(i);
  }
  document.body.append(box);
  await nextFrame();
  await nextFrame();
  box.remove();
}

async function start() {
  Boot.part('sync', 0, t('boot.sync'));
  await loadSaved();
  refreshTheme();
  applyFont();
  applyView();
  $('api-toggle').checked = settings.useApi;
  $('auto-toggle').checked = settings.autoTab;
  $('ship-theme-toggle').checked = settings.shipTheme;
  Boot.done('sync');

  // One page per frame, so the bar moves while they're built
  for (const [n, mode] of MODES.entries()) {
    Boot.part('pages', n / MODES.length, t('boot.pages', { n: n + 1, total: MODES.length, name: mode.label }));
    await nextFrame();
    buildPage(mode);
  }
  Boot.done('pages');

  if (PRELOAD.length) await preload(PRELOAD);
  Boot.done('assets');

  // Shows every tab and both dialogs for a frame behind the loading screen, so the browser lays them
  // out and draws them now: the hidden tabs keep that layout (style.css) and the first switch is quick
  await Boot.styles;
  const dialogs = [$('theme-modal'), $('settings-modal')];
  const total = MODES.length + dialogs.length + 1;
  let step = 0;
  for (const mode of MODES) {
    Boot.part('warm', step++ / total, t('boot.warm'));
    showPage(mode.id);
    await nextFrame();
  }
  for (const m of dialogs) {
    Boot.part('warm', step++ / total);
    m.hidden = false;
    await nextFrame();
    m.hidden = true;
  }
  await warmIcons();
  showPage(settings.tab || MODES[0].id);
  Boot.done('warm');
  startTelemetry().catch((e) => console.error(e));
}

start().catch((e) => console.error(e)).finally(() => Boot.finish());
