#!/usr/bin/env node
// SPDX-License-Identifier: Apache-2.0
// Checks panels.js against layout.js and manifest.json, and the ship sketches of ships.js. Usage, from
// the shard's folder:
//   node tools/check-panels.js          summary and errors (exits with code 1 on errors)
//   node tools/check-panels.js --map    also draws each panel's grid in ASCII
//
// Checks that every button exists in its panel's mode, fits the panel's columns and isn't repeated,
// that its keys are already in permissions.keys and its shape exists, and that every tab of layout.js
// has panels (and only panels that exist).
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const load = (file) => {
  const win = {};
  new Function('window', fs.readFileSync(path.join(root, file), 'utf8') + '\n;return window;')(win);
  return win;
};
const { MFD_LAYOUT } = load('layout.js');
const { MFD_PANELS } = load('panels.js');
const { MFD_INSTRUMENTS } = load('instruments.js');
const { MFD_SHIPS } = load('ships.js');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));
const allowed = new Set(manifest.permissions.keys);
const SHAPES = ['bevel', 'oct', 'hex', 'pill', 'orb', 'up', 'down', 'left', 'right'];
const ICONS = new Set([...fs.readFileSync(path.join(root, 'icons.css'), 'utf8').matchAll(/\.i-([a-z0-9-]+)/g)].map((m) => m[1]));

const errors = [];
const err = (where, msg) => errors.push(`[${where}] ${msg}`);
const { panels, tabs } = MFD_PANELS;

for (const [id, p] of Object.entries(panels)) {
  const mode = MFD_LAYOUT.find((m) => m.id === p.mode);
  if (!mode) { err(id, `mode "${p.mode}" isn't a tab of layout.js`); continue; }
  if (!p.code || !p.title) err(id, 'no code or title');
  if (p.inst !== undefined && typeof MFD_INSTRUMENTS[p.inst] !== 'function') err(id, `instrument "${p.inst}" isn't in instruments.js`);
  if (p.inst && !p.items.length) { console.log(`${id.padEnd(16)} ${p.code.padEnd(5)} instrument ${p.inst}`); continue; }
  if (p.inst && !(p.split > 0 && p.split < 1)) err(id, `split must be between 0 and 1, not ${p.split}`);
  const cols = p.cols;
  if (!Number.isInteger(cols) || cols < 1) { err(id, `cols must be a whole number, not ${cols}`); continue; }

  // The same placement as CSS grid's auto-flow (row, not dense): a cursor that only moves forward
  const grid = [];
  const cell = (x, y) => (grid[y] || [])[x];
  const fill = (x, y, mark) => { (grid[y] = grid[y] || Array(cols).fill('.'))[x] = mark; };
  let cx = 0, cy = 0;
  const seen = new Set();
  p.items.forEach((it, n) => {
    const w = it ? it.w : 1, h = it ? it.h : 1;
    if (it) {
      const [title, label] = it.ref.split('::');
      const screen = mode.screens.find((s) => s.title === title);
      const btn = screen && screen.items.find((x) => x && x.l === label);
      if (!btn) err(id, `reference that doesn't exist in ${p.mode}: ${it.ref}`);
      else if (btn.k && !allowed.has(btn.k.toLowerCase())) err(id, `${it.ref}: key ${btn.k} isn't in the manifest`);
      else if (btn.mouse && !manifest.permissions.pointer) err(id, `${it.ref}: a mouse button needs permissions.pointer`);
      if (!SHAPES.includes(it.s)) err(id, `${it.ref}: unknown shape "${it.s}"`);
      if (it.over && it.over.i && !ICONS.has(it.over.i)) err(id, `${it.ref}: unknown icon "${it.over.i}"`);
      if (seen.has(it.ref)) err(id, `${it.ref}: repeated`);
      seen.add(it.ref);
      if (w > cols) { err(id, `${it.ref}: ${w} wide in a panel of ${cols} columns`); return; }
    }
    for (;;) {
      if (cx + w > cols) { cx = 0; cy++; continue; }
      let free = true;
      for (let y = cy; y < cy + h && free; y++) for (let x = cx; x < cx + w; x++) if (cell(x, y) && cell(x, y) !== '.') free = false;
      if (free) break;
      cx++;
    }
    const mark = it ? String.fromCharCode(65 + (n % 26)) : '_';
    for (let y = cy; y < cy + h; y++) for (let x = cx; x < cx + w; x++) fill(x, y, mark);
    cx += w;
  });
  const rows = grid.length;
  // a hole the author didn't mean (a null is drawn as _) leaves a gap in the panel; the end of the
  // last row may stay short
  const holes = grid.slice(0, -1).flat().filter((c) => c === '.').length;
  if (holes) err(id, `${holes} empty cell(s) left by the spans: reorder the buttons or add null`);
  console.log(`${id.padEnd(16)} ${p.code.padEnd(5)} ${String(p.items.filter(Boolean).length).padStart(2)} buttons · ${cols}×${rows}${p.inst ? ' · instrument ' + p.inst : ''}`);
  if (process.argv.includes('--map')) console.log(grid.map((r) => '   ' + r.join(' ')).join('\n') + '\n');
}

