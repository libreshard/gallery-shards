# Changelog

All notable changes are listed here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/).

## [Unreleased]

## [5.1.0] - 2026-12-24

For LibreShard 0.8.0, like 5.0.2. **Load the control profile again** (see the README): it binds the
new Refuel mode button to Right Ctrl + F8.

### Added

- Three tabs for the game's operator modes: **Quantum** (the quantum travel instrument with Engage
  quantum, NAV mode and the star map), **Scanning** (the scanner, targeting and pins) and
  **Refuel** (refuel mode, docking and targeting). With Game Telemetry the tab follows the operator
  mode into them, and Refuel appears in the side bar once the ship has used that mode, like Mining
  and Salvage.
- A **Refuel** button among the operator modes.

### Changed

- The operator mode buttons dim when the master mode doesn't have them (tried in the game): Flight
  and Quantum in SCM, like Flight already did, and Guns and Missiles in NAV. To fight from NAV,
  tap SCM: the game enters guns mode by itself.
- Full view: the tabs are a little tighter so all ten fit on screens 1024 px wide or more, and the
  active one stays in sight when they don't.

## [5.0.2] - 2026-12-23

For LibreShard 0.8.0, like 5.0.1. **Load the control profile again** (see the README): SC 5.0 moved
the door actions, so the old profile's door bindings no longer work. The update asks for one more
permission, the mouse, for five buttons.

### Fixed

Found with the game (5.0.205) and the Star Citizen connector 1.1.0:

- **Engage quantum** opened the mobiGlas, and **Next mode**, **Launch** (missiles), **Fire laser**
  and **Power +** (mining) did nothing or pressed something else. The game has one keyboard-and-mouse
  input per action: it kept their default mouse input, dropped the profile's key, and read the key's
  combo as the bare key (Right Ctrl + F11 as F11, which opens the mobiGlas). These five buttons now
  send that mouse input (left button, middle button, wheel up) with LibreShard's mouse, and the
  profile no longer binds them. With Game Telemetry, Engage quantum (now a tap) and Next mode run
  through the connector, and Engage quantum, Launch, Fire laser and Power + only work in their
  operator mode (quantum, missiles, mining): in any other, a left click could fire the guns. Without
  Game Telemetry they always work.
- The door buttons (open, close, lock, unlock) and port lock: SC 5.0 moved those actions to the
  seat's controls, so the profile's bindings for them were dropped. The profile binds them there now.
- **Mining mode** and **Salvage mode** pressed M, which in SC 5.0 cycles the industrial and refuel
  modes instead. They now set the mode, like the Operator mode buttons, with Game Telemetry or the
  profile's keys.
- The pilot panel's altitude: far from any surface (in space, in quantum travel) the game's radar
  altitude is huge. Above 10 km the panel now shows the altitude, in km once it's 100 km or more,
  and the ship status leaves the radar altitude out.

### Added

- Docking: the button says that docking with a ship (refueling, snubs) needs it targeted first.

## [5.0.1] - 2026-12-23

For LibreShard 0.8.0, like 5.0.0. The control profile and the keys are the same.

### Fixed

Found with the game (5.0) and the Star Citizen connector 1.1.0:

- Sitting down in a ship no longer shows every tab in the side bar for a few seconds, and getting
  up no longer does either. The game sends the seat a few seconds before the ship, and drops the
  ship a few seconds before the seat. Meanwhile the MFD now keeps the tab and the side bar it had.
- In a vehicle the game sends nothing about, such as the Ursa, the MFD stayed on On foot with
  every tab. Now, after 10 seconds seated without a vehicle, it switches to Vehicle.

## [5.0.0] - 2026-12-23

For LibreShard 0.8.0, like 4.0.x. Game Telemetry needs LibreShard 0.8.1 and the Star Citizen
connector; the vitals, contract and armament panels need connector 1.1.0, which needs LibreShard
0.8.2. The control profile and the keys are the same: there's no need to import it again.

### Added

