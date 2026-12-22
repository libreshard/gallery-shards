# Changelog

All notable changes are listed here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/).

## [Unreleased]

## [2.0.0] - 2026-12-21

For LibreShard 0.8.0, which brings connectors.

### Added

- **OBS's state on the buttons, through LibreShard's OBS connector.** When the connector is
  connected, Record, Stream, Save replay and the scenes go through it instead of keys: Record and
  Stream light up while OBS records or streams (with the recording time), the scene buttons are
  OBS's own scenes with the active one lit, Microphone and Desktop audio show when they're muted,
  and Save replay dims while the replay buffer is off. The setup sheet explains how to connect it.
- Its buttons are actions (record, stream, replay, mic, desktop and scene), so each can be changed
  in the shard's **Actions** on the PC. Microphone and Desktop audio can go to the connector's
  "Mute/unmute an audio source", with the source picked there.

### Changed

- Needs LibreShard 0.8.0. Without the connector, or while OBS is closed, the buttons press the same
  keys as before, so nothing changes for a setup made with 1.x.

## [1.2.0] - 2026-12-15

For LibreShard 0.5.1. The buttons, keys and settings are the same.

### Added

- Its category (Streaming) in its manifest: in LibreShard 0.6 the tablet's menu can filter by it and
  the shard's card on the PC shows it.

### Changed

- It follows LibreShard 0.6's floating button to whichever corner you put it in, and makes room for
  the larger button: the header keeps that corner clear, and at the bottom it moves below the
  buttons. With an earlier LibreShard it looks as before.

## [1.1.1] - 2026-11-18

### Added

- French and Brazilian Portuguese, like LibreShard 0.5.2: the tablet's texts and the shard's
  settings. Translated by AI and not reviewed by a native speaker yet; fixes are welcome.

## [1.1.0] - 2026-11-18

For LibreShard 0.5.1. The buttons, keys and settings are the same: if you set up the hotkeys in OBS
Studio before, they keep working.

### Changed

- Its name is now **Stream Control** (it was "OBS Studio", which looked like the program itself).
  Its id is still `obs`, so your settings, favorite and place in the menu stay.
- It moved out of LibreShard into the gallery: LibreShard 0.5.2 no longer includes it and offers to
  install it from there.

## [1.0.0] - 2026-11-02

Included with LibreShard from 0.1.0 to 0.5.1.

[Unreleased]: https://github.com/libreshard/gallery-shards/compare/obs-v2.0.0...HEAD
[2.0.0]: https://github.com/libreshard/gallery-shards/compare/obs-v1.2.0...obs-v2.0.0
[1.2.0]: https://github.com/libreshard/gallery-shards/compare/obs-v1.1.1...obs-v1.2.0
[1.1.1]: https://github.com/libreshard/gallery-shards/compare/obs-v1.1.0...obs-v1.1.1
[1.1.0]: https://github.com/libreshard/gallery-shards/releases/tag/obs-v1.1.0
