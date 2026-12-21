# Stream Control

Buttons for [OBS Studio](https://obsproject.com/) on your tablet: record, stream, save a replay,
mute the microphone or the desktop audio, and switch between up to six scenes. They work with any
app in front, so you can stay in your game. With LibreShard's OBS connector (LibreShard 0.8) they
also show what OBS is doing: lit while recording or streaming, the active scene, what's muted.

> Unofficial: not affiliated with or endorsed by the OBS Project. It contains none of its logos.

## Set up

There are two ways; the shard picks the connector whenever it's connected, and the keys otherwise.

### With the OBS connector (recommended)

1. In OBS, open **Tools → WebSocket Server Settings**, turn on **Enable WebSocket server** and press
   **Show Connect Info** to see its password.
2. In LibreShard on the PC → **Connectors**, turn on **OBS Studio** and paste that password in its
   **Settings**. The shard's header then says "OBS connected".
3. Record, Stream, Save replay and the scenes work at once: the scene buttons are OBS's own scenes,
   top first. For Microphone and Desktop audio, open **Shards → Stream Control → Actions** on the PC
   and pick **Connector… → OBS Studio → Mute/unmute an audio source** with the source. Their light
   follows OBS's "Mic/Aux" and "Desktop Audio".

### With keys

OBS has no default hotkeys, so you give it the keys this shard presses, once:

1. Install the shard from LibreShard's gallery (**Shards → Explore the gallery**).
2. On the tablet, open it and tap **Set up**. It lists each OBS entry with the key for it.
3. In OBS, open **Settings → Hotkeys**, click an entry's field, and tap **Send** on the tablet. Where
   two entries are listed (Start + Stop), give both the same key: one button then turns it on and
   off.

The shard's settings (LibreShard on the PC → **Shards → Stream Control → Settings**) choose the key
set (automatic by system; the Windows one uses Ctrl+Shift+F18…F22 and Shift+Alt+F13…F18, the Linux
one avoids the keys GNOME takes for itself), how many scene buttons to show (up to six) and their
names.

## Notes

- With keys, the buttons don't read OBS: they press a key, and OBS shows whether it's recording,
  streaming or muted. With the connector they show it too.
- Saving a replay needs the replay buffer running in OBS.

Windows and Linux. See [CHANGELOG.md](CHANGELOG.md). License: [Apache 2.0](../LICENSE).
