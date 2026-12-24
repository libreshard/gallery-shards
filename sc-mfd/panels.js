// SPDX-License-Identifier: Apache-2.0
// Cockpit mode: the panels and which ones each tab has (cockpit.js lays them out).
//
// A panel is a small, nearly square MFD. It defines no keys of its own: each button points to one in
// layout.js as 'SCREEN::LABEL' in the panel's `mode` (a tab id), so keys, actions, hold and guard are
// always the same as in the full view, and the manifest and the profile don't change. If you rename a
// button in layout.js, run `node tools/check-panels.js` to see which references broke.
//
// Buttons fill a grid of `cols` columns in reading order; every row gets the same height, so the
// panel fills its slot. Each button:
//
//   b(ref, w?, h?, shape?, changes?)   w × h cells (1 × 1 by default); changes: { l: 'shorter label', i: icon }
//   null                               an empty cell
//
// Shapes (style.css, .shape-*): bevel (cut corners, the default), oct, hex, pill, orb, up, down,
// left, right. Arrows are for "more/less" and directions; orb is always a circle, for nearly square spots.
//
// A telemetry panel also has `inst`, one of instruments.js, drawn above its buttons; `split` is the
// share of the panel's height the buttons take (they may have none). These panels only appear once
// the game has connected (each tab's `tlm` list below).
//
// A panel id is saved in the user's arrangement: never rename one, add a new one instead.

