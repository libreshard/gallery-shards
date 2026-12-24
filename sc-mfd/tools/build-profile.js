#!/usr/bin/env node
// SPDX-License-Identifier: Apache-2.0
// Generates the game's control profile (LibreShard_MFD.xml) and, in the manifest, permissions.keys
// from layout.js and the Star Citizen connector's actions from telemetry.js. Usage, from the shard's
// folder:  node tools/build-profile.js
//
// The profile only binds the actions marked bind: true (the ones with no default key); every other
// action keeps its default key, and the buttons marked mouse keep the game's default mouse input. It's imported in the game from Options → Keybindings → Control Profiles.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const window = {};
new Function('window', fs.readFileSync(path.join(root, 'layout.js'), 'utf8'))(window);
new Function('window', fs.readFileSync(path.join(root, 'telemetry.js'), 'utf8'))(window);

// LibreShard key name (keys.js) → the game's key name
const SC_KEY = {
  alt: 'lalt', ctrl: 'lctrl', shift: 'lshift', pageup: 'pgup', pagedown: 'pgdn', equal: 'equals',
  numpadplus: 'np_add', numpadminus: 'np_subtract', numpadmul: 'np_multiply', numpaddiv: 'np_divide',
  numpaddot: 'np_period', numpadenter: 'np_enter',
};
const toSC = (combo) => combo.toLowerCase().split('+')
  .map((p) => SC_KEY[p] || (/^numpad\d$/.test(p) ? 'np_' + p.slice(6) : p))
  .join('+');

// Actions the game defines in more than one actionmap: they're bound in all of them. None since
// SC 5.0, which moved the door actions from spaceship_general and vehicle_general to seat_general (the
// game drops a rebind in an actionmap that no longer has the action).
const ALSO = {};

const buttons = window.MFD_LAYOUT.flatMap((m) => m.screens.flatMap((s) => s.items)).filter(Boolean);

// actionmap → action → keyboard combo
const binds = new Map();
const owner = new Map(); // combo → action (to catch a combo used twice)
for (const b of buttons) {
  if (!!b.k === !!b.mouse) throw new Error(`${b.l}: a button has either k or mouse`);
  if (b.mouse && (b.bind || b.guard)) throw new Error(`${b.l}: a mouse button keeps the game's default and has no guard`);
}
for (const b of buttons.filter((x) => x.bind)) {
  const [map, action] = b.a.split('/');
  const kb = toSC(b.k);
  if (owner.has(kb) && owner.get(kb) !== action) throw new Error(`${b.k} is bound to ${owner.get(kb)} and to ${action}`);
  owner.set(kb, action);
  for (const m of ALSO[action] || [map]) {
    if (!binds.has(m)) binds.set(m, new Map());
    binds.get(m).set(action, kb);
  }
}

const out = [
  '<ActionMaps version="1" optionsVersion="2" rebindVersion="2" profileName="LibreShard MFD">',
  ' <CustomisationUIHeader label="LibreShard MFD" description="Actions with no default key used by the SC MFD shard for LibreShard" image="">',
  '  <devices>',
  '   <keyboard instance="1"/>',
  '   <mouse instance="1"/>',
  '  </devices>',
  '  <categories/>',
  ' </CustomisationUIHeader>',
  ' <modifiers/>',
];
for (const [map, actions] of binds) {
  out.push(` <actionmap name="${map}">`);
  for (const [action, kb] of actions) {
    out.push(`  <action name="${action}">`);
    out.push(`   <rebind input="kb1_${kb}"/>`);
    out.push('  </action>');
  }
  out.push(' </actionmap>');
}
out.push('</ActionMaps>', '');
fs.writeFileSync(path.join(root, 'LibreShard_MFD.xml'), out.join('\n'));

// permissions.keys: every combo in the layout, once; permissions.pointer for the mouse buttons
const manifestPath = path.join(root, 'manifest.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
manifest.permissions.keys = [...new Set(buttons.filter((b) => b.k).map((b) => b.k.toLowerCase()))];
if (buttons.some((b) => b.mouse)) manifest.permissions.pointer = true;
else delete manifest.permissions.pointer;

// The connector's actions the tap buttons use (telemetry.js), each approved once as the connector's,
// and the connector's state for the lights. A connector default needs LibreShard 0.8.0.
const T = window.MFD_TELEMETRY;
const GROUP = { en: 'Game Telemetry', es: 'Telemetría del juego', fr: 'Télémétrie du jeu', pt: 'Telemetria do jogo' };
const used = new Set(buttons.filter((b) => !b.hold || b.api).map((b) => b.a.split('/')[1]).filter((g) => T.actions[g]));
const unused = Object.keys(T.actions).filter((g) => !used.has(g));
if (unused.length) throw new Error(`telemetry.js has actions no tap button uses: ${unused.join(', ')}`);
const games = new Set(buttons.map((b) => b.a.split('/')[1]));
const stray = [...Object.keys(T.lit), ...Object.keys(T.dim), ...Object.keys(T.count)].filter((g) => !games.has(g));
if (stray.length) throw new Error(`telemetry.js lights, dims or counts actions no button has: ${stray.join(', ')}`);
const seen = new Set();
manifest.actions = [];
for (const g of Object.keys(T.actions)) {
  const [action, label] = T.actions[g];
  const id = T.prefix + action;
  if (seen.has(id)) continue;
  seen.add(id);
  manifest.actions.push({ id, group: GROUP, label, default: { connector: T.connector, action } });
}
manifest.permissions.connectors = [T.connector];
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');

console.log(`LibreShard_MFD.xml: ${owner.size} actions bound · manifest: ${manifest.permissions.keys.length} keys, ${new Set(buttons.filter((b) => b.mouse).map((b) => b.a)).size} mouse actions, ${manifest.actions.length} connector actions`);
