// Two ways to reach OBS Studio, chosen button by button while the shard is open:
// - Through the OBS connector (LibreShard 0.8): when it's connected, each button runs its action
//   (record, stream, replay, a scene) and shows OBS's state: lit while recording or streaming,
//   the active scene, muted sources. The scene buttons are OBS's own scenes.
// - With keys, as before: OBS has no default hotkeys, so the user assigns these combos in
//   Settings → Hotkeys (the setup sheet sends them). Checked with OBS 32.2 on Windows 11 (2026-11):
//   it records the injected combos (F13+ included) and reacts with another app in front ("Never
//   disable hotkeys", the default). The same combo on Start/Stop Recording, or on Mute/Unmute,
//   works as one on/off switch. The Linux set avoids F13–F24 (missing from most keyboard maps) and
//   the Shift+Alt+F keys that GNOME takes for itself (F2, F4, F6, F7, F8, F10); checked under
//   GNOME 46 and XFCE 4.18.
// A button goes through its action when the user's Actions window assigns it something that can run
// now (the connector's action while OBS is connected, or keys of their own); otherwise it presses
// its key from the key set.
const ACTIONS = ['record', 'stream', 'replay', 'mic', 'desktop'];
const SETS = {
  windows: {
    name: 'Windows', record: 'ctrl+shift+f18', stream: 'ctrl+shift+f19', replay: 'ctrl+shift+f20', mic: 'ctrl+shift+f21', desktop: 'ctrl+shift+f22',
    scenes: ['shift+alt+f13', 'shift+alt+f14', 'shift+alt+f15', 'shift+alt+f16', 'shift+alt+f17', 'shift+alt+f18'],
  },
  linux: {
    name: 'Linux', record: 'ctrl+shift+f7', stream: 'ctrl+shift+f8', replay: 'ctrl+shift+f9', mic: 'ctrl+shift+f10', desktop: 'ctrl+shift+f11',
    scenes: ['shift+alt+f1', 'shift+alt+f3', 'shift+alt+f5', 'shift+alt+f9', 'shift+alt+f11', 'shift+alt+f12'],
  },
};
// OBS's own name for each hotkey, as shown in Settings → Hotkeys
const OBS_NAME = { record: 'oRecord', stream: 'oStream', replay: 'oReplay', mic: 'oMic', desktop: 'oDesktop' };
// OBS's default names for these audio sources: their mute light follows them
const AUDIO = { mic: 'Mic/Aux', desktop: 'Desktop Audio' };

let set = SETS.windows;
let settings = {};
let actions = {}; // Shard.actions(): what each action does now, null when it can't run
let obs = null; // what the OBS connector publishes, while it's connected
let scenesShown = ''; // what the scene buttons were built from, to rebuild them only when it changes

function pick(keys) {
  if (SETS[keys]) return SETS[keys];
  return Shard.platform === 'linux' ? SETS.linux : SETS.windows; // "auto"
}

// Whether a button runs its action now: assigned, and if it's the OBS connector's, connected
function viaAction(id) {
  const a = actions[id];
  if (!a) return false;
  return a.connector !== 'obs' || !!obs;
}

// A button presses its action or its key: data-action wins over data-key, so only one is set
function route(el, id, combo) {
  const key = el.querySelector('.ls-key');
  if (viaAction(id)) {
    delete el.dataset.key;
    el.dataset.action = id;
    if (key) key.textContent = actions[id].keys ? LS.keyLabel(actions[id].keys) : '';
  } else {
    delete el.dataset.action;
    LS.setKey(el, combo);
  }
}

function button(className, label) {
  const b = document.createElement('button');
  b.className = 'ls-btn ' + className;
  const text = document.createElement('span');
  text.textContent = label;
  const key = document.createElement('span');
  key.className = 'ls-key';
  b.append(text, key);
  return b;
}