(function () {
const b = (ref, w = 1, h = 1, s = 'bevel', over) => ({ ref, w, h, s, over });

const EMOTES = ['WAVE', 'SALUTE', 'GREET', 'BOW', 'AGREE', 'DISAGREE', 'POINT', 'COME', 'WAIT', 'CHEER',
  'CLAP', 'LAUGH', 'DANCE', 'FLEX', 'SIT', 'SLEEP', 'AT EASE', 'ATTENTION', 'CONFIRM LAUNCH', 'WHISTLE'];
const EMOTES_2 = ['TAUNT', 'GLOAT', 'THREATEN', 'RUDE', 'ANGRY', 'CRY', 'FAILURE', 'BORED', 'BLAH', 'GASP',
  'FLIRT', 'CHICKEN', 'BURP', 'SMELL'];

window.MFD_PANELS = {
  panels: {
    /* ------------------------------------------------ TELEMETRY (instruments.js) */
    pilot: {
      code: 'FLT', title: 'PILOT', mode: 'flight', inst: 'pilot', cols: 4, split: 0.24,
      items: [
        b('FLIGHT MODES::MASTER MODE', 1, 1, 'bevel', { l: 'MODE' }), b('FLIGHT MODES::COUPLED'),
        b('FLIGHT MODES::CRUISE'), b('FLIGHT MODES::SPEED LIMITER', 1, 1, 'bevel', { l: 'LIMITER' }),
      ],
    },
    'shield-status': {
      code: 'SHD', title: 'SHIELDS', mode: 'combat', inst: 'shields', cols: 4, split: 0.34,
      items: [
        b('SHIELDS::FRONT', 1, 1, 'up'), b('SHIELDS::LEFT', 1, 1, 'left'), b('SHIELDS::RIGHT', 1, 1, 'right'), b('SHIELDS::BACK', 1, 1, 'down'),
        b('SHIELDS::TOP'), b('SHIELDS::RESET', 2, 1, 'pill'), b('SHIELDS::BOTTOM'),
      ],
    },
    nav: {
      code: 'QT', title: 'NAV / QUANTUM', mode: 'flight', inst: 'nav', cols: 3, split: 0.24,
      items: [b('QUANTUM::ENGAGE QUANTUM', 2, 1, 'hex'), b('FLIGHT MODES::NAV', 1, 1, 'pill')],
    },
    warn: {
      code: 'MC', title: 'WARNINGS', mode: 'combat', inst: 'warn', cols: 3, split: 0.24,
      items: [b('COUNTERMEASURES::DECOY'), b('COUNTERMEASURES::NOISE'), b('COUNTERMEASURES::PANIC DECOY', 1, 1, 'bevel', { l: 'PANIC' })],
    },
    status: {
      code: 'STS', title: 'SHIP STATUS', mode: 'flight', inst: 'status', cols: 2, split: 0.22,
      items: [b('SYSTEMS::FLIGHT READY'), b('POWER::POWER ALL')],
    },
    armament: {
      code: 'ARM', title: 'ARMAMENT', mode: 'combat', inst: 'armament', cols: 3, split: 0.24,
      items: [b('WEAPONS::GUNS MODE', 1, 1, 'bevel', { l: 'GUNS' }), b('WEAPONS::GIMBAL LOCK', 1, 1, 'bevel', { l: 'GIMBAL' }), b('WEAPONS::STAGGERED FIRE', 1, 1, 'bevel', { l: 'STAGGER' })],
    },
    vitals: { code: 'BIO', title: 'VITALS', mode: 'fps', inst: 'vitals', items: [] },
    contract: {
      code: 'CTR', title: 'CONTRACT', mode: 'fps', inst: 'contract', cols: 2, split: 0.2,
      items: [b('HUD::MOBIGLAS'), b('HUD::MAP')],
    },

    /* ------------------------------------------------------------ FLIGHT */
    systems: {
      code: 'SYS', title: 'SYSTEMS', mode: 'flight', cols: 3,
      items: [
        b('SYSTEMS::FLIGHT READY', 3, 2, 'oct'),
        b('SYSTEMS::LIGHTS', 1, 1, 'orb'), b('SYSTEMS::NIGHT VISION'), b('SYSTEMS::PORT LOCK'),
        b('SYSTEMS::EXIT SEAT'), b('SYSTEMS::EJECT'), b('SYSTEMS::EMERGENCY EXIT'),
      ],
    },
    modes: {
      code: 'IFCS', title: 'FLIGHT MODES', mode: 'flight', cols: 3,
      items: [
        b('FLIGHT MODES::SCM', 1, 1, 'pill'), b('FLIGHT MODES::NAV', 1, 1, 'pill'), b('FLIGHT MODES::MASTER MODE'),
        b('FLIGHT MODES::COUPLED'), b('FLIGHT MODES::CRUISE'), b('FLIGHT MODES::SPEED LIMITER', 1, 1, 'bevel', { l: 'LIMITER' }),
        b('FLIGHT MODES::SPACEBRAKE', 2, 1, 'oct'), b('FLIGHT MODES::ESP'),
        b('FLIGHT MODES::G-SAFE'), b('FLIGHT MODES::TRANSFORM'), b('FLIGHT MODES::ACCEL. RESET'),
      ],
    },
    quantum: {
      code: 'QT', title: 'QUANTUM / LANDING', mode: 'flight', cols: 3,
      items: [
        b('QUANTUM::ENGAGE QUANTUM', 2, 2, 'hex'), b('LANDING / DOCKING::VTOL'),
        b('LANDING / DOCKING::REQUEST LANDING', 1, 1, 'bevel', { l: 'REQ. LAND' }),
        b('LANDING / DOCKING::LANDING GEAR', 2, 1, 'hex'), b('LANDING / DOCKING::DOCKING / CARGO', 1, 1, 'bevel', { l: 'DOCKING' }),
        b('LANDING / DOCKING::HAIL TARGET', 1, 1, 'bevel', { l: 'HAIL' }), b('LANDING / DOCKING::DOCKING CAM', 2, 1, 'pill'),
      ],
    },
    power: {
      code: 'PWR', title: 'POWER', mode: 'flight', cols: 4,
      items: [
        b('POWER::WEP +', 1, 1, 'up'), b('POWER::THR +', 1, 1, 'up'), b('POWER::SHD +', 1, 1, 'up'), b('POWER::POWER ALL'),
        b('POWER::WEAPONS'), b('POWER::THRUSTERS'), b('POWER::SHIELDS'), b('POWER::RESET DIST.', 1, 2, 'bevel', { l: 'RESET' }),
        b('POWER::WEP −', 1, 1, 'down'), b('POWER::THR −', 1, 1, 'down'), b('POWER::SHD −', 1, 1, 'down'),
      ],
    },
    scanner: {
      code: 'SCN', title: 'SCANNER', mode: 'flight', cols: 2,
      items: [
        b('SCANNER::SCAN MODE', 2, 1, 'pill'),
        b('SCANNER::PING'), b('SCANNER::SCAN', 1, 1, 'orb'),
        b('SCANNER::ANGLE +', 1, 1, 'up'), b('SCANNER::ANGLE −', 1, 1, 'down'),
      ],
    },
    doors: {
      code: 'DR', title: 'DOORS', mode: 'flight', cols: 2,
      items: [b('DOORS::OPEN'), b('DOORS::CLOSE'), b('DOORS::UNLOCK'), b('DOORS::LOCK')],
    },
    ops: {
      code: 'OPS', title: 'OPERATOR MODE', mode: 'flight', cols: 3,
      items: [
        b('OPERATOR MODE::FLIGHT'), b('OPERATOR MODE::GUNS'), b('OPERATOR MODE::MISSILES'),
        b('OPERATOR MODE::SCAN'), b('OPERATOR MODE::QUANTUM'), b('OPERATOR MODE::MINING'),
        b('OPERATOR MODE::SALVAGE'), b('OPERATOR MODE::REFUEL'), b('OPERATOR MODE::NEXT MODE', 1, 1, 'pill', { l: 'NEXT' }),
      ],
    },
    hud: {
      code: 'HUD', title: 'HUD / COMMS', mode: 'flight', cols: 3,
      items: [
        b('HUD / COMMS::MOBIGLAS'), b('HUD / COMMS::STARMAP'), b('HUD / COMMS::CAMERA'),
        b('HUD / COMMS::COMMS'), b('HUD / COMMS::CHAT'), b('HUD / COMMS::LOOK BEHIND'),
        b('HUD / COMMS::MFD PAGE ◀', 1, 1, 'left'), b('HUD / COMMS::MFD PAGE ▶', 1, 1, 'right'), b('HUD / COMMS::FREELOOK'),
      ],
    },

    /* ----------------------------------------------------------- QUANTUM */
    'qt-nav': {
      code: 'QT', title: 'QUANTUM TRAVEL', mode: 'quantum', inst: 'nav', cols: 4, split: 0.26,
      items: [b('QUANTUM::ENGAGE QUANTUM', 2, 1, 'hex'), b('FLIGHT MODES::NAV', 1, 1, 'pill'), b('HUD / COMMS::STARMAP')],
    },

    /* ---------------------------------------------------------- SCANNING */
    'scan-main': {
      code: 'SCN', title: 'SCANNING', mode: 'scanning', cols: 3,
      items: [
        b('SCANNER::SCAN MODE', 2, 1, 'pill'), b('SCANNER::PING'),
        b('SCANNER::SCAN', 2, 2, 'orb'), b('SCANNER::ANGLE +', 1, 1, 'up'), b('SCANNER::ANGLE −', 1, 1, 'down'),
      ],
    },

    /* ------------------------------------------------------------ REFUEL */
    refuel: {
      code: 'REF', title: 'REFUELING', mode: 'refuel', cols: 3,
      items: [
        b('REFUELING::REFUEL MODE', 3, 1, 'hex'),
        b('LANDING / DOCKING::DOCKING / CARGO', 2, 1, 'bevel', { l: 'DOCKING' }), b('LANDING / DOCKING::HAIL TARGET', 1, 1, 'bevel', { l: 'HAIL' }),
        b('LANDING / DOCKING::DOCKING CAM', 2, 1, 'pill'), b('TARGETING::FRIENDLIES', 1, 1, 'bevel', { l: 'FRIENDLY' }),
        b('TARGETING::CYCLE IN VIEW', 2, 1, 'bevel', { l: 'IN VIEW' }), b('TARGETING::UNLOCK'),
      ],
    },

    /* ------------------------------------------------------------ COMBAT */
    targeting: {
      code: 'TGT', title: 'TARGETING', mode: 'combat', cols: 3,
      items: [
        b('TARGETING::CYCLE IN VIEW', 2, 2, 'hex'), b('TARGETING::UNLOCK'), b('TARGETING::SUB-TARGET'),
        b('TARGETING::ATTACKERS'), b('TARGETING::HOSTILES'), b('TARGETING::FRIENDLIES'),
        b('TARGETING::ALL'), b('TARGETING::SUB RESET'), b('TARGETING::LOOK AHEAD'),
      ],
    },
    pins: {
      code: 'PIN', title: 'PINS', mode: 'combat', cols: 3,
      items: [
        b('PINS::LOCK 1'), b('PINS::LOCK 2'), b('PINS::LOCK 3'),
        b('PINS::PIN 1'), b('PINS::PIN 2'), b('PINS::PIN 3'),
        b('PINS::CLEAR PINS', 3, 1, 'pill'),
      ],
    },
    shields: {
      code: 'SHD', title: 'SHIELDS', mode: 'combat', cols: 3,
      items: [
        b('SHIELDS::TOP'), b('SHIELDS::FRONT', 1, 1, 'up'), null,
        b('SHIELDS::LEFT', 1, 1, 'left'), b('SHIELDS::RESET', 1, 1, 'orb'), b('SHIELDS::RIGHT', 1, 1, 'right'),
        b('SHIELDS::BOTTOM'), b('SHIELDS::BACK', 1, 1, 'down'), null,
      ],
    },
    countermeasures: {
      code: 'CM', title: 'COUNTERMEASURES', mode: 'combat', cols: 2,
      items: [
        b('COUNTERMEASURES::DECOY', 1, 1, 'orb'), b('COUNTERMEASURES::NOISE', 1, 1, 'orb'),
        b('COUNTERMEASURES::BURST +', 1, 1, 'up'), b('COUNTERMEASURES::BURST −', 1, 1, 'down'),
        b('COUNTERMEASURES::PANIC DECOY', 2, 1, 'pill'),
      ],
    },
    weapons: {
      code: 'WPN', title: 'WEAPONS', mode: 'combat', cols: 2,
      items: [
        b('WEAPONS::GUNS MODE'), b('WEAPONS::MISSILE MODE'),
        b('WEAPONS::GIMBAL LOCK'), b('WEAPONS::AIM MODE'),
        b('WEAPONS::STAGGERED FIRE', 2, 1, 'pill'),
      ],
    },
    missiles: {
      code: 'MSL', title: 'MISSILES', mode: 'combat', cols: 2,
      items: [
        b('MISSILES::LAUNCH', 2, 2, 'oct'),
        b('MISSILES::ARM +', 1, 1, 'up'), b('MISSILES::ARM −', 1, 1, 'down'),
        b('MISSILES::RESET ARMED'), b('MISSILES::BOMB IMPACT PT.'),
      ],
    },

    /* ------------------------------------------------------------ MINING */
    mining: {
      code: 'MIN', title: 'MINING OPERATOR', mode: 'mining', cols: 2,
      items: [
        b('MINING OPERATOR::MINING MODE', 2, 1, 'pill'),
        b('MINING OPERATOR::FIRE LASER', 2, 2, 'oct'),
        b('MINING OPERATOR::POWER +', 1, 1, 'up'), b('MINING OPERATOR::POWER −', 1, 1, 'down'),
        b('MINING OPERATOR::BEAM HIGH/LOW', 1, 1, 'bevel', { l: 'BEAM HI / LO' }), b('MINING OPERATOR::ACTIONS (PIT)'),
      ],
    },
    modules: {
      code: 'MOD', title: 'MODULES / CARGO', mode: 'mining', cols: 3,
      items: [
        b('MODULES::MODULE 1'), b('MODULES::MODULE 2'), b('MODULES::MODULE 3'),
        b('CARGO::JETTISON CARGO', 3, 1),
      ],
    },
    landing: {
      code: 'LND', title: 'LANDING', mode: 'mining', cols: 2,
      items: [
        b('LANDING::LANDING GEAR', 2, 2, 'hex'),
        b('LANDING::REQUEST LANDING', 1, 1, 'bevel', { l: 'REQ. LAND' }), b('LANDING::VTOL'),
      ],
    },

    /* ----------------------------------------------------------- SALVAGE */
    salvage: {
      code: 'SLV', title: 'SALVAGE OPERATOR', mode: 'salvage', cols: 2,
      items: [
        b('SALVAGE OPERATOR::SALVAGE MODE', 2, 1, 'pill'),
        b('SALVAGE OPERATOR::GIMBAL'), b('SALVAGE OPERATOR::GIMBAL RESET', 1, 1, 'bevel', { l: 'GIMBAL RST' }),
        b('SALVAGE OPERATOR::SPACING +', 1, 1, 'up'), b('SALVAGE OPERATOR::SPACING −', 1, 1, 'down'),
        b('CARGO::JETTISON CARGO', 2, 1),
      ],
    },
    fire: {
      code: 'FIRE', title: 'FIRE', mode: 'salvage', cols: 2,
      items: [
        b('FIRE::FOCUSED', 2, 1, 'hex'),
        b('FIRE::LEFT HEAD', 1, 1, 'left'), b('FIRE::RIGHT HEAD', 1, 1, 'right'),
        b('FIRE::FRACTURE', 1, 1, 'oct'), b('FIRE::DISINTEGRATE', 1, 1, 'oct'),
      ],
    },
    focus: {
      code: 'FOC', title: 'FOCUS / MODIFIERS', mode: 'salvage', cols: 2,
      items: [
        b('FOCUS::ALL HEADS', 2, 1, 'pill'),
        b('FOCUS::LEFT', 1, 1, 'bevel', { l: 'FOCUS LEFT' }), b('FOCUS::RIGHT', 1, 1, 'bevel', { l: 'FOCUS RIGHT' }),
        b('FOCUS::FRACTURE'), b('FOCUS::DISINTEGRATE'),
        b('MODIFIERS::CYCLE LEFT', 1, 1, 'left'), b('MODIFIERS::CYCLE RIGHT', 1, 1, 'right'),
      ],
    },

    /* ----------------------------------------------------------- ON FOOT */
    actions: {
      code: 'ACT', title: 'ACTIONS', mode: 'fps', cols: 3,
      items: [
        b('ACTIONS::INTERACT', 1, 1, 'orb'), b('ACTIONS::INVENTORY'), b('ACTIONS::FLASHLIGHT'),
        b('ACTIONS::HELMET'), b('ACTIONS::HELMET EQUIP'), b('ACTIONS::WIPE VISOR'),
        b('ACTIONS::CROUCH'), b('ACTIONS::PRONE'), b('ACTIONS::WALK'),
        b('ACTIONS::INNER THOUGHT'), b('ACTIONS::3RD PERSON'), b('ACTIONS::FREE VIEW'),
      ],
    },
    loadout: {
      code: 'EQP', title: 'LOADOUT', mode: 'fps', cols: 3,
      items: [
        b('LOADOUT::PRIMARY', 1, 1, 'oct'), b('LOADOUT::SECONDARY', 1, 1, 'oct'), b('LOADOUT::SIDEARM', 1, 1, 'oct', { i: 'guns' }),
        b('LOADOUT::CONSUMABLES'), b('LOADOUT::GADGET'), b('LOADOUT::THROWABLE'),
        b('LOADOUT::FISTS'), b('LOADOUT::MELEE'), b('LOADOUT::CUSTOMIZE'),
      ],
    },
    weapon: {
      code: 'WPN', title: 'WEAPON', mode: 'fps', cols: 2,
      items: [
        b('WEAPON::RELOAD', 2, 1, 'hex'),
        b('WEAPON::FIRE MODE'), b('WEAPON::STANCE'),
        b('WEAPON::ZEROING +', 1, 1, 'up'), b('WEAPON::ZEROING −', 1, 1, 'down'),
        b('WEAPON::UNDERBARREL'), b('WEAPON::INSPECT'),
        b('WEAPON::DROP', 2, 1),
      ],
    },
    emergency: {
      code: 'EMG', title: 'EMERGENCY / HUD', mode: 'fps', cols: 2,
      items: [
        b('EMERGENCY::RESCUE BEACON'), b('EMERGENCY::RESPAWN'),
        b('HUD::MOBIGLAS'), b('HUD::MAP'), b('HUD::COMMS'), b('HUD::CHAT'), b('HUD::ACCEPT'), b('HUD::DECLINE'),
      ],
    },

    /* ------------------------------------------------------------ SOCIAL */
    voice: {
      code: 'VOIP', title: 'VOICE', mode: 'social', cols: 2,
      items: [
        b('VOICE::PUSH TO TALK', 2, 2, 'hex'),
        b('VOICE::PROXIMITY PTT'), b('VOICE::HEAD TRACKING'),
        b('VOICE::COMMS', 1, 1, 'pill'), b('VOICE::CHAT', 1, 1, 'pill'),
      ],
    },
    gestures: {
      code: 'CS', title: 'COMBAT EMOTES', mode: 'social', cols: 3,
      items: [
        b('COMBAT EMOTES::YES'), b('COMBAT EMOTES::FORWARD', 1, 1, 'up'), b('COMBAT EMOTES::NO'),
        b('COMBAT EMOTES::LEFT', 1, 1, 'left'), b('COMBAT EMOTES::STOP', 1, 1, 'orb'), b('COMBAT EMOTES::RIGHT', 1, 1, 'right'),
      ],
    },
    emotes: {
      code: 'EMT', title: 'EMOTES', mode: 'social', cols: 4,
      items: EMOTES.map((l) => b('EMOTES::' + l, 1, 1, 'bevel', l === 'CONFIRM LAUNCH' ? { l: 'LAUNCH' } : undefined)),
    },
    emotes2: {
      code: 'EMT2', title: 'EMOTES 2', mode: 'social', cols: 4,
      items: EMOTES_2.map((l) => b('EMOTES 2::' + l)),
    },

    /* ----------------------------------------------------------- VEHICLE */
    vehicle: {
      code: 'SYS', title: 'VEHICLE SYSTEMS', mode: 'vehicle', cols: 2,
      items: [
        b('SYSTEMS::SYSTEMS READY', 2, 1, 'hex'),
        b('SYSTEMS::LIGHTS', 1, 1, 'orb'), b('SYSTEMS::EXIT', 1, 1, 'orb'),
        b('SYSTEMS::DOORS OPEN'), b('SYSTEMS::DOORS CLOSE'),
      ],
    },
    driving: {
      code: 'DRV', title: 'DRIVING', mode: 'vehicle', cols: 1,
      items: [b('DRIVING::HORN', 1, 1, 'pill'), b('DRIVING::BRAKE', 1, 2, 'oct'), b('DRIVING::AUTO-BRAKE', 1, 1, 'pill')],
    },
    'vehicle-weapons': {
      code: 'WPN', title: 'VEHICLE WEAPONS', mode: 'vehicle', cols: 2,
      items: [
        b('WEAPONS::GIMBAL LOCK', 2, 1, 'hex'),
        b('WEAPONS::AIM MODE'), b('WEAPONS::SCAN MODE'),
        b('WEAPONS::CAMERA', 2, 1, 'pill'),
      ],
    },
  },

  // Each tab of layout.js: its short name and icon for the rail, and its panels in order (the first
  // ones are what a tablet or a monitor shows at first). `keys` is what it shows before the game has
  // ever connected; `tlm` (when there is one) from then on, for good. SOCIAL has no telemetry.
  tabs: {
    flight: {
      short: 'FLT', icon: 'flight',
      keys: ['systems', 'modes', 'quantum', 'power', 'shields', 'scanner', 'doors', 'ops', 'hud'],
      tlm: ['systems', 'pilot', 'shield-status', 'nav', 'power', 'warn', 'modes', 'quantum', 'status', 'scanner', 'doors', 'ops', 'hud'],
    },
    quantum: {
      short: 'QT', icon: 'quantum',
      keys: ['quantum', 'modes', 'hud', 'power', 'ops'],
      tlm: ['qt-nav', 'pilot', 'status', 'quantum', 'modes', 'hud', 'power', 'ops'],
    },
    scanning: {
      short: 'SCN', icon: 'scan',
      keys: ['scan-main', 'targeting', 'pins', 'power', 'hud', 'ops'],
      tlm: ['scan-main', 'pilot', 'targeting', 'shield-status', 'status', 'pins', 'power', 'warn', 'hud', 'ops'],
    },
    combat: {
      short: 'CBT', icon: 'guns',
      keys: ['targeting', 'shields', 'power', 'countermeasures', 'weapons', 'missiles', 'pins', 'scanner'],
      tlm: ['shield-status', 'warn', 'targeting', 'power', 'armament', 'countermeasures', 'missiles', 'weapons', 'pins', 'scanner', 'pilot'],
    },
    mining: {
      short: 'MIN', icon: 'module',
      keys: ['mining', 'modules', 'scanner', 'power', 'landing'],
      tlm: ['mining', 'status', 'modules', 'scanner', 'power', 'landing', 'warn'],
    },
    salvage: {
      short: 'SLV', icon: 'salvage',
      keys: ['salvage', 'fire', 'focus', 'scanner', 'power', 'landing'],
      tlm: ['salvage', 'fire', 'status', 'focus', 'scanner', 'power', 'landing', 'warn'],
    },
    refuel: {
      short: 'REF', icon: 'fuel',
      keys: ['refuel', 'targeting', 'power', 'landing'],
      tlm: ['refuel', 'status', 'pilot', 'targeting', 'power', 'landing', 'warn'],
    },
    fps: {
      short: 'FOOT', icon: 'exit',
      keys: ['actions', 'loadout', 'weapon', 'emergency'],
      tlm: ['vitals', 'contract', 'actions', 'loadout', 'weapon', 'emergency'],
    },
    social: { short: 'SOC', icon: 'ping', keys: ['voice', 'gestures', 'emotes', 'emotes2'] },
    vehicle: {
      short: 'VEH', icon: 'lights',
      keys: ['vehicle', 'driving', 'vehicle-weapons'],
      tlm: ['vehicle', 'pilot', 'driving', 'vehicle-weapons', 'status'],
    },
  },
};
})();
