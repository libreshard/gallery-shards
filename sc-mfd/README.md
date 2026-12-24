# SC MFD for LibreShard

<p align="center"><b>English</b> · <a href="README.es.md">Español</a></p>

A cockpit-style multi-function display for the space game SC (5.0) on your tablet: a
[LibreShard](https://github.com/libreshard/libreshard) shard with 200+ game actions across ten tabs
(flight, quantum, scanning, combat, mining, salvage, refuel, on foot, social and vehicles), styled
after the game's cockpit screens.

> Unofficial fan project, not affiliated with or endorsed by the Cloud Imperium group of companies.
> It contains no game artwork: see [NOTICE](NOTICE).

<p align="center">
  <img src="docs/images/cockpit.png" alt="Cockpit mode on a tablet: the Flight tab's systems and pilot panels, with the ship's state from Game Telemetry" width="720"><br>
  <img src="docs/images/strip.png" alt="Cockpit mode on a 32:9 strip: shields around the ship's outline, warnings, targeting and power, in Anvil's colors" width="860"><br>
  <img src="docs/images/phone.png" alt="Cockpit mode on a phone: the vitals panel on foot" width="200">
  <img src="docs/images/themes.png" alt="Color themes named after the game's ship makers" width="420">
  <img src="docs/images/full.png" alt="The full view: every section of the Flight tab" width="420">
</p>

## Features

- **Seven tabs** with the game's default keys: power distribution, shields, countermeasures, targeting,
  quantum, landing, doors, mining and salvage heads, loadout, emotes and more.
- **Cockpit mode:** each tab is a set of panels, and the screen shows as many side by side as fit:
  2 on a tablet, 3 on a monitor, 4 or 5 on a wide strip, 1 on a phone. Swipe sideways with two
  fingers to change tab. See [Cockpit mode](#cockpit-mode).
- **Full view:** every section of a tab at once, with all its buttons.
- **Hold and guard:** actions the game tells apart by tap or hold (auto-land, max power, panic
  decoy) are held while your finger stays on them. Dangerous ones (self destruct, eject, jettison
  cargo) need a first tap to arm.
- **Your layout:** arrange the Cockpit's panels and the full view's sections by dragging them, and
  pick a text size and a color theme named after a ship maker. Everything is saved on the tablet.
- **Only in the game:** LibreShard only presses its keys while the game is the app in front.
- **Game Telemetry (optional):** with the game's own telemetry, buttons show your ship's state, the
  Cockpit draws its instruments, the colors follow your ship's maker, and many buttons work without
  key bindings. See [Game Telemetry](#game-telemetry).
- English and Spanish.

## Requirements

- [LibreShard](https://github.com/libreshard/libreshard) 0.1.0 or newer (0.5.0 or newer to install it
  from the gallery), on Windows.
- The game (5.0) with its **default keybindings**. The buttons press the game's default keys; if
  you changed yours, edit `layout.js` (see [Customizing](#customizing)).
- For Game Telemetry, which is optional: the game 5.0 or newer, LibreShard 0.8.1 or newer and the
  [Star Citizen connector](https://github.com/libreshard/sc-connector). The vitals, contract and
  armament panels need the connector 1.1.0 or newer, which needs LibreShard 0.8.2 or newer.

## Install

1. In LibreShard, open **Shards → Explore the gallery** and install **SC MFD**. Or download
   `sc-mfd-<version>.libreshard` from this repository's
   [releases](https://github.com/libreshard/gallery-shards/releases?q=sc-mfd) and double-click it,
   or drag it onto the LibreShard window on your PC.
2. LibreShard shows a review with every key the shard may press (169), and the mouse, which five
   buttons use. Check it and install.

### Bind the actions that have no default key

Some actions (doors, shields by face, operator modes, emotes…) have no default key in the game. The
shard presses free combos for them (with **Right Ctrl** or **Right Alt**), and the included
**LibreShard MFD** control profile binds them in the game:

1. In LibreShard, open the shard's folder (**Shards → Open folder** on its card) and copy
   `LibreShard_MFD.xml` to `StarCitizen\LIVE\user\client\0\controls\mappings`.
2. In the game: **Options → Keybindings → Control Profiles → LibreShard MFD**.

The profile only adds those bindings; every other action keeps its default key. Five buttons
(Engage quantum, Next mode, Launch, Fire laser and Power +) send the game's default mouse input
instead, because a key in the profile would take its place. With Game Telemetry, the ones for one
operator mode turn off in the others, so their left click doesn't fire the guns. The shard's settings
(the gear in its top bar) repeat these steps. After a game update or a new version of the shard,
load the profile again: an update can reset bindings, and SC 5.0 moved some actions.

## Cockpit mode

The Cockpit is the view a new install opens in. Each tab (Flight, Combat, Mining…) is a list of
panels, like the screens of a real cockpit, and the screen shows the first ones that fit, chosen by
its shape rather than by the device:

| Screen | Panels at once |
|---|---|
| Phone, upright | 1, swipe to the next |
| Tablet (4:3, 16:10) | 2 |
| Monitor (16:9) | 3 |
| Wide strip (32:9) | 4 |
| 4:1 or wider | 5 |

- **The side bar** starts at LibreShard's floating button. With Game Telemetry it holds the tabs for
  what you're doing now (flying, mining, on foot…); without it, or with **Follow the game** off, it
  holds every tab. **ALL** opens every tab, **Follow the game**, **Arrange panels**, the full view,
  the theme and the settings.
- **Change tab** by swiping sideways with two fingers anywhere, even from a held button such as
  push to talk, which is let go as the swipe starts.
- **Swap a panel:** tap its title and pick another for that slot.
- **Arrange panels:** drag panels between the slots and the reserve below, pin one so it stays in
  every tab, and choose how many show at once in each tab. What you arrange is saved for each
  screen shape, so a tablet and a wide strip keep their own layouts.

Without Game Telemetry, each tab has panels with only buttons. Once the game has connected, the tabs
switch to the panels with instruments, and the shard remembers that.

## Game Telemetry

Since 5.0 the game can share your ship's state with tools on your PC (Game Telemetry). With the
[Star Citizen connector](https://github.com/libreshard/sc-connector) for LibreShard, the MFD uses it:

- **Buttons with their state:** lights, landing gear, power, doors, flight assists, master mode,
  operator mode, gimbals and more show their state big (ON or OFF, DOWN, NAV…) and light up while
  they're on. The decoy and noise buttons show the countermeasures left, and the shield buttons
  each face's charge.
- **Instruments** in the Cockpit, our own drawings that grow with the panel:
  - **Pilot:** heading, speed, altitude above the ground, vertical speed, G and boost.
  - **Shields:** each face around an outline of your ship, with hull and total. Every ship and
    vehicle in the game has its own outline, a few lines drawn from the community's top views.
  - **Quantum travel:** spool, destination, distance, time left and fuel.
  - **Warnings:** master caution and the ship's ten warning lights.
  - **Ship status**, **armament** (which guns are ready), **vitals** (health, oxygen, food, water,
    pulse, temperature and gravity) and the **contract** with its countdown.

  When the game isn't connected they show dashes and keep their size, so the buttons don't move.
  With reduced motion turned on in the system, nothing pulses or blinks.
- **Ship Status** in the full view: a screen at the top of the Flight, Combat and Vehicle tabs (and at
  the end of Mining and Salvage) with speed, altitude, heading, G, hull, shields by face, fuel,
  boost and the ship's warning lights, and the **quantum drive's** state under its button.
- **Colors of your ship:** in a ship, the theme changes to its maker's. On foot, or in a ship whose
  maker has no theme here, it shows the theme you chose. Picking a maker by hand in a ship keeps it
  until you leave that ship.
- **Buttons without key bindings:** over 60 buttons (lights, doors, gear, power, modes, mining and
  salvage heads…) go to the game through the connector and show **TLM** instead of a key. Held
  buttons, firing, targeting and missiles keep their keys: the game doesn't offer them to
  telemetry. Without the connector, or while the game is closed, every button uses its key again.
- **The tab follows the game:** it switches to the tab of your operator mode (Flight, Quantum,
  Scanning, Combat, Mining, Salvage or Refuel), to Vehicle or to On foot when you sit down, stand
  up or change operator mode. A tab you pick by hand stays until that changes. Mining, Salvage and
  Refuel appear in the side bar once the ship has used that mode.
  The game doesn't send some ground vehicles, such as the Ursa: after 10 seconds seated without
  one, the MFD switches to Vehicle.

To set it up, install the connector and follow
[its steps](https://github.com/libreshard/sc-connector#set-it-up). When you install or update the
MFD, LibreShard asks you to let it read the connector and to approve its game actions. The **TLM**
light in the top bar shows whether it's connected; tap it for the details. In the shard's settings
you can turn off **Buttons through Game Telemetry** (for example, if **Game Telemetry Actions** is
off in the game), **Follow the game** and **Colors of your ship**.

The MFD never runs a game action by itself: only when you tap a button. It reads the telemetry
only to draw it, keeps nothing and sends nothing anywhere. The connector's
[data notes](https://github.com/libreshard/sc-connector#your-data) say what it reads and where it
goes. This is an unofficial tool, neither endorsed nor supported by RSI or Cloud Imperium Games;
it's free and always will be. Questions and problems: **libreshard@gmail.com** or an
[issue](https://github.com/libreshard/gallery-shards/issues).

## Customizing

Everything lives in plain files; no build step is needed to change buttons:

- `layout.js`: every screen and button (label, key, game action, icon, hold/guard).
- `telemetry.js`: which buttons go through the connector, which light up and what they show, and
  the tab for each thing you do in the game.
- `panels.js`: the Cockpit mode's panels and which ones each tab has, built from buttons in
  `layout.js`; `cockpit.js` lays them out.
- `instruments.js`: the drawn instruments of the telemetry panels (speed, shields, quantum…).
- `ships.js`: the outline of each ship family, seen from above, for the shields panel.
- `tools/icons.js`: the icon set.

After editing, run from this folder (Node.js 22 or newer):

```bash
node tools/build-profile.js   # regenerates LibreShard_MFD.xml and the manifest's keys and actions
node tools/check-panels.js    # checks the Cockpit panels (add --map to draw their grids)
node tools/build-icons.js     # rebuilds icons.css after changing tools/icons.js
node tools/check.js           # all the checks, as the gallery's build runs them
```

To try your changes live, use **Shards → Load in development…** in LibreShard: the tablet reloads
on every save. Adding keys makes LibreShard ask you to approve them again.

## Contributing

Issues and pull requests are welcome in
[libreshard/gallery-shards](https://github.com/libreshard/gallery-shards) (see its
[CONTRIBUTING](../CONTRIBUTING.md)). Commits must be signed off (`git commit -s`, the
[Developer Certificate of Origin](https://developercertificate.org/)). Don't add any material from
the game or its official fan kit: its terms don't allow redistributing it.

## License

[Apache License 2.0](LICENSE). See [NOTICE](NOTICE) for the trademark and fan-project notes.