// The scene buttons: OBS's scenes (top first, as many as the setting says) while the scene action
// goes to the connector, or the named key buttons
function renderScenes() {
  const count = Math.max(0, Math.min(6, Number(settings.scenes ?? 4)));
  const live = !!obs && viaAction('scene') && Array.isArray(obs.scenes) && obs.scenes.length > 0;
  const names = live ? obs.scenes.slice(0, count) : [...Array(count)].map((_, i) => String(settings['scene' + (i + 1)] || '').trim() || Shard.t('scene', { n: i + 1 }));
  const shown = JSON.stringify([live ? 'obs' : set.name, names]);
  const scenes = document.getElementById('scenes');
  if (shown !== scenesShown) {
    scenesShown = shown;
    scenes.textContent = '';
    names.forEach((name, i) => {
      const b = button('scene', name);
      if (live) {
        b.dataset.scene = name;
        b.addEventListener('click', () => Shard.set('scene', name));
      } else LS.setKey(b, set.scenes[i]);
      scenes.append(b);
    });
    document.body.classList.toggle('no-scenes', names.length === 0);
    document.body.dataset.scenes = names.length;
  }
  for (const b of scenes.children) b.classList.toggle('is-current', live && b.dataset.scene === obs.scene);
}

// Buttons, lights and the header, from the settings, the actions and OBS's state
function render() {
  set = pick(settings.keys);
  for (const el of document.querySelectorAll('[data-act]')) route(el, el.dataset.act, set[el.dataset.act]);
  renderScenes();

  // The lights follow OBS whichever way a button reaches it: a key changes OBS's state too
  const lit = (sel, on) => document.querySelector(sel).classList.toggle('is-on', !!on);
  const muted = (id) => !!obs && Array.isArray(obs.muted) && obs.muted.includes(AUDIO[id]);
  lit('.a-record', obs && obs.recording);
  lit('.a-stream', obs && obs.streaming);
  lit('.a-mic', muted('mic'));
  lit('.a-desktop', muted('desktop'));
  document.querySelector('.a-replay').classList.toggle('is-idle', !!obs && !obs.replay);
  document.getElementById('recTime').textContent = obs && obs.recording && obs['record.time'] ? obs['record.time'] : '';
  document.getElementById('keyset').textContent = obs ? Shard.t('viaObs') : set.name;
}

// The setup sheet: one row per hotkey with a button that sends its combo while OBS records it
function bindRow(name, combo) {
  const row = document.createElement('div');
  row.className = 'bind';
  const label = document.createElement('span');
  label.textContent = name;
  const kbd = document.createElement('kbd');
  kbd.textContent = LS.keyLabel(combo);
  const send = document.createElement('button');
  send.className = 'ls-btn ls-btn--accent bind-send';
  send.dataset.key = combo;
  send.textContent = Shard.t('send');
  row.append(label, kbd, send);
  return row;
}

function renderBinds() {
  const count = Math.max(0, Math.min(6, Number(settings.scenes ?? 4)));
  document.getElementById('keysFor').textContent = Shard.t('keysFor', { name: set.name });
  const binds = document.getElementById('binds');
  binds.textContent = '';
  for (const act of ACTIONS) binds.append(bindRow(Shard.t(OBS_NAME[act]), set[act]));
  for (let i = 0; i < count; i++) binds.append(bindRow(Shard.t('oScene', { n: i + 1 }), set.scenes[i]));
}

function onState(v) {
  obs = v && v.connectorStatus && v.connectorStatus.obs === 'connected' ? (v.connectors && v.connectors.obs) || {} : null;
  render();
}

LS.ready(() => {
  LS.settings((s) => { settings = s || {}; set = pick(settings.keys); render(); renderBinds(); });
  Shard.actions().then((a) => { actions = a || {}; render(); });
  Shard.onActions((a) => { actions = a || {}; render(); });
  Shard.state().then(onState);
  Shard.onState(onState);
});
