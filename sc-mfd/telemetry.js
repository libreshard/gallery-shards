// SPDX-License-Identifier: Apache-2.0
// Star Citizen's Game Telemetry, through LibreShard's Star Citizen connector (id "star-citizen",
// LibreShard 0.8.1): what the MFD shows from it and which buttons it can run.
//
// Without the connector, or with it off, the MFD works as always: keys, and the LibreShard MFD
// profile. With it connected:
//  - A tap button whose game action the connector offers runs through it (window.MFD_TELEMETRY.actions):
//    no key binding needed, and it works with the game in the background. Hold buttons keep their
//    keys: the connector presses, it doesn't hold. The manifest has one action per entry,
//    "game.<the connector's action>" (tools/build-profile.js writes them), so the user approves them
//    once and can change them in LibreShard's Actions window.
//  - Buttons light up with the ship's state (lit), and some show a count (count).
//  - The tab follows what the player does (tabFor), unless the user turned that off.
// The telemetry only ever changes what the screen shows: it never presses anything (the Star
// Citizen Developer Terms forbid a gameplay action triggered by telemetry).
window.MFD_TELEMETRY = {
  connector: 'star-citizen',
  prefix: 'game.',

  // The game's action name (the part after the actionmap in layout.js) → [the connector's action, its label]
  actions: {
    v_flightready: ['ship.flight-ready', { en: 'Flight ready', es: 'Preparar para el vuelo', fr: 'Prêt au vol', pt: 'Pronto para voo' }],
    v_lights: ['lights.toggle', { en: 'Lights on/off', es: 'Encender/apagar luces', fr: 'Allumer/éteindre les phares', pt: 'Ligar/desligar luzes' }],
    v_light_amplification_toggle: ['night-vision.toggle', { en: 'Night vision on/off', es: 'Activar/desactivar visión nocturna', fr: 'Activer/désactiver la vision nocturne', pt: 'Ligar/desligar visão noturna' }],
    v_toggle_all_portlocks: ['ports.lock-toggle', { en: 'Lock/unlock ports', es: 'Bloquear/desbloquear puertos', fr: 'Verrouiller/déverrouiller les ports', pt: 'Trancar/destrancar portas de componentes' }],
    v_master_mode_set_scm: ['master-mode.scm', { en: 'SCM mode', es: 'Modo SCM', fr: 'Mode SCM', pt: 'Modo SCM' }],
    v_master_mode_set_nav: ['master-mode.nav', { en: 'NAV mode', es: 'Modo NAV', fr: 'Mode NAV', pt: 'Modo NAV' }],
    v_ifcs_vector_decoupling_toggle: ['flight.decoupled-toggle', { en: 'Coupled/decoupled', es: 'Acoplado/desacoplado', fr: 'Couplé/découplé', pt: 'Acoplado/desacoplado' }],
    v_ifcs_throttle_swap_mode: ['flight.throttle-mode', { en: 'Switch throttle mode', es: 'Cambiar modo de acelerador', fr: 'Changer le mode des gaz', pt: 'Alternar modo do acelerador' }],
    v_ifcs_speed_limiter_toggle: ['flight.speed-limiter-toggle', { en: 'Speed limiter on/off', es: 'Activar/desactivar limitador', fr: 'Activer/désactiver le limiteur', pt: 'Ligar/desligar limitador' }],
    v_ifcs_toggle_esp: ['flight.esp-toggle', { en: 'ESP on/off', es: 'Activar/desactivar ESP', fr: 'Activer/désactiver l\'ESP', pt: 'Ligar/desligar ESP' }],
    v_ifcs_toggle_gforce_safety: ['flight.gsafe-toggle', { en: 'G-Safe on/off', es: 'Activar/desactivar G-Safe', fr: 'Activer/désactiver le G-Safe', pt: 'Ligar/desligar G-Safe' }],
    v_transform_cycle: ['transform.cycle', { en: 'Transform', es: 'Transformar', fr: 'Transformer', pt: 'Transformar' }],
    v_ifcs_reset_gmeter_max: ['flight.gmeter-reset', { en: 'Reset G-meter peak', es: 'Reiniciar pico de G', fr: 'Réinitialiser le pic de G', pt: 'Zerar pico de G' }],
    v_toggle_qdrive_engagement: ['quantum.engage', { en: 'Engage quantum drive', es: 'Activar el motor cuántico', fr: 'Engager le moteur quantique', pt: 'Acionar o motor quântico' }],
    v_atc_request: ['comms.atc', { en: 'Request landing', es: 'Pedir aterrizaje', fr: 'Demander l\'atterrissage', pt: 'Pedir pouso' }],
    v_vtol_toggle: ['vtol.toggle', { en: 'VTOL on/off', es: 'Activar/desactivar VTOL', fr: 'Activer/désactiver le VTOL', pt: 'Ligar/desligar VTOL' }],
    v_toggle_docking_request: ['comms.docking', { en: 'Request docking', es: 'Pedir atraque', fr: 'Demander l\'amarrage', pt: 'Pedir acoplamento' }],
    v_target_hail: ['comms.hail', { en: 'Hail target', es: 'Llamar al objetivo', fr: 'Héler la cible', pt: 'Chamar o alvo' }],
    v_power_toggle_weapons: ['power.weapons-toggle', { en: 'Weapons power on/off', es: 'Energía de armas sí/no', fr: 'Alimentation armes oui/non', pt: 'Energia das armas sim/não' }],
    v_power_toggle_thrusters: ['power.engines-toggle', { en: 'Engines power on/off', es: 'Energía de motores sí/no', fr: 'Alimentation moteurs oui/non', pt: 'Energia dos motores sim/não' }],
    v_power_toggle_shields: ['power.shields-toggle', { en: 'Shields power on/off', es: 'Energía de escudos sí/no', fr: 'Alimentation boucliers oui/non', pt: 'Energia dos escudos sim/não' }],
    v_power_toggle: ['power.toggle', { en: 'Power on/off', es: 'Encender/apagar energía', fr: 'Allumer/éteindre l\'alimentation', pt: 'Ligar/desligar energia' }],
    v_open_all_doors: ['doors.open', { en: 'Open doors', es: 'Abrir puertas', fr: 'Ouvrir les portes', pt: 'Abrir portas' }],
    v_close_all_doors: ['doors.close', { en: 'Close doors', es: 'Cerrar puertas', fr: 'Fermer les portes', pt: 'Fechar portas' }],
    v_unlock_all_doors: ['doors.unlock', { en: 'Unlock doors', es: 'Desbloquear puertas', fr: 'Déverrouiller les portes', pt: 'Destrancar portas' }],
    v_lock_all_doors: ['doors.lock', { en: 'Lock doors', es: 'Bloquear puertas', fr: 'Verrouiller les portes', pt: 'Trancar portas' }],
    v_inc_scan_focus_level: ['scan.focus-up', { en: 'Scan focus up', es: 'Aumentar foco de escaneo', fr: 'Augmenter la focale du scan', pt: 'Aumentar foco da varredura' }],
    v_dec_scan_focus_level: ['scan.focus-down', { en: 'Scan focus down', es: 'Reducir foco de escaneo', fr: 'Réduire la focale du scan', pt: 'Diminuir foco da varredura' }],
    v_set_flight_mode: ['mode.flight', { en: 'Flight mode', es: 'Modo vuelo', fr: 'Mode vol', pt: 'Modo voo' }],
    v_set_guns_mode: ['mode.guns', { en: 'Guns mode', es: 'Modo armas', fr: 'Mode armes', pt: 'Modo armas' }],
    v_set_scan_mode: ['mode.scan', { en: 'Scan mode', es: 'Modo escaneo', fr: 'Mode scan', pt: 'Modo varredura' }],
    v_set_quantum_mode: ['mode.quantum', { en: 'Quantum mode', es: 'Modo cuántico', fr: 'Mode quantique', pt: 'Modo quântico' }],
    v_set_mining_mode: ['mode.mining', { en: 'Mining mode', es: 'Modo minería', fr: 'Mode minage', pt: 'Modo mineração' }],
    v_set_salvage_mode: ['mode.salvage', { en: 'Salvage mode', es: 'Modo rescate', fr: 'Mode récupération', pt: 'Modo salvamento' }],
    v_set_refuel_mode: ['mode.refuel', { en: 'Refuel mode', es: 'Modo repostaje', fr: 'Mode ravitaillement', pt: 'Modo reabastecimento' }],
    v_operator_mode_cycle_forward: ['mode.next', { en: 'Next operator mode', es: 'Siguiente modo de operador', fr: 'Mode opérateur suivant', pt: 'Próximo modo de operador' }],
    mobiglas: ['player.mobiglas', { en: 'mobiGlas', es: 'mobiGlas', fr: 'mobiGlas', pt: 'mobiGlas' }],
    v_starmap: ['player.starmap', { en: 'Star map', es: 'Mapa estelar', fr: 'Carte stellaire', pt: 'Mapa estelar' }],
    v_weapon_gimbals_state_toggle: ['weapons.gimbals-toggle', { en: 'Lock/unlock gimbals', es: 'Bloquear/desbloquear cardanes', fr: 'Verrouiller/déverrouiller les cardans', pt: 'Travar/destravar cardans' }],
    v_weapon_staggered_fire_toggle: ['weapons.staggered-toggle', { en: 'Staggered fire on/off', es: 'Disparo escalonado sí/no', fr: 'Tir échelonné oui/non', pt: 'Disparo escalonado sim/não' }],
    v_mining_use_permanent_modifier: ['mining.permanent-modifier', { en: 'Permanent modifier', es: 'Modificador permanente', fr: 'Modificateur permanent', pt: 'Modificador permanente' }],
    v_mining_use_consumable1: ['mining.module-1', { en: 'Module 1', es: 'Módulo 1', fr: 'Module 1', pt: 'Módulo 1' }],
    v_mining_use_consumable2: ['mining.module-2', { en: 'Module 2', es: 'Módulo 2', fr: 'Module 2', pt: 'Módulo 2' }],
    v_mining_use_consumable3: ['mining.module-3', { en: 'Module 3', es: 'Módulo 3', fr: 'Module 3', pt: 'Módulo 3' }],
    v_jettison_volatile_cargo: ['mining.jettison', { en: 'Jettison volatile cargo', es: 'Soltar carga volátil', fr: 'Larguer la cargaison volatile', pt: 'Ejetar carga volátil' }],
    v_salvage_toggle_gimbal_mode: ['salvage.gimbal-mode', { en: 'Switch gimbal mode', es: 'Cambiar modo de cardán', fr: 'Changer le mode de cardan', pt: 'Alternar modo do cardan' }],
    v_salvage_reset_gimbal: ['salvage.gimbal-reset', { en: 'Reset gimbal', es: 'Centrar cardán', fr: 'Recentrer le cardan', pt: 'Centralizar cardan' }],
    v_salvage_increase_beam_spacing: ['salvage.spacing-up', { en: 'Wider beam spacing', es: 'Más separación de haces', fr: 'Écarter les faisceaux', pt: 'Afastar feixes' }],
    v_salvage_decrease_beam_spacing: ['salvage.spacing-down', { en: 'Narrower beam spacing', es: 'Menos separación de haces', fr: 'Rapprocher les faisceaux', pt: 'Aproximar feixes' }],
    v_salvage_focus_all_heads: ['salvage.focus-all', { en: 'Focus all heads', es: 'Enfocar todos los cabezales', fr: 'Viser avec toutes les têtes', pt: 'Focar todas as cabeças' }],
    v_salvage_focus_left: ['salvage.focus-left', { en: 'Focus left head', es: 'Enfocar cabezal izquierdo', fr: 'Viser avec la tête gauche', pt: 'Focar cabeça esquerda' }],
    v_salvage_focus_right: ['salvage.focus-right', { en: 'Focus right head', es: 'Enfocar cabezal derecho', fr: 'Viser avec la tête droite', pt: 'Focar cabeça direita' }],
    v_salvage_focus_fracture: ['salvage.focus-fracture', { en: 'Focus fracture head', es: 'Enfocar cabezal de fractura', fr: 'Viser avec la tête de fracture', pt: 'Focar cabeça de fratura' }],
    v_salvage_focus_disintegrate: ['salvage.focus-disintegrate', { en: 'Focus disintegration head', es: 'Enfocar cabezal de desintegración', fr: 'Viser avec la tête de désintégration', pt: 'Focar cabeça de desintegração' }],
    v_salvage_cycle_modifiers_left: ['salvage.modifier-left', { en: 'Next modifier (left)', es: 'Siguiente modificador (izquierdo)', fr: 'Modificateur suivant (gauche)', pt: 'Próximo modificador (esquerdo)' }],
    v_salvage_cycle_modifiers_right: ['salvage.modifier-right', { en: 'Next modifier (right)', es: 'Siguiente modificador (derecho)', fr: 'Modificateur suivant (droit)', pt: 'Próximo modificador (direito)' }],
    toggle_flashlight: ['player.flashlight', { en: 'Flashlight on/off', es: 'Encender/apagar linterna', fr: 'Allumer/éteindre la lampe', pt: 'Ligar/desligar lanterna' }],
    toggleEquipHelmet: ['player.helmet', { en: 'Helmet on/off', es: 'Ponerse/quitarse el casco', fr: 'Mettre/retirer le casque', pt: 'Colocar/tirar capacete' }],
    visor_wipe: ['player.visor-wipe', { en: 'Wipe visor', es: 'Limpiar visor', fr: 'Essuyer la visière', pt: 'Limpar viseira' }],
  },

  // The game's action name → when its button is lit, from the connector's state (s). Undefined while
  // the key has no value (on foot, say) leaves the button unlit.
  lit: {
    v_lights: (s) => s['ship.lights'],
    v_light_amplification_toggle: (s) => s['ship.night-vision'],
    v_master_mode_set_scm: (s) => s['ship.mode'] === 'scm',
    v_master_mode_set_nav: (s) => s['ship.mode'] === 'nav',
    v_ifcs_vector_decoupling_toggle: (s) => s['flight.coupled'],
    v_ifcs_throttle_swap_mode: (s) => s['flight.cruise'],
    v_ifcs_speed_limiter_toggle: (s) => s['flight.speed-limiter'],
    v_ifcs_toggle_esp: (s) => s['flight.esp'],
    v_ifcs_toggle_gforce_safety: (s) => s['flight.gsafe'],
    v_toggle_qdrive_engagement: (s) => s['quantum.state'] === 'aligning' || s['quantum.state'] === 'traveling',
    v_toggle_landing_system: (s) => s['ship.gear-down'],
    v_vtol_toggle: (s) => s['ship.vtol-on'],
    v_transform_cycle: (s) => s['ship.transform'] === 'deployed',
    v_power_toggle: (s) => s['power.ship'],
    v_power_toggle_weapons: (s) => s['power.weapons'],
    v_power_toggle_thrusters: (s) => s['power.engines'],
    v_power_toggle_shields: (s) => s['power.shields'],
    v_open_all_doors: (s) => s['ship.doors-open'],
    v_close_all_doors: (s) => s['ship.doors-open'] === false,
    v_lock_all_doors: (s) => s['ship.doors-locked'],
    v_unlock_all_doors: (s) => s['ship.doors-locked'] === false,
    v_set_flight_mode: (s) => s['player.mode'] === 'flight',
    v_set_guns_mode: (s) => s['player.mode'] === 'combat',
    v_set_missile_mode: (s) => s['player.mode'] === 'missile',
    v_set_scan_mode: (s) => s['player.mode'] === 'scanning',
    v_set_quantum_mode: (s) => s['player.mode'] === 'quantum',
    v_set_mining_mode: (s) => s['player.mode'] === 'mining',
    v_set_salvage_mode: (s) => s['player.mode'] === 'salvage',
    v_set_refuel_mode: (s) => s['player.mode'] === 'refuel',
    v_toggle_scan_mode: (s) => s['player.mode'] === 'scanning',
    v_weapon_gimbals_state_toggle: (s) => s['weapons.gimbals-locked'],
    v_weapon_staggered_fire_toggle: (s) => s['weapons.staggered'],
  },

  // The game's action name → when its button is dimmed (it still works): the game takes the action
  // but ignores it in that state. Tried in 5.0: NAV master mode has the flight, quantum and scan
  // modes, and SCM the guns, missiles and scan modes; in the other one the game answers OK and
  // keeps its mode. (Going from NAV to SCM enters guns mode, unless the player was scanning.)
  dim: {
    v_set_flight_mode: (s) => s['ship.mode'] === 'scm',
    v_set_quantum_mode: (s) => s['ship.mode'] === 'scm',
    v_set_guns_mode: (s) => s['ship.mode'] === 'nav',
    v_set_missile_mode: (s) => s['ship.mode'] === 'nav',
  },

  // The game's action name → what its tile shows big in the Cockpit panels: [text, tone], the tone
  // being 'on', 'off', 'warn', 'danger' or 'busy' (pulses: something is moving). Undefined while the
  // key has no value (on foot, say) leaves the tile with its name big, as without telemetry. The
  // texts are in English, like the game's own displays.
  state: (() => {
    const onOff = (v, yes = 'ON', no = 'OFF') => (typeof v === 'boolean' ? (v ? [yes, 'on'] : [no, 'off']) : undefined);
    // landing gear, VTOL and transformation: deployed, retracted, or on the way
    const deploy = (v, down, up) => {
      if (!v) return undefined;
      if (v === 'deployed') return [down, 'on'];
      if (v === 'retracted') return [up, 'off'];
      if (v === 'deploying' || v === 'retracting') return ['MOVING', 'busy'];
      return [v.toUpperCase(), 'warn'];
    };
    const percent = (v) => (typeof v === 'number' ? [Math.round(v) + '%', v < 25 ? 'danger' : v < 50 ? 'warn' : 'on'] : undefined);
    const left = (v) => (typeof v === 'number' ? [String(v), v === 0 ? 'danger' : v < 5 ? 'warn' : 'on'] : undefined);
    const QUANTUM = { traveling: ['TRAVELING', 'on'], aligning: ['ALIGNING', 'busy'], idle: ['IDLE', 'off'], off: ['OFF', 'off'] };
    return {
      v_flightready: (s) => onOff(s['power.ship'], 'READY'),
      v_power_toggle: (s) => onOff(s['power.ship']),
      v_lights: (s) => onOff(s['ship.lights']),
      v_light_amplification_toggle: (s) => onOff(s['ship.night-vision']),
      v_master_mode_cycle_long: (s) => (s['ship.mode'] ? [s['ship.mode'].toUpperCase(), s['ship.mode-spooled'] === false ? 'busy' : 'on'] : undefined),
      // decoupled is worth a glance: amber
      v_ifcs_vector_decoupling_toggle: (s) => (typeof s['flight.coupled'] === 'boolean' ? (s['flight.coupled'] ? ['COUPLED', 'on'] : ['DECOUPLED', 'warn']) : undefined),
      v_ifcs_throttle_swap_mode: (s) => onOff(s['flight.cruise']),
      v_ifcs_speed_limiter_toggle: (s) => onOff(s['flight.speed-limiter']),
      v_ifcs_toggle_esp: (s) => onOff(s['flight.esp']),
      v_ifcs_toggle_gforce_safety: (s) => onOff(s['flight.gsafe']),
      v_transform_cycle: (s) => deploy(s['ship.transform'], 'DEPLOYED', 'RETRACTED'),
      v_toggle_landing_system: (s) => deploy(s['ship.gear'], 'DOWN', 'UP'),
      v_vtol_toggle: (s) => deploy(s['ship.vtol'], 'ON', 'OFF'),
      v_toggle_qdrive_engagement: (s) => (s['quantum.state'] ? QUANTUM[s['quantum.state']] || [s['quantum.state'].toUpperCase(), 'warn'] : undefined),
      v_power_toggle_weapons: (s) => onOff(s['power.weapons']),
      v_power_toggle_thrusters: (s) => onOff(s['power.engines']),
      v_power_toggle_shields: (s) => onOff(s['power.shields']),
      v_shield_raise_level_forward: (s) => percent(s['shields.front']),
      v_shield_raise_level_back: (s) => percent(s['shields.back']),
      v_shield_raise_level_left: (s) => percent(s['shields.left']),
      v_shield_raise_level_right: (s) => percent(s['shields.right']),
      v_shield_reset_level: (s) => percent(s['shields.level']),
      v_weapon_gimbals_state_toggle: (s) => onOff(s['weapons.gimbals-locked'], 'LOCKED', 'GIMBALED'),
      v_weapon_staggered_fire_toggle: (s) => onOff(s['weapons.staggered']),
      v_weapon_countermeasure_decoy_launch: (s) => left(s['cm.decoys']),
      v_weapon_countermeasure_noise_launch: (s) => left(s['cm.noise']),
    };
  })(),

  // The game's action name → a number shown on its button
  count: {
    v_weapon_countermeasure_decoy_launch: (s) => s['cm.decoys'],
    v_weapon_countermeasure_noise_launch: (s) => s['cm.noise'],
  },

  // The radar altitude is the distance to the surface under the ship: in space or in quantum travel
  // it's huge and means nothing, so above this many meters the instruments leave it out
  aglMax: 10000,

  // The mouse buttons (layout.js mouse) for one operator mode (player.mode): with the game connected,
  // they're off in any other (a left click in combat mode fires the guns). Without the game they
  // always work.
  modeOnly: {
    v_toggle_qdrive_engagement: ['quantum'],
    v_weapon_toggle_launch_missile: ['missile'],
    v_toggle_mining_laser_fire: ['mining'],
    v_increase_mining_throttle: ['mining'],
  },

  // Where the player is, for the tab and the side bar: `s`, or the state to read that from. When you
  // sit down the game sends the seat a few seconds before the vehicle, and when you get up it drops
  // the vehicle a few seconds before the seat; some vehicles (the Ursa) never send one. So while
  // you're seated without a vehicle, the last place stays for `seatGrace` ms; after that it counts
  // as a ground vehicle. `mem` keeps what this needs between calls.
  seatGrace: 10000,
  place(s, mem, now) {
    const bare = s['game.state'] === 'in-game' && s['player.locomotion'] === 'seated' && !s['ship.present'];
    if (!bare) {
      mem.since = null;
      mem.last = s;
      return s;
    }
    if (mem.since == null) mem.since = now;
    if (now - mem.since < this.seatGrace) return mem.last || s;
    return { ...s, 'ship.present': true, 'ship.type': 'ground' };
  },

  // The tab for what the player is doing, or null to leave it: on foot, in a ground vehicle, or the
  // operator mode of a ship's seat
  tabFor(s) {
    if (s['game.state'] !== 'in-game') return null;
    const loco = s['player.locomotion'];
    if (loco === 'on-foot' || loco === 'eva') return 'fps';
    if (loco !== 'seated' || !s['ship.present']) return null;
    if (['ground', 'gravlev', 'boat'].includes(s['ship.type'])) return 'vehicle';
    const mode = s['player.mode'];
    if (mode === 'combat' || mode === 'missile' || mode === 'turret') return 'combat';
    const tab = { quantum: 'quantum', scanning: 'scanning', mining: 'mining', salvage: 'salvage', refuel: 'refuel' }[mode];
    return tab || 'flight';
  },
};