- **Cockpit mode**, in place of the minimal mode. Each tab is a set of panels, and the screen
  shows as many side by side as its shape fits: 2 on a tablet, 3 on a 16:9 monitor, 4 on a 32:9
  strip, 5 at 4:1 and 1 on a phone, where you swipe from one to the next. A new install opens in
  the Cockpit, and a saved minimal mode opens as the Cockpit too.
  - A side bar holds the tabs for what you're doing now. **ALL** opens every tab, **Follow the
    game**, **Arrange panels**, the full view with all the buttons, the theme and the settings.
  - Swipe sideways with two fingers to change tab, even from a held button such as push to talk.
  - Tap a panel's title to put another panel in that slot. **Arrange panels** lets you drag panels
    between slots and the reserve, pin one to every tab and choose how many show at once. What you
    arrange is saved for each screen shape, so the tablet and a wide strip keep their own layouts.
- **Buttons show their state up front.** With the game connected, a button whose state the
  connector knows shows its name small and its state big: ON or OFF, DOWN, UP or MOVING, NAV,
  DECOUPLED in amber, each shield face's percentage, decoys and noise left. A lit button has a full
  border and a stronger glow, and an off one is dimmed.
- **Drawn instruments** in the telemetry panels, our own drawings that grow with the panel:
  - pilot: heading tape, speedometer (SCM and NAV scales), altitude above the ground, vertical
    speed, G and boost;
  - shields: the four faces around an outline of your ship, with hull and total;
  - quantum travel: spool ring, destination, distance, time left, hydrogen and quantum fuel;
  - warnings: master caution and the ship's ten warning lights, with the countermeasures;
  - ship status, armament (which guns are ready), vitals (health, oxygen, food and water in rings,
    pulse, body and outside temperature, gravity) and the contract with its countdown.

  Without the game they show dashes and keep their size, so the buttons don't move. With reduced
  motion turned on in the system, nothing pulses or blinks. Without Game Telemetry, each tab has
  panels with only buttons.
- **Your ship's outline** in the shields panel: every ship and vehicle in the game has its own
  sketch, a few straight lines drawn from the community's top views, without game artwork.
- **Colors of your ship** (setting, on by default): in a ship, the theme changes to its maker's.
  On foot, or in a ship whose maker has no theme here, it shows the theme you chose. Picking a
  maker by hand in a ship keeps it until you leave that ship.

### Changed

- With **Follow the game** off, the side bar shows every tab, since you change them by hand.
- Readouts put their name and value on one line ("BOOST 100 %").

### Removed

- The minimal mode: the Cockpit replaces it.
## [4.0.1] - 2026-12-22

For LibreShard 0.8.0, like 4.0.0. The control profile is the same.

### Fixed

- When the MFD shows four columns, the Ship Status box was wider than its screen and its right
  edge was cut off (the bars' percentages, the shield faces and the ship's maker). There, its
  instruments now go two per row.

### Changed

- With Game Telemetry, **FLIGHT** (operator mode) is dimmed while the ship is in SCM: the game
  only has flight mode in NAV, and in SCM it ignores the button. It can still be tapped. The
  operator mode screen says so too.
- The settings say again that buttons through Game Telemetry work with the game in the
  background, now that it's been tried with the game.

## [4.0.0] - 2026-12-21

For LibreShard 0.8.0. Game Telemetry needs LibreShard 0.8.1 and the Star Citizen connector. The
control profile is the same: there's no need to import it again.

### Added

