# YT Quality Shortcuts

Pin YouTube video quality with one keystroke. Press **Alt + 1** for 1080p, **Alt + 0** to go back to Auto. No accounts, no tracking, no network requests.

[Türkçe](README.tr.md)

> Not affiliated with, endorsed by or sponsored by YouTube or Google. "YouTube" is a trademark of Google LLC.

![Switching between 480p, 720p, 1080p and 1440p with keyboard shortcuts](docs/demo.gif)

*Switching quality with the shortcuts. The panel on the left is YouTube's "Stats for nerds"; its resolution line shows the change actually happening.*
## Shortcuts

Default modifier is **Alt** (changeable in settings).

| Keys | Quality |
| --- | --- |
| Alt + 1 | 1080p |
| Alt + 2 | 720p |
| Alt + 3 | 480p |
| Alt + 4 | 1440p |
| Alt + 5 | 2160p (4K) |
| Alt + 0 | Auto |

You can also click a quality in the toolbar popup. Shortcuts are ignored while you type in a text field.

If the chosen quality does not exist for a video, the closest lower one is used and the on-screen message tells you which.

## Install

**From a release (recommended until the store listing is live)**

1. Download `yt-quality-shortcuts-vX.Y.Z.zip` from [Releases](../../releases) and unzip it.
2. Open `chrome://extensions` (or `edge://extensions`) and turn on **Developer mode**.
3. Click **Load unpacked** and choose the unzipped folder.

Chrome and Edge block installing a `.crx` file from outside the store, so the zip + *Load unpacked* route is the supported one.

**From source:** clone this repository and use *Load unpacked* on the repository folder.

Requires Chrome / Edge / Chromium 111 or newer.

## Settings

Open the popup and click *Settings* (or the extension's Options page).

- **Modifier keys:** Alt, Alt + Shift or Ctrl + Shift. Switch if a shortcut clashes with your system (Alt + 1-8 switches tabs in Chrome on Linux; macOS Option + digit types special characters in some layouts).
- **On-screen message:** toggle the short confirmation over the player.
- **Prefer H.264:** blocks VP9/AV1 support detection. Can help older GPUs, but YouTube serves most 1440p/4K only as VP9/AV1, so those qualities usually become unavailable. Off by default.
- **Reduce visual effects:** hides Ambient Mode and the player gradients. Off by default.
- **Focus the player (experimental):** lets arrow keys control volume/seek right away on video pages. Off by default; never steals focus while you type.

## Scope and limitations

- Works on `https://www.youtube.com/watch` pages. Shorts, embeds, `m.youtube.com` and YouTube Music are not covered.
- YouTube does not offer a public API for this. The extension uses the player's internal methods and, if they stop working, falls back to clicking the player's own quality menu. A YouTube update can break either; please open an issue with the debug log.
- Browser-reserved shortcuts cannot be overridden by a web page.
- The focus option cannot work when the browser keeps keyboard focus in the address bar or toolbar.

## How it works

```
manifest.json
src/main.js     page world: shortcuts, player control, toast (no chrome.* access)
src/bridge.js   isolated world: chrome.storage <-> main.js via postMessage
src/shared.js   settings schema, storage and i18n helpers
src/popup/      toolbar popup
src/options/    settings page
_locales/       en, tr
```

## Development

```bash
npm install
npm run lint
npm run check:locales
```

Add a language by copying `_locales/en` to `_locales/<code>` and translating the messages (keep `{q}` and `{h}` placeholders).

Release: bump `version` in `manifest.json` and `package.json`, update `CHANGELOG.md`, then `git tag vX.Y.Z && git push --tags`. The workflow builds and attaches the zip.

## Privacy

No data is collected or sent anywhere. See [PRIVACY.md](PRIVACY.md).

## License

[MIT](LICENSE)