for (const mode of MFD_LAYOUT) {
  const tab = tabs[mode.id];
  if (!tab) { err(mode.id, 'the tab has no panels'); continue; }
  if (!tab.short || !tab.icon) err(mode.id, 'no short name or icon');
  if (tab.icon && !ICONS.has(tab.icon)) err(mode.id, `unknown icon "${tab.icon}"`);
  for (const variant of ['keys', 'tlm']) {
    const list = tab[variant];
    if (list === undefined && variant === 'tlm') continue;
    if (!Array.isArray(list) || !list.length) { err(mode.id, `${variant}: no panels`); continue; }
    for (const id of list) if (!panels[id]) err(mode.id, `${variant}: panel "${id}" doesn't exist`);
    if (new Set(list).size !== list.length) err(mode.id, `${variant}: a panel is listed twice`);
  }
}
for (const id of Object.keys(tabs)) {
  if (!MFD_LAYOUT.some((m) => m.id === id)) err(id, "panels for a tab that doesn't exist");
}
const used = new Set(Object.values(tabs).flatMap((t) => [...(t.keys || []), ...(t.tlm || [])]));
for (const id of Object.keys(panels)) if (!used.has(id)) err(id, 'no tab lists this panel');

// ship sketches: numbers, a closed shape, and a few classes that must find their family
const ptsOk = (s) => typeof s === 'string' && s.split(',').every((p) => /^-?\d+(\.\d+)? -?\d+(\.\d+)?$/.test(p.trim()));
const ids = new Set();
for (const f of [...MFD_SHIPS.families, ...Object.values(MFD_SHIPS.generic)]) {
  if (ids.has(f.id)) continue;
  ids.add(f.id);
  const shape = f.full || f.half;
  if (!ptsOk(shape) || shape.split(',').length < 3) err('ship ' + f.id, 'no outline, or not "x y" points');
  if (f.half && !/^0 /.test(f.half.trim())) err('ship ' + f.id, 'a half outline must start on the middle (x 0)');
  for (const l of [...f.lines, ...f.parts]) if (!ptsOk(l)) err('ship ' + f.id, `bad points: ${l.slice(0, 40)}`);
  const d = MFD_SHIPS.paths(f, { x: 0, y: 0, w: 96, h: 118 }).outline;
  if (/NaN|Infinity/.test(d)) err('ship ' + f.id, "the outline doesn't draw");
}
for (const [cls, id] of [['RSI_Constellation_Mk5_Centaurus', 'constellation5'], ['RSI_Constellation_Andromeda', 'constellation'],
  ['DRAK_Cutlass_Black', 'cutlass'], ['ORIG_315p', 'o300'], ['ORIG_125a', 'o100'], ['MISC_Hull_C', 'hull'], ['VNCL_Blade', 'blade']]) {
  const f = MFD_SHIPS.find(cls, null, 'spaceship');
  if (f.id !== id) err('ship ' + cls, `found "${f.id}", not "${id}"`);
}
console.log(`ships.js         ${MFD_SHIPS.families.length} families`);

if (errors.length) {
  console.error('\n' + errors.join('\n'));
  process.exit(1);
}
console.log('\nOK: references, columns, permissions, tabs and ship sketches are correct.');