- **Game Telemetry, through the Star Citizen connector (optional).** With the game 5.0's own
  telemetry and the [Star Citizen connector](https://github.com/libreshard/sc-connector) for
  LibreShard, the MFD shows your ship's state:
  - Buttons light up while their system is on: lights, landing gear, power, doors, flight assists,
    master mode, operator mode, gimbals and more.
  - A **Ship Status** screen with speed, altitude, heading, G, hull, shields by face, fuel, boost and
    the ship's warning lights. It's at the top of the Flight, Combat and Vehicle tabs and at the end
    of Mining and Salvage, and only appears once the game has connected.
  - Countermeasures left on the decoy and noise buttons, and the quantum drive's state, spool, ETA
    and destination under its button.
- **Buttons without key bindings:** while the connector is connected, 57 buttons go to the game
  through it and show **TLM** instead of their key. Held buttons, firing, targeting and missiles keep
  their keys. Each of these buttons is an action that can be changed in the shard's **Actions** on
  the PC.
- **The tab follows the game:** it switches to Flight, Combat, Vehicle or On foot when you sit down,
  stand up or change operator mode. A tab picked by hand stays until that changes.
- A **TLM** light in the top bar, and a Game Telemetry section in the settings with the connection's
  state and switches for **Buttons through Game Telemetry** and **Follow the game**.

### Changed

- Needs LibreShard 0.8.0. Without the connector, or while the game is closed, every button presses
  the same keys as before.

## [3.3.0] - 2026-12-15

For LibreShard 0.1.0 (0.5.0 to install it from the gallery). The control profile is the same:
there's no need to import it again.

### Added

- Its category (Games) in its manifest: in LibreShard 0.6 the tablet's menu can filter by it and
  the shard's card on the PC shows it.

### Changed

- It follows LibreShard 0.6's floating button to whichever corner you put it in, and makes room for
  the larger button: the top bar keeps that corner clear, and with the button at the bottom it
  moves to the bottom of the screen, along with the loading screen's corner mark. With an earlier
  LibreShard it looks as before.

## [3.2.0] - 2026-11-18

For LibreShard 0.1.0 (0.5.0 to install it from the gallery). Nothing changes on the tablet, and the
control profile is the same: there's no need to import it again.

### Changed

- The SC MFD now lives with the other shards of the LibreShard project, in
  [libreshard/gallery-shards](https://github.com/libreshard/gallery-shards/tree/main/sc-mfd), and
  its author is "LibreShard". If you installed it from the gallery, LibreShard keeps telling you
  about new versions. If you installed it from a file, install this version once from the gallery
  (**Shards → Explore the gallery**) to get those notices again: your settings stay.
- The manifest has its license (Apache-2.0) and the address of its folder, shown on the shard's card.

## [3.1.0] - 2026-11-13

For LibreShard 0.1.0. The control profile hasn't changed: there's no need to import it again.

### Added

- A loading screen in the style of the game's HUD: it shows from the first moment, with the real
  progress (interface, icons, profile, each page) and the saved maker's color, and fades out when
  everything is ready. Buttons can't be pressed by accident while it's up.

### Changed

- Faster start: the big stylesheets no longer block the first paint, the saved settings are read
  before the pages are built, and each page is built once instead of twice. No more flash of the
  default theme.
- Switching tabs is instant: every tab is laid out once and kept (each one now scrolls on its own),
  instead of being laid out again on every switch. The maker picker and the settings are prepared
  behind the loading screen, so they open at once the first time too.

## [3.0.0] - 2026-11-03

First public release, for LibreShard 0.1.0.

### Changed

- Renamed for LibreShard: the control profile is now `LibreShard_MFD.xml` ("LibreShard MFD" in the
  game). Its bindings are the same as before; import the new profile once.
- Renamed to SC MFD, with the id `sc-mfd`: it installs as a new shard, next to older copies.
- The interface is in English and Spanish.
- New icon set drawn for this shard, and themes shown as color swatches with a three-letter code.

### Removed

- All material from the game's official fan kit (maker logos, the wallpaper) and the third-party icon
  pack: they can't be redistributed. The background is now drawn with CSS.

[Unreleased]: https://github.com/libreshard/gallery-shards/compare/sc-mfd-v5.1.0...HEAD
[5.1.0]: https://github.com/libreshard/gallery-shards/compare/sc-mfd-v5.0.2...sc-mfd-v5.1.0
[5.0.2]: https://github.com/libreshard/gallery-shards/compare/sc-mfd-v5.0.1...sc-mfd-v5.0.2
[5.0.1]: https://github.com/libreshard/gallery-shards/compare/sc-mfd-v5.0.0...sc-mfd-v5.0.1
[5.0.0]: https://github.com/libreshard/gallery-shards/compare/sc-mfd-v4.0.1...sc-mfd-v5.0.0
[4.0.1]: https://github.com/libreshard/gallery-shards/compare/sc-mfd-v4.0.0...sc-mfd-v4.0.1
[4.0.0]: https://github.com/libreshard/gallery-shards/compare/sc-mfd-v3.3.0...sc-mfd-v4.0.0
[3.3.0]: https://github.com/libreshard/gallery-shards/compare/sc-mfd-v3.2.0...sc-mfd-v3.3.0
[3.2.0]: https://github.com/libreshard/gallery-shards/releases/tag/sc-mfd-v3.2.0
[3.1.0]: https://github.com/libreshard/libreshard-sc-mfd/compare/v3.0.0...v3.1.0
[3.0.0]: https://github.com/libreshard/libreshard-sc-mfd/releases/tag/v3.0.0
