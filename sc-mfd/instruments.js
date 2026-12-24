// SPDX-License-Identifier: Apache-2.0
// Cockpit mode: the instruments of the telemetry panels (panels.js, `inst`). Our own drawings in SVG,
// no game artwork. Each one is build(box) → update(state): box is the panel's instrument area, and
// update gets the Star Citizen connector's state while it's connected, or null (then it shows dashes
// and keeps its size, so the buttons under it never move). Texts are in English, like the game's own
// displays. Sizes inside are in container units (style.css), so they scale with the panel.
'use strict';

window.MFD_INSTRUMENTS = (function () {
  const SVG = 'http://www.w3.org/2000/svg';
  const still = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const aglMax = (window.MFD_TELEMETRY && window.MFD_TELEMETRY.aglMax) || 10000;

  function h(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  // className can't be set on SVG elements: always through setAttribute
  function s(tag, attrs, parent) {
    const e = document.createElementNS(SVG, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.append(e);
    return e;
  }
  const svg = (w, hgt, cls) => s('svg', { viewBox: `0 0 ${w} ${hgt}`, class: 'in-svg ' + (cls || '') });
  const setText = (e, v) => { if (e.textContent !== v) e.textContent = v; };
  const setClass = (e, cls) => { if (e.getAttribute('class') !== cls) e.setAttribute('class', cls); };
  const num = (v) => typeof v === 'number' && Number.isFinite(v);
  // A value stroke with its glow: a wider, faint copy underneath. Not a CSS drop-shadow: Chrome on
  // Android draws that as a lighter box around the stroke (found on a tablet).
  function lit(parent, cls) {
    const g = s('path', { d: '', class: cls + '-glow' }, parent);
    const p = s('path', { d: '', class: cls }, parent);
    return {
      d(d) { g.setAttribute('d', d); p.setAttribute('d', d); },
      tone(tone) { setClass(g, cls + '-glow ' + tone); setClass(p, cls + ' ' + tone); },
    };
  }

  // angle in degrees, 0 = right, clockwise (SVG coordinates)
  const polar = (cx, cy, r, a) => { const t = a * Math.PI / 180; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; };
  function arc(cx, cy, r, a0, a1) {
    if (a1 - a0 >= 359.9) a1 = a0 + 359.9;
    const [x0, y0] = polar(cx, cy, r, a0), [x1, y1] = polar(cx, cy, r, a1);
    return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  }
  const pctTone = (p) => (!num(p) ? '' : p < 25 ? 'danger' : p < 50 ? 'warn' : '');
  const fmt = (v, d = 0) => (num(v) ? v.toFixed(d) : '—');
  const pad3 = (v) => String(((Math.round(v) % 360) + 360) % 360).padStart(3, '0');
  const clock = (sec) => `${Math.floor(sec / 60)}:${String(Math.round(sec % 60)).padStart(2, '0')}`;

  // ---------------------------------------------------------------- pieces
  // A compass tape: the heading in the box, ticks every 5°, labels every 30°
  function headingTape() {
    const v = svg(300, 34, 'in-hdg');
    s('rect', { x: 0, y: 0, width: 300, height: 34, class: 'in-tape' }, v);
    const g = s('g', {}, v);
    s('path', { d: 'M150 22 l-6 -8 h12z', class: 'in-caret' }, v);
    s('rect', { x: 128, y: 0, width: 44, height: 14, rx: 1, class: 'in-hdg-box' }, v);
    const t = s('text', { x: 150, y: 11, class: 'in-hdg-val' }, v);
    let last = null;
    return { el: v, set(hdg) {
      if (!num(hdg)) { t.textContent = '---'; g.replaceChildren(); last = null; return; }
      const r = Math.round(hdg);
      if (r === last) return;
      last = r;
      g.replaceChildren();
      for (let d = Math.ceil((r - 64) / 5) * 5; d <= r + 64; d += 5) {
        const x = 150 + (d - hdg) * 2.4;
        const big = d % 30 === 0;
        s('line', { x1: x, x2: x, y1: 34, y2: big ? 22 : 28, class: 'in-tick' }, g);
        if (big) {
          const n = ((d % 360) + 360) % 360;
          s('text', { x, y: 20, class: 'in-tick-lab' }, g).textContent = { 0: 'N', 90: 'E', 180: 'S', 270: 'W' }[n] || pad3(n);
        }
      }
      t.textContent = pad3(r);
    } };
  }

  // A 270° speed dial. Its scale is fixed (300 m/s in SCM, 1500 in NAV) and grows if the ship goes faster.
  function speedGauge() {
    const v = svg(200, 170, 'in-spd');
    const C = [100, 96], R = 78, A0 = 135, SW = 270;
    s('path', { d: arc(...C, R, A0, A0 + SW), class: 'in-track' }, v);
    for (let i = 0; i <= 10; i++) {
      const a = A0 + SW * i / 10;
      const [x0, y0] = polar(...C, R + 8, a), [x1, y1] = polar(...C, R + (i % 5 ? 12 : 16), a);
      s('line', { x1: x0, y1: y0, x2: x1, y2: y1, class: 'in-tick' }, v);
    }
    const val = lit(v, 'in-val');
    const needle = s('circle', { r: 4.5, class: 'in-dot' }, v);
    const n = s('text', { x: 100, y: 104, class: 'in-big' }, v);
    s('text', { x: 100, y: 124, class: 'in-unit' }, v).textContent = 'M/S';
    const mode = s('text', { x: 100, y: 64, class: 'in-unit strong' }, v);
    s('text', { x: 42, y: 166, class: 'in-unit' }, v).textContent = '0';
    const maxT = s('text', { x: 158, y: 166, class: 'in-unit' }, v);
    return { el: v, set(speed, base, modeText) {
      mode.textContent = modeText || '';
      if (!num(speed)) { val.d(''); n.textContent = '—'; needle.style.display = 'none'; maxT.textContent = ''; return; }
      const max = speed > base ? Math.ceil(speed / 500) * 500 : base;
      const f = Math.max(0, Math.min(1, speed / max));
      const a = A0 + SW * f;
      val.d(f > 0.003 ? arc(...C, R, A0, a) : '');
      const [x, y] = polar(...C, R, a);
      needle.style.display = '';
      needle.setAttribute('cx', x.toFixed(1));
      needle.setAttribute('cy', y.toFixed(1));
      n.textContent = Math.round(speed);
      maxT.textContent = max;
    } };
  }

  // A readout: small label, value, unit, and a bar when frac is given
  function readout(label, unit, withBar) {
    const e = h('div', 'in-rd' + (withBar ? '' : ' nobar'));
    const l = h('span', 'in-rd-l', label);
    const v = h('b', 'in-rd-v', '—');
    const u = h('small', 'in-rd-u', unit || '');
    e.append(l, v, u);
    let fill = null;
    if (withBar) {
      const track = h('span', 'in-rd-bar');
      fill = h('span', 'in-rd-fill');
      track.append(fill);
      e.append(track);
    }
    const base = e.className;
    return { el: e, label(text, unit) { setText(l, text); setText(u, unit); }, set(value, frac, tone) {
      setText(v, value);
      u.hidden = !/\d/.test(value); // the unit only next to a number
      if (fill) fill.style.width = num(frac) ? `${Math.max(0, Math.min(1, frac)) * 100}%` : '0%';
      const cls = base + (tone ? ' t-' + tone : '');
      if (e.className !== cls) e.className = cls;
    } };
  }
  const percentBar = (label) => {
    const r = readout(label, '%', true);
    return { el: r.el, set: (p) => r.set(fmt(p), num(p) ? p / 100 : null, pctTone(p)) };
  };

  // Four arcs around the ship, one per shield face, each as long as that face's charge; in the middle,
  // a sketch of the ship you're in (ships.js), or a generic one
  function shieldRing() {
    const v = svg(320, 230, 'in-shd');
    const C = [160, 115], R = 96;
    const faces = { front: [225, 315], right: [315, 405], back: [45, 135], left: [135, 225] };
    const lp = { front: [160, 44], back: [160, 196], left: [94, 121], right: [226, 121] };
    const arcs = {}, labels = {};
    for (const f in faces) {
      const [a0, a1] = faces[f];
      s('path', { d: arc(...C, R, a0 + 5, a1 - 5), class: 'in-shd-track' }, v);
      arcs[f] = lit(v, 'in-shd-arc');
      labels[f] = s('text', { x: lp[f][0], y: lp[f][1], class: 'in-shd-lab' }, v);
    }
    const shape = s('path', { class: 'in-hull' }, v);
    const detail = s('path', { class: 'in-hull-line' }, v);
    let drawn = null;
    const sketch = (st) => {
      const S = window.MFD_SHIPS;
      if (!S) return;
      const f = S.find(st && st['ship.class'], st && st['ship.name'], st && st['ship.type']);
      if (f === drawn) return;
      drawn = f;
      const p = S.paths(f, { x: 112, y: 56, w: 96, h: 118 });
      shape.setAttribute('d', p.outline);
      detail.setAttribute('d', p.lines);
    };
    sketch(null);
    const hull = s('text', { x: 6, y: 14, class: 'in-unit strong start' }, v);
    const total = s('text', { x: 314, y: 14, class: 'in-unit strong end' }, v);
    return { el: v, set(st) {
      if (!st || st['ship.present'] !== false) sketch(st); // on foot, keep the last ship
      for (const f in faces) {
        const p = st ? st['shields.' + f] : null;
        const tone = pctTone(p);
        arcs[f].tone(tone);
        const [a0, a1] = faces[f];
        const span = (a1 - a0 - 10) * (num(p) ? p / 100 : 0);
        const mid = (a0 + a1) / 2;
        arcs[f].d(span > 0.5 ? arc(...C, R, mid - span / 2, mid + span / 2) : '');
        labels[f].textContent = num(p) ? String(Math.round(p)) : '';
        setClass(labels[f], 'in-shd-lab ' + tone);
      }
      const hp = st && st['ship.health'], sp = st && st['shields.level'];
      hull.textContent = num(hp) ? `HULL ${Math.round(hp)}%` : '';
      setClass(hull, 'in-unit strong start ' + pctTone(hp));
      total.textContent = num(sp) ? `SHD ${Math.round(sp)}%` : '';
      setClass(total, 'in-unit strong end ' + pctTone(sp));
    } };
  }

  // A full ring for a percentage, with its number in the middle
  function ring(label, size = 120) {
    const v = svg(size, size, 'in-ring');
    const c = size / 2, r = size / 2 - 9;
    s('circle', { cx: c, cy: c, r, class: 'in-track' }, v);
    const val = lit(v, 'in-val');
    const n = s('text', { x: c, y: c + 6, class: 'in-ring-num' }, v);
    s('text', { x: c, y: c + 24, class: 'in-unit' }, v).textContent = label;
    return { el: v, set(p, text) {
      val.tone(pctTone(p));
      val.d(num(p) && p > 0.5 ? arc(c, c, r, -90, -90 + 360 * Math.min(100, p) / 100) : '');
      n.textContent = text != null ? text : num(p) ? String(Math.round(p)) : '—';
    } };
  }

  // A pulse trace at the heart rate. With reduced motion, or without a pulse, a flat line.
  function ecg() {
    const v = svg(300, 60, 'in-ecg');
    const path = s('path', { d: 'M0 34H300', class: 'in-ecg-line' }, v);
    const head = s('circle', { r: 3, cx: 298, cy: 34, class: 'in-dot' }, v);
    const pts = [];
    let phase = 0, last = 0, bpm = 0, running = false;
    const beat = (x) => { // one PQRST shape, 0..1 → y offset
      if (x < 0.08) return -Math.sin(x / 0.08 * Math.PI) * 3;
      if (x < 0.14) return 0;
      if (x < 0.17) return 5;
      if (x < 0.21) return -24;
      if (x < 0.25) return 9;
      if (x < 0.4) return 0;
      if (x < 0.55) return -Math.sin((x - 0.4) / 0.15 * Math.PI) * 6;
      return 0;
    };
    function frame(now) {
      if (!v.isConnected || !bpm || still()) { running = false; return; }
      // 60 points a second whatever the frame rate, so a slow or uneven frame doesn't bend the beats
      if (!last) last = now;
      let n = Math.min(12, Math.floor((now - last) / (1000 / 60)));
      last += n * (1000 / 60);
      let y = pts.length ? pts[pts.length - 1] : 34;
      while (n-- > 0) {
        phase += bpm / 60 / 60;
        y = 34 + beat(phase % 1);
        pts.push(y);
      }
      if (now - last > 200) last = now; // back from a hidden tab: don't catch up
      while (pts.length > 150) pts.shift();
      path.setAttribute('d', pts.map((p, i) => `${i ? 'L' : 'M'}${i * 2} ${p.toFixed(1)}`).join(''));
      head.setAttribute('cx', (pts.length - 1) * 2);
      head.setAttribute('cy', y.toFixed(1));
      requestAnimationFrame(frame);
    }
    return { el: v, set(b) {
      bpm = num(b) ? b : 0;
      if (!bpm || still()) { pts.length = 0; path.setAttribute('d', 'M0 34H300'); head.setAttribute('cx', 298); head.setAttribute('cy', 34); return; }
      if (!running) { running = true; last = 0; requestAnimationFrame(frame); }
    } };
  }

  // ---------------------------------------------------------- instruments
  const I = {};

  // Heading, speed, altitude (above the ground near it), vertical speed, G and boost
  I.pilot = (box) => {
    const hd = h('div', 'a-hdg'), sp = h('div', 'a-spd'), side = h('div', 'a-side');
    const tape = headingTape(), gauge = speedGauge();
    hd.append(tape.el);
    sp.append(gauge.el);
    const alt = readout('ALT', 'M'), vs = readout('V/S', 'M/S'), g = readout('G', '', true), boost = readout('BOOST', '%', true);
    side.append(alt.el, vs.el, g.el, boost.el);
    box.append(hd, sp, side);
    return (st) => {
      tape.set(st && st['flight.heading']);
      const nav = st && st['ship.mode'] === 'nav';
      gauge.set(st && st['flight.speed'], nav ? 1500 : 300, st && st['ship.mode'] ? st['ship.mode'].toUpperCase() : '');
      const agl = st && st['flight.radar-altitude'], a = st && st['flight.altitude'];
      // Near the ground the height above it; higher up the altitude, in km once it's long
      if (num(agl) && agl <= aglMax) { alt.label('AGL', 'M'); alt.set(fmt(agl), null, agl < 60 ? 'warn' : ''); }
      else if (num(a) && a >= 100000) { alt.label('ALT', 'KM'); alt.set(fmt(a / 1000)); }
      else { alt.label('ALT', 'M'); alt.set(num(a) ? fmt(a) : st && st['ship.present'] ? 'SPACE' : '—'); }
      const v = st && st['flight.vertical-speed'];
      vs.set(fmt(v, 1), null, num(v) && num(agl) && v < -10 && agl < 200 ? 'warn' : '');
      const gv = st && st['flight.g'];
      g.set(fmt(gv, 1), num(gv) ? Math.abs(gv) / 9 : null, Math.abs(gv) > 6 ? 'danger' : Math.abs(gv) > 4 ? 'warn' : '');
      const bo = st && st['flight.boost'];
      boost.set(fmt(bo), num(bo) ? bo / 100 : null, st && st['flight.boost-critical'] ? 'danger' : num(bo) && bo < 25 ? 'warn' : '');
    };
  };

  // The four shield faces around the ship, with hull and total
  I.shields = (box) => {
    const r = shieldRing();
    box.append(r.el);
    return (st) => r.set(st);
  };

  // Quantum: spool ring, destination, distance, arrival, fuel
  I.nav = (box) => {
    const rc = h('div', 'a-ring'), info = h('div', 'a-info'), fuel = h('div', 'a-fuel');
    const spool = ring('QUANTUM', 140);
    rc.append(spool.el);
    const dest = h('div', 'in-dest', '—');
    const stateT = h('span', 'in-rd-l');
    const dist = readout('DIST', ''), eta = readout('ETA', '');
    info.append(stateT, dest, dist.el, eta.el);
    const h2 = percentBar('H₂'), qt = percentBar('QT FUEL');
    fuel.append(h2.el, qt.el);
    box.append(rc, info, fuel);
    return (st) => {
      const q = st && st['quantum.state'];
      const p = st && st['quantum.spool'];
      spool.set(q === 'traveling' ? 100 : p, !st || !q ? '—' : q === 'traveling' ? 'QT' : num(p) ? `${Math.round(p)}%` : '0%');
      setText(stateT, q ? 'QT ' + q.toUpperCase() : 'DESTINATION');
      setText(dest, (st && st['quantum.destination']) || (st ? 'NO ROUTE' : '—'));
      const d = st && st['quantum.distance']; // km
      dist.set(!num(d) ? '—' : d >= 1e6 ? `${fmt(d / 1e6, 2)} Gm` : d >= 1e3 ? `${fmt(d / 1e3, 1)} Mm` : `${fmt(d)} km`);
      const e = st && st['quantum.eta'];
      eta.set(num(e) ? clock(e) : '—');
      h2.set(st && st['fuel.hydrogen']);
      qt.set(st && st['fuel.quantum']);
    };
  };

  // Master caution and the ten warnings, big
  const WARNINGS = [['SHLD', 'shld'], ['WPN', 'wpn'], ['THR', 'thr'], ['PWR', 'pwr'], ['COOL', 'cool'],
    ['QDRV', 'qdrv'], ['RADR', 'radr'], ['MISL', 'misl'], ['PROX', 'prox'], ['HIT', 'hit']];
  I.warn = (box) => {
    const mc = h('div', 'in-mc', 'MASTER CAUTION');
    const g = h('div', 'in-annun');
    const lamps = WARNINGS.map(([l, k]) => { const e = h('span', 'in-ann', l); g.append(e); return [e, k]; });
    box.append(mc, g);
    return (st) => {
      mc.className = 'in-mc' + (st && st['warn.master'] ? ' alarm' : st && st['warn.caution'] ? ' caution' : '');
      for (const [e, k] of lamps) {
        const v = (st && st['warn.' + k]) || '';
        const cls = 'in-ann' + (v.startsWith('major') ? ' danger' : v.startsWith('minor') ? ' warn' : v === 'nominal' ? ' ok' : '') + (v.endsWith('-flashing') ? ' flash' : '');
        if (e.className !== cls) e.className = cls;
      }
    };
  };

  // The ship: name and maker, hull, shields, fuel, boost, and which systems have power
  const SYSTEMS = [['PWR', 'power.ship'], ['ENG', 'power.engines'], ['WPN', 'power.weapons'], ['SHD', 'power.shields'],
    ['COOL', 'power.coolers'], ['LIFE', 'power.life-support']];
  I.status = (box) => {
    const ship = h('div', 'in-ship');
    const name = h('b', null, '—'), maker = h('span');
    ship.append(name, maker);
    const bars = h('div', 'in-bars');
    const B = [['HULL', 'ship.health'], ['SHLD', 'shields.level'], ['H₂', 'fuel.hydrogen'], ['QT', 'fuel.quantum'], ['BOOST', 'flight.boost']]
      .map(([l, k]) => { const b = percentBar(l); bars.append(b.el); return [b, k]; });
    const chips = h('div', 'in-chips');
    const C = SYSTEMS.map(([l, k]) => { const e = h('span', 'in-chip', l); chips.append(e); return [e, k]; });
    box.append(ship, bars, chips);
    return (st) => {
      const inShip = st && st['ship.present'];
      setText(name, inShip ? st['ship.name'] || '—' : st ? 'NO SHIP' : '—');
      setText(maker, inShip ? st['ship.manufacturer'] || '' : '');
      for (const [b, k] of B) b.set(inShip ? st[k] : null);
      for (const [e, k] of C) {
        const v = inShip ? st[k] : null;
        const cls = 'in-chip' + (v === true ? ' on' : v === false ? ' off' : '');
        if (e.className !== cls) e.className = cls;
      }
    };
  };

  // The weapons: preset, how many are ready, and each one
  I.armament = (box) => {
    const head = h('div', 'in-arm-head');
    const preset = h('b', null, '—'), ready = h('span', 'in-unit-t');
    head.append(preset, ready);
    const list = h('div', 'in-arm-list');
    box.append(head, list);
    let last = '';
    return (st) => {
      const names = (st && st['weapons.list']) || [];
      const rd = (st && st['weapons.ready-list']) || [], pw = (st && st['weapons.powered-list']) || [];
      setText(preset, st ? (st['weapons.preset'] || 'WEAPONS').toUpperCase() : '—');
      const n = st && st['weapons.count'], r = st && st['weapons.ready'];
      setText(ready, num(n) ? `${num(r) ? r : 0} / ${n} READY` : '');
      const key = JSON.stringify([names, rd, pw]);
      if (key === last) return;
      last = key;
      list.replaceChildren(...(names.length ? names.map((w, i) => {
        const row = h('div', 'in-arm-row' + (pw[i] === 'false' ? ' off' : rd[i] === 'true' ? ' ready' : ''));
        // the item names end in a size and a maker: keep them readable, uppercase like the HUD
        row.append(h('span', 'in-arm-dot'), h('span', 'in-arm-name', String(w).replace(/_/g, ' ').toUpperCase()),
          h('span', 'in-arm-st', pw[i] === 'false' ? 'OFF' : rd[i] === 'true' ? 'READY' : '—'));
        return row;
      }) : [h('div', 'in-none', st ? 'NO WEAPONS' : '—')]));
    };
  };

  // The player: four rings, the pulse, body and outside temperature, gravity
  I.vitals = (box) => {
    const rings = h('div', 'a-rings');
    const R = [['HEALTH', 'player.health'], ['O₂', 'player.oxygen'], ['FOOD', 'player.hunger'], ['WATER', 'player.thirst']].map(([l, k]) => {
      const b = h('div', 'in-rbox');
      const r = ring(l, 120);
      b.append(r.el);
      rings.append(b);
      return [r, k];
    });
    const pulse = h('div', 'a-ecg');
    const e = ecg();
    const bpm = readout('PULSE', 'BPM');
    pulse.append(e.el, bpm.el);
    const env = h('div', 'a-env');
    const bodyT = readout('BODY', '°C'), ext = readout('OUTSIDE', '°C'), grav = readout('GRAV', 'G');
    env.append(bodyT.el, ext.el, grav.el);
    box.append(rings, pulse, env);
    return (st) => {
      for (const [r, k] of R) r.set(st ? st[k] : null);
      const hr = st && st['player.heart-rate'];
      e.set(hr);
      bpm.set(fmt(hr), null, num(hr) && hr > 140 ? 'warn' : '');
      const bt = st && st['player.body-temp'];
      bodyT.set(fmt(bt, 1), null, num(bt) && (bt < 35 || bt > 39) ? 'warn' : '');
      const t = st && st['env.temperature'];
      ext.set(fmt(t), null, num(t) && (t < -20 || t > 45) ? 'warn' : '');
      grav.set(fmt(st && st['player.gravity'], 2));
    };
  };

  // The tracked contract: giver, title, objective, steps and the time left
  I.contract = (box) => {
    const giver = h('span', 'in-rd-l', '');
    const steps = h('span', 'in-unit-t', '');
    const head = h('div', 'in-ctr-head');
    head.append(giver, steps);
    const title = h('div', 'in-ctr-title', '—');
    const obj = h('div', 'in-ctr-obj', '');
    const prog = h('div', 'in-ctr-prog');
    const timer = h('div', 'in-ctr-time');
    const tv = h('b', 'in-ctr-clock', '');
    timer.append(h('span', 'in-rd-l', 'TIME LEFT'), tv);
    box.append(head, title, obj, prog, timer);
    let segs = -1, endsAt = null, iv = 0, shown = false;
    // the clock runs on its own between state updates, until the panel leaves the screen (its first
    // update comes before it is on it)
    const tick = () => {
      if (box.isConnected) shown = true;
      else if (shown) { clearInterval(iv); iv = 0; return; }
      const left = num(endsAt) ? Math.max(0, Math.round((endsAt - Date.now()) / 1000)) : null;
      setText(tv, left == null ? '—' : `${String(Math.floor(left / 3600)).padStart(2, '0')}:${String(Math.floor(left / 60) % 60).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`);
      timer.className = 'in-ctr-time' + (left != null && left < 600 ? ' t-warn' : '');
    };
    return (st) => {
      const on = st && st['contract.active'];
      box.classList.toggle('none', !on);
      endsAt = on ? st['contract.ends-at'] : null;
      if (on && num(endsAt) && !iv) iv = setInterval(tick, 1000);
      if (!(on && num(endsAt)) && iv) { clearInterval(iv); iv = 0; }
      tick();
      if (!on) {
        setText(title, st ? 'NO TRACKED CONTRACT' : '—');
        setText(obj, ''); setText(giver, ''); setText(steps, '');
        prog.replaceChildren();
        segs = -1;
        return;
      }
      setText(giver, (st['contract.giver'] || '').toUpperCase());
      setText(title, st['contract.title'] || '');
      setText(obj, st['contract.objective'] || '');
      const n = num(st['contract.total']) ? st['contract.total'] : 0, d = num(st['contract.done']) ? st['contract.done'] : 0;
      setText(steps, n ? `${d} / ${n}` : '');
      if (segs !== n * 1000 + d) {
        segs = n * 1000 + d;
        prog.replaceChildren(...Array.from({ length: Math.min(n, 30) }, (_, i) => h('span', i < d ? 'in-seg done' : i === d ? 'in-seg now' : 'in-seg')));
      }
    };
  };

  return I;
})();
