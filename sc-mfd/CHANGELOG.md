# Changelog

All notable changes are listed here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/).

## [Unreleased]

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

[Unreleased]: https://github.com/libreshard/gallery-shards/compare/sc-mfd-v3.2.0...HEAD
[3.2.0]: https://github.com/libreshard/gallery-shards/releases/tag/sc-mfd-v3.2.0
[3.1.0]: https://github.com/libreshard/libreshard-sc-mfd/compare/v3.0.0...v3.1.0
[3.0.0]: https://github.com/libreshard/libreshard-sc-mfd/releases/tag/v3.0.0
