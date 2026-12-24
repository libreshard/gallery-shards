// SPDX-License-Identifier: Apache-2.0
// Cockpit mode: the tab's panels (panels.js) side by side, as many as the window's shape fits.
//  - Layout by the window's aspect ratio, not by the device: a phone 1 panel (one-finger swipe between
//    them), a tablet 2, 16:9 3, a 32:9 strip 4, 4:1 or wider 5. What the user put in each slot is kept
//    per layout, so a tablet and a strip each keep their own and nothing moves under a finger by itself.
//  - A rail on the side (a slim bar on top on a phone) starts at LibreShard's floating button. With
//    telemetry it only holds the tabs that make sense now (on foot: ON FOOT and SOCIAL; piloting:
//    FLIGHT, COMBAT, SOCIAL, plus MINING or SALVAGE once this ship has used that mode). Every tab
//    stays one tap away in the menu.
//  - A two-finger sideways swipe goes to the next or previous tab of the rail; the mouse wheel over
//    the rail does the same.
//  - Arranging (from the menu): drag panels between slots, to and from a reserve, pin a panel to its
//    slot in every tab, and choose how many panels at once for each tab.
// script.js creates it with createCockpit(deps) and owns the settings, the live state and the tab.
'use strict';

window.createCockpit = function createCockpit(deps) {
  const { t, el, MODES } = deps;
  const { panels: PANELS, tabs: TABS } = window.MFD_PANELS;
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  const box = $('cockpit');
  const deck = $('ck-deck');
  const track = $('ck-track');
  const tabsEl = $('ck-tabs');
  const tabCur = $('ck-cur');
  const dots = $('ck-dots');
  const drawer = $('ck-drawer');
  const toast = $('ck-toast');
  const picker = $('ck-picker');
  const tray = $('ck-tray');

  const ALL = MODES.map((m) => m.id);
  const label = (id) => (MODES.find((m) => m.id === id) || MODES[0]).label;
  // settings.cockpit: { slots, pins, count, ever, learned }, saved with the rest of the settings
  const data = () => deps.data();

  let on = false;
  let tab = ALL[0];
  let layout = null;
  let current = null; // the last compute()
  let editing = false;
  let phoneIdx = 0;
  let mounted = 0; // panels on the track
  let updates = []; // the instruments on the track (instruments.js): update(state)
  let lastState = null; // the connector's state while connected, else null
  let avail = ALL;

  // ------------------------------------------------------------- situation
  const LEARNED = ['mining', 'salvage', 'refuel']; // operator modes only some ships have
  // The tabs that make sense now. A ship's mining, salvage or refuel tab appears once that ship has
  // used that operator mode, and is remembered by the ship's name.
  function available(st) {
    if (!st || st['game.state'] !== 'in-game') return ALL;
    const loco = st['player.locomotion'];
    if (loco === 'on-foot' || loco === 'eva') return ['fps', 'social'];
    if (loco !== 'seated' || !st['ship.present']) return ALL;
    if (['ground', 'gravlev', 'boat'].includes(st['ship.type'])) return ['vehicle', 'social'];
    if (st['player.role'] && st['player.role'] !== 'pilot') return ['combat', 'social'];
    const learned = data().learned;
    const ship = st['ship.name'] || '?';
    const seen = learned[ship] || [];
    const mode = st['player.mode'];
    if (LEARNED.includes(mode) && !seen.includes(mode)) {
      learned[ship] = [...seen, mode];
      deps.save();
    }
    const ids = ['flight', 'quantum', 'scanning', 'combat', ...(learned[ship] || []), 'social'];
    return ALL.filter((id) => ids.includes(id)); // in the usual order
  }

  // ---------------------------------------------------------------- layout
  function pickLayout() {
    const a = innerWidth / innerHeight;
    if (a < 0.8) return { id: 'phone', n: 1 };
    if (a < 1.7) return { id: 'tablet', n: 2 };
    if (a < 2.6) return { id: 'wide', n: 3 };
    if (a < 3.9) return { id: 'strip', n: 4 };
    return { id: 'bar', n: 5 };
  }

  const variant = () => (data().ever && TABS[tab].tlm ? 'tlm' : 'keys');
  const panelList = () => TABS[tab][variant()];
  // per layout, tab and variant: what the user put in each slot, and how many panels at once (0 = auto)
  const slotsKey = () => `${layout.id}.${tab}.${variant()}`;

  // The best columns × rows for n panels in the deck: panels as close to square as possible, few
  // empty cells. Only for a count the user chose; the automatic one is always a single row.
  function bestGrid(n) {
    const W = deck.clientWidth || innerWidth, H = deck.clientHeight || innerHeight;
    let best = null;
    for (let cols = 1; cols <= n; cols++) {
      const rows = Math.ceil(n / cols);
      const score = Math.abs(Math.log((W / cols) / (H / rows) / 0.95)) + (rows * cols - n) * 0.35;
      if (!best || score < best.score) best = { cols, rows, score };
    }
    return best;
  }

  // What each slot shows: a pinned panel (per layout, any tab), what the user put there ('-' for a
  // slot the user emptied), or the next free panel of the tab. Whatever isn't on screen is the reserve.
  function compute() {
    const d = data();
    const set = d.count[slotsKey()] || 0;
    const pins = d.pins[layout.id] || {};
    const pinAt = (i) => (pins[i] && PANELS[pins[i]] ? pins[i] : null);
    const list = panelList();
    const pinnedIds = Object.keys(pins).map(pinAt).filter(Boolean);
    const carousel = layout.id === 'phone' && !set && !editing;
    const phoneGrid = layout.id === 'phone' && editing && !set;
    const total = new Set([...list, ...pinnedIds]).size;
    // never more slots than the tab has panels, chosen or not: the only empty slots are the ones the
    // user emptied
    const auto = carousel || phoneGrid ? total : Math.min(layout.n, total);
    const n = set ? Math.min(set, total) : auto;
    const saved = d.slots[slotsKey()] || [];
    const ids = [];
    for (let i = 0; i < n; i++) {
      if (pinAt(i)) { ids.push(undefined); continue; }
      let id = saved[i];
      if (id !== '-' && id != null && (!list.includes(id) || pinnedIds.includes(id) || ids.includes(id))) id = null;
      ids.push(id);
    }
    const used = new Set([...ids.filter((id) => id && id !== '-'), ...pinnedIds]);
    const free = list.filter((id) => !used.has(id));
    const slots = ids.map((id, i) => {
      if (pinAt(i)) return { id: pinAt(i), pinned: true };
      if (id === '-') return null;
      if (id == null) { const next = free.shift(); return next ? { id: next, pinned: false } : null; }
      return { id, pinned: false };
    });
    const shown = new Set(slots.filter(Boolean).map((v) => v.id));
    let grid = { cols: n, rows: 1 };
    if (carousel) grid = { cols: 1, rows: 1 };
    else if (phoneGrid) grid = { cols: 2, rows: Math.ceil(n / 2) };
    else if (set) grid = bestGrid(n);
    return { slots, reserve: list.filter((id) => !shown.has(id)), grid, carousel, set, total, auto: Math.min(layout.n, total) };
  }

  // Saves what each slot holds: view = [{ id, pinned } | null]
  function saveArrangement(view) {
    const d = data();
    const pins = {};
    view.forEach((v, i) => { if (v && v.pinned) pins[i] = v.id; });
    // pins of slots this layout doesn't show now stay as they were
    const old = d.pins[layout.id] || {};
    for (const [i, id] of Object.entries(old)) if (Number(i) >= view.length && !Object.values(pins).includes(id)) pins[i] = id;
    d.pins[layout.id] = pins;
    d.slots[slotsKey()] = view.map((v) => (v ? (v.pinned ? null : v.id) : '-'));
    deps.save();
  }

  function makePanel(v, slot) {
    const def = PANELS[v.id];
    const sec = el('section', 'ck-panel' + (v.pinned ? ' pinned' : ''));
    sec.dataset.slot = slot;
    sec.dataset.panel = v.id;
    const head = el('button', 'ck-ph');
    const pin = el('span', 'ck-pin', v.pinned ? t('ck.pinnedTag') : t('ck.pinTag'));
    head.append(el('span', 'code', def.code), el('span', 'ck-pt', def.title), el('span', 'ck-pline'), pin, el('span', 'ck-swap', '⇄'));
    head.addEventListener('click', (e) => {
      if (editing) { if (e.target === pin) togglePin(slot); return; }
      openPicker(slot);
    });
    // A telemetry panel draws its instrument above its buttons
    let box = null;
    if (def.inst) {
      box = el('div', 'ck-inst in-' + def.inst);
      try {
        const update = window.MFD_INSTRUMENTS[def.inst](box);
        updates.push(update);
        update(lastState);
      } catch (e) { console.error('[cockpit]', def.inst, e); }
    }
    const body = el('div', 'ck-pb');
    body.style.setProperty('--pcols', def.cols || 1);
    if (box) body.style.flex = def.items.length ? `0 0 ${def.split * 100}%` : '0 0 0';
    for (const it of def.items) {
      const btn = it && deps.button(def.mode, it);
      const cell = btn || el('span', 'ck-gap');
      if (it) {
        cell.style.gridColumn = 'span ' + it.w;
        cell.style.gridRow = 'span ' + it.h;
      }
      body.append(cell);
    }
    sec.append(head, ...(box ? [box] : []), ...(def.items.length ? [body] : []), el('span', 'ck-corner c1'), el('span', 'ck-corner c2'));
    return sec;
  }

  function render() {
    if (!on) return;
    // a frame can run before it has a size (a hidden iframe): wait for the resize instead of guessing
    if (!innerWidth || !innerHeight) return;
    layout = pickLayout();
    root.dataset.layout = layout.id;
    current = compute();
    const { slots, grid, carousel } = current;
    box.classList.toggle('carousel', carousel);
    box.style.setProperty('--cols', grid.cols);
    box.style.setProperty('--rows', grid.rows);
    track.replaceChildren();
    mounted = 0;
    updates = [];
    slots.forEach((v, slot) => {
      if (v) { track.append(makePanel(v, slot)); mounted++; return; }
      if (carousel) return; // the phone just skips it
      const empty = el('section', 'ck-panel empty');
      empty.dataset.slot = slot;
      const add = el('button', 'ck-empty-l', editing ? t('ck.drop') : t('ck.add'));
      add.addEventListener('click', () => { if (!editing) openPicker(slot); });
      empty.append(add);
      track.append(empty);
    });
    phoneIdx = Math.min(phoneIdx, Math.max(0, mounted - 1));
    dots.replaceChildren(...(carousel ? Array.from({ length: mounted }, () => el('span', 'ck-dot')) : []));
    movePhone(0, false);
    renderChrome();
    renderTray();
    deps.decorate(track);
  }

  // Shows a tab. `how` ('next' or 'prev') says it came from a swipe and shows its name big.
  function setTab(id, how) {
    if (!TABS[id]) return;
    if (id === tab) { if (on && !track.childElementCount) render(); return; }
    tab = id;
    phoneIdx = 0;
    render();
    if (how) say(label(id), how);
  }
  // The user changed the tab here: script.js keeps it in the settings and the full view
  const goTab = (id, how) => { setTab(id, how); deps.onTab(id); };

  // ----------------------------------------------------------------- chrome
  function tabButton(id, cls) {
    const b = el('button', 'ck-tab' + (cls ? ' ' + cls : ''));
    b.append(el('i', 'i i-' + TABS[id].icon), el('span', 'tl', label(id)), el('span', 'ts', TABS[id].short));
    return b;
  }
  function renderChrome() {
    tabCur.replaceChildren(el('i', 'i i-' + TABS[tab].icon), el('span', 'tl', label(tab)), el('span', 'ts', TABS[tab].short), el('span', 'ck-caret', '▾'));
    tabsEl.replaceChildren(...avail.filter((id) => id !== tab).map((id) => {
      const b = tabButton(id);
      b.addEventListener('click', () => goTab(id));
      return b;
    }));
    fitRail();
    renderDrawer();
  }
  // A tab that doesn't fit whole in the rail (a low strip without telemetry shows all seven) is left
  // out: it is still in the menu
  function fitRail() {
    if (!layout || layout.id === 'phone') return;
    const bottom = tabsEl.getBoundingClientRect().bottom;
    for (const b of tabsEl.children) { b.hidden = false; b.hidden = b.getBoundingClientRect().bottom > bottom + 0.5; }
  }
  function renderDrawer() {
    const mk = (id) => {
      const b = tabButton(id, id === tab ? 'on' : '');
      b.addEventListener('click', () => { drawer.hidden = true; goTab(id); });
      return b;
    };
    $('ck-now').replaceChildren(...avail.map(mk));
    const other = ALL.filter((id) => !avail.includes(id));
    $('ck-other').replaceChildren(...other.map(mk));
    $('ck-other-h').hidden = !other.length;
    $('ck-follow').classList.toggle('on', deps.follow());
  }
  const toggleDrawer = () => { drawer.hidden = !drawer.hidden; };
  tabCur.addEventListener('click', toggleDrawer);
  $('ck-menu').addEventListener('click', toggleDrawer);
  drawer.addEventListener('click', (e) => { if (e.target === drawer) drawer.hidden = true; });
  $('ck-follow').addEventListener('click', () => { deps.setFollow(!deps.follow()); renderDrawer(); });
  $('ck-arrange').addEventListener('click', () => { drawer.hidden = true; setEditing(true); });
  $('ck-full').addEventListener('click', () => { drawer.hidden = true; deps.fullView(); });
  $('ck-theme').addEventListener('click', () => { drawer.hidden = true; deps.openTheme(); });
  $('ck-settings').addEventListener('click', () => { drawer.hidden = true; deps.openSettings(); });
  $('ck-tlm').addEventListener('click', () => deps.openSettings());

  let toastTimer = 0;
  function say(text, dir) {
    toast.textContent = dir === 'next' ? text + '  ›' : dir === 'prev' ? '‹  ' + text : text;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 900);
  }

  // ---------------------------------------------------------------- picker
  // Tapping a panel's title (or an empty slot): put one of the tab's panels there, pin it, or empty it.
  const view = () => current.slots.map((v) => v && { ...v });
  function openPicker(slot) {
    const v = view();
    const here = v[slot];
    const items = panelList().map((id) => {
      const where = v.findIndex((x) => x && x.id === id);
      const b = el('button', 'ck-pk' + (where === slot ? ' cur' : where >= 0 ? ' shown' : ''));
      b.append(el('span', 'code', PANELS[id].code), el('span', null, PANELS[id].title));
      b.addEventListener('click', () => {
        picker.hidden = true;
        place(v, where >= 0 ? { type: 'slot', i: where } : { type: 'reserve', id }, slot);
      });
      return b;
    });
    const extra = [];
    if (here) {
      const pinBtn = el('button', 'ck-pk wide' + (here.pinned ? ' cur' : ''), here.pinned ? t('ck.unpin') : t('ck.pin'));
      pinBtn.addEventListener('click', () => { picker.hidden = true; togglePin(slot); });
      const emptyBtn = el('button', 'ck-pk wide', t('ck.empty'));
      emptyBtn.addEventListener('click', () => { picker.hidden = true; place(v, { type: 'slot', i: slot }, 'reserve'); });
      extra.push(pinBtn, emptyBtn);
    }
    picker.querySelector('.ck-pk-list').replaceChildren(...items, ...extra);
    picker.hidden = false;
  }
  picker.addEventListener('click', (e) => { if (e.target === picker) picker.hidden = true; });

  function togglePin(slot) {
    const v = view();
    if (!v[slot]) return;
    v[slot].pinned = !v[slot].pinned;
    // unpinned and from another tab: it leaves this tab
    if (!v[slot].pinned && !panelList().includes(v[slot].id)) v[slot] = null;
    saveArrangement(v);
    render();
    say(v[slot] && v[slot].pinned ? t('ck.pinned') : t('ck.unpinned'));
  }

  // Moves a panel from a slot or the reserve to a slot, or a slot's panel to the reserve
  // (to = 'reserve'), which leaves that slot empty. A panel replaced on a slot goes to the reserve.
  function place(v, from, to) {
    if (to === 'reserve') {
      if (from.type !== 'slot' || !v[from.i]) return;
      v[from.i] = null;
    } else if (from.type === 'slot') {
      if (from.i === to) return;
      [v[from.i], v[to]] = [v[to], v[from.i]];
    } else {
      v[to] = { id: from.id, pinned: false };
    }
    saveArrangement(v);
    render();
  }

  // ------------------------------------------------------------ arranging
  // Like the full view's edit mode: drag a panel by its title onto another slot to swap them, drag
  // one from the reserve onto a slot, or drag a panel to the reserve. The pin on each title keeps it
  // in every tab. Below: how many panels at once in this tab, on this screen.
  function setEditing(value) {
    editing = value;
    box.classList.toggle('editing', value);
    tray.hidden = !value;
    render();
  }
  function renderTray() {
    if (!editing || !current) return;
    const chips = current.reserve.map((id) => {
      const c = el('span', 'ck-chip');
      c.dataset.id = id;
      c.append(el('span', 'code', PANELS[id].code), el('span', null, PANELS[id].title));
      return c;
    });
    $('ck-res').replaceChildren(...(chips.length ? chips : [el('span', 'ck-tray-note', t('ck.reserveEmpty'))]));
    const { set, total, auto } = current;
    $('ck-count-h').textContent = t('ck.count', { tab: label(tab) });
    // a count above what the tab has would only add empty slots
    const max = Math.min(6, total);
    const counts = [0, ...Array.from({ length: max }, (_, i) => i + 1)];
    $('ck-count').replaceChildren(...counts.map((n) => {
      const sel = n === 0 ? !set : n === Math.min(set, total);
      const b = el('button', 'ck-cnt' + (sel ? ' on' : ''), n === 0 ? t('ck.auto', { n: auto }) : String(n));
      b.addEventListener('click', () => {
        if (n) data().count[slotsKey()] = n;
        else delete data().count[slotsKey()];
        deps.save();
        render();
      });
      return b;
    }));
  }
  $('ck-done').addEventListener('click', () => setEditing(false));

  // A chip in the reserve waits to see where the finger goes: sideways scrolls the reserve (it can be
  // wider than the screen), up or down lifts the panel out of it. The browser can't scroll the reserve
  // itself: a touch it takes for a scroll is cancelled, and the drag with it (found on a tablet).
  let drag = null; // { from, ghost, pointer }
  let chipDown = null; // { from, pointer, x0, y0, left }
  function startDrag(from, pointer, x, y) {
    const id = from.type === 'slot' ? current.slots[from.i].id : from.id;
    const ghost = el('div', 'ck-ghost');
    ghost.append(el('span', 'code', PANELS[id].code), el('span', null, PANELS[id].title));
    ghost.style.left = x + 'px';
    ghost.style.top = y + 'px';
    document.body.append(ghost);
    drag = { from, ghost, pointer };
  }
  addEventListener('pointerdown', (e) => {
    if (!on || !editing || e.button > 0) return;
    const head = e.target.closest('.ck-panel .ck-ph');
    const chip = e.target.closest('.ck-chip');
    if (!head && !chip) return;
    if (head && e.target.closest('.ck-pin')) return;
    if (head) startDrag({ type: 'slot', i: Number(head.parentElement.dataset.slot) }, e.pointerId, e.clientX, e.clientY);
    else chipDown = { from: { type: 'reserve', id: chip.dataset.id }, pointer: e.pointerId, x0: e.clientX, y0: e.clientY, left: $('ck-res').scrollLeft };
    e.preventDefault();
  }, true);
  addEventListener('pointermove', (e) => {
    if (chipDown && e.pointerId === chipDown.pointer) {
      const dx = e.clientX - chipDown.x0, dy = e.clientY - chipDown.y0;
      // decided on the first 10 px: clearly sideways scrolls; anything else, even a diagonal toward a
      // panel, lifts it. A scroll that leaves the tray lifts it too.
      if (!chipDown.scroll && Math.hypot(dx, dy) <= 10) return;
      if (chipDown.scroll === undefined) chipDown.scroll = Math.abs(dx) > 2 * Math.abs(dy);
      if (chipDown.scroll && e.clientY >= tray.getBoundingClientRect().top) {
        $('ck-res').scrollLeft = chipDown.left - dx;
        return;
      }
      const c = chipDown;
      chipDown = null;
      startDrag(c.from, c.pointer, e.clientX, e.clientY);
    }
    if (!drag || e.pointerId !== drag.pointer) return;
    drag.ghost.style.left = e.clientX + 'px';
    drag.ghost.style.top = e.clientY + 'px';
    const over = document.elementFromPoint(e.clientX, e.clientY);
    for (const p of track.children) p.classList.toggle('drop', !!over && p.contains(over));
    tray.classList.toggle('drop', !!over && tray.contains(over) && drag.from.type === 'slot');
  }, true);
  const endDrag = (e) => {
    if (chipDown && e.pointerId === chipDown.pointer) chipDown = null;
    if (!drag || e.pointerId !== drag.pointer) return;
    const d = drag;
    drag = null;
    d.ghost.remove();
    tray.classList.remove('drop');
    const over = e.type === 'pointerup' && document.elementFromPoint(e.clientX, e.clientY);
    if (!over) return render();
    const slotEl = over.closest('.ck-panel[data-slot]');
    if (slotEl) place(view(), d.from, Number(slotEl.dataset.slot));
    else if (tray.contains(over)) place(view(), d.from, 'reserve');
    else render();
  };
  addEventListener('pointerup', endDrag, true);
  addEventListener('pointercancel', endDrag, true);

  // ------------------------------------------------------------- gestures
  // One finger on a phone: next or previous panel. Two fingers anywhere: next or previous tab of the
  // rail. The click and both fingers' release are swallowed on window in the capture phase, before
  // shard-api.js could press a button.
  // A finger on a hold button has already pressed its key when it lands. The one-finger swipe doesn't
  // start there, but the two-finger one does (on SOCIAL, push to talk fills half the screen): once
  // both fingers have moved far enough to be a gesture, the held key is released right away. A finger
  // that stays still on a hold while the other taps is never a gesture.
  // The tab changes when the fingers lift, not while they move: changing it removes the elements under
  // the fingers, and Chrome on Android then sends their pointerup to the removed element, where window
  // never sees it (found on a tablet: the shard thought two fingers stayed down).
  const pts = new Map(); // pointerId → { x0, y0, x, y, t0, hold: the [data-hold] button under it }
  let two = null; // { ids, dir, armed }
  let one = null; // phone swipe: { id }
  let swallowUntil = 0;

  function movePhone(dx, animate = true) {
    if (!current || !current.carousel) { track.style.transform = ''; return; }
    track.style.transition = animate ? '' : 'none';
    track.style.transform = `translateX(calc(${-phoneIdx * 100}% + ${dx}px))`;
    [...dots.children].forEach((d, j) => d.classList.toggle('on', j === phoneIdx));
  }
  function targetTab(dir) {
    const i = avail.indexOf(tab);
    const j = i < 0 ? 0 : i + dir;
    return j >= 0 && j < avail.length ? avail[j] : null;
  }
  function stepTab(dir) {
    const to = targetTab(dir);
    if (!to) { say(dir > 0 ? t('ck.last') : t('ck.first')); return; }
    goTab(to, dir > 0 ? 'next' : 'prev');
  }
  // Releases what a hold button pressed, as shard-api.js does on the pointerup the gesture swallows
  function unhold(b) {
    if (b.hasAttribute('data-action-hold')) Shard.actionUp(b.dataset.actionHold);
    else if (b.dataset.hold) Shard.release(b.dataset.hold);
    b.classList.remove('is-active');
  }
  // Only while the Cockpit shows and nothing covers it
  const free = () => on && !editing && drawer.hidden && picker.hidden && !document.querySelector('.modal:not([hidden])');

  addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' || !free()) return;
    // a new first finger: whatever was left of an earlier touch is stale
    if (e.isPrimary) { pts.clear(); two = null; one = null; if (swallowUntil > e.timeStamp + 400) swallowUntil = 0; }
    pts.set(e.pointerId, { x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, t0: e.timeStamp, hold: e.target.closest('[data-hold],[data-action-hold]') });
    if (pts.size === 1 && current && current.carousel && deck.contains(e.target) && !pts.get(e.pointerId).hold) one = { id: e.pointerId };
    if (pts.size === 2) {
      const [a, b] = [...pts.values()];
      two = { ids: [...pts.keys()], dir: 0, armed: false };
      if (one) { one = null; movePhone(0); }
    }
    if (pts.size > 2) two = null;
  }, true);

  addEventListener('pointermove', (e) => {
    const p = pts.get(e.pointerId);
    if (!p) return;
    p.x = e.clientX;
    p.y = e.clientY;
    if (two) {
      const ps = two.ids.map((id) => pts.get(id));
      if (!ps.every(Boolean)) return;
      const dx = ps.map((q) => q.x - q.x0), dy = ps.map((q) => q.y - q.y0);
      const need = Math.max(50, innerWidth * 0.06);
      const far = Math.sign(dx[0]) === Math.sign(dx[1]) && Math.min(Math.abs(dx[0]), Math.abs(dx[1])) > need
        && Math.abs(dx[0] + dx[1]) > 1.5 * Math.abs(dy[0] + dy[1]);
      const dir = far ? (dx[0] < 0 ? 1 : -1) : 0;
      if (dir && !two.armed) { // from here on, these fingers press nothing, even if they come back
        two.armed = true;
        for (const q of ps) if (q.hold) unhold(q.hold);
      }
      if (dir !== two.dir) {
        two.dir = dir;
        const to = dir && targetTab(dir);
        if (dir) say(to ? label(to) : dir > 0 ? t('ck.last') : t('ck.first'), to ? (dir > 0 ? 'next' : 'prev') : null);
        else { clearTimeout(toastTimer); toast.hidden = true; } // back: no change
      }
      if (two.armed) swallowUntil = e.timeStamp + 3000;
    } else if (one && one.id === e.pointerId) {
      movePhone(p.x - p.x0, false);
    }
  }, true);

  function lift(e) {
    const p = pts.get(e.pointerId);
    if (!p) return;
    if (one && one.id === e.pointerId) {
      const dx = p.x - p.x0, dy = p.y - p.y0, ms = e.timeStamp - p.t0;
      const far = Math.abs(dx) > Math.max(60, deck.clientWidth * 0.15) || (Math.abs(dx) > 40 && ms < 300);
      if (far && Math.abs(dx) > 1.5 * Math.abs(dy)) {
        const j = phoneIdx + (dx < 0 ? 1 : -1);
        if (j >= 0 && j < mounted) phoneIdx = j;
        swallowUntil = e.timeStamp + 400;
        e.stopImmediatePropagation();
      }
      one = null;
      movePhone(0);
    }
    const g = two && two.ids.includes(e.pointerId) ? two : null;
    if (g && g.armed) e.stopImmediatePropagation(); // neither finger's release reaches the buttons
    pts.delete(e.pointerId);
    if (g && g.ids.every((id) => !pts.has(id))) {
      two = null;
      if (g.armed) {
        swallowUntil = e.timeStamp + 400;
        if (g.dir && targetTab(g.dir)) goTab(targetTab(g.dir), g.dir > 0 ? 'next' : 'prev');
      }
    }
  }
  addEventListener('pointerup', lift, true);
  addEventListener('pointercancel', lift, true);
  addEventListener('click', (e) => {
    if (on && e.timeStamp <= swallowUntil) { e.stopImmediatePropagation(); e.preventDefault(); }
  }, true);
  // With a mouse (the local panel on a PC without touch): the wheel over the rail changes tab
  $('ck-chrome').addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaY) < 20) return;
    e.preventDefault();
    stepTab(e.deltaY > 0 ? 1 : -1);
  }, { passive: false });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !on) return;
    if (!picker.hidden) picker.hidden = true;
    else if (!drawer.hidden) drawer.hidden = true;
    else if (editing) setEditing(false);
  });

  let rt = 0;
  addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      if (!on) return;
      fitRail();
      // a chosen count lays its panels out by the deck's shape, so any resize can change it
      if (!layout || pickLayout().id !== layout.id || (current && current.set) || !track.childElementCount) render();
    }, 120);
  });

  // ------------------------------------------------------------------- api
  return {
    get active() { return on; },
    get editing() { return editing; },
    // Shows or hides the Cockpit (the full view is the other one)
    show(value, id) {
      on = value;
      if (id && TABS[id]) tab = id;
      if (!on) {
        if (editing) { editing = false; box.classList.remove('editing'); tray.hidden = true; }
        drawer.hidden = true;
        picker.hidden = true;
        track.replaceChildren();
        updates = [];
        return;
      }
      render();
    },
    setTab,
    // The connector's state while connected (else null): which tabs the rail shows, and its lamps.
    // Not following the game, the tabs change only by hand, so the rail shows them all (the ship's
    // modes are still learned). `where` is the state that says where the player is (TLM.place).
    live(st, where = st) {
      lastState = st;
      const fit = available(where);
      const now = deps.follow() ? fit : ALL;
      if (now.join() !== avail.join()) { avail = now; if (on && layout) renderChrome(); }
      for (const u of updates) { try { u(st); } catch (e) { console.error('[cockpit]', e); } }
      $('ck-mc').className = 'ck-lamp' + (st && st['warn.master'] ? ' alarm' : st && st['warn.caution'] ? ' caution' : '');
      $('ck-tlm').className = 'ck-lamp' + (st ? ' ok' : '');
    },
    // Redraws the panels (the telemetry variant after the first connection, a language or font change)
    render,
    get state() { return lastState; },
  };
};
