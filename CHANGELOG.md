# Changelog

## 1.0.0

- Rewritten with a two-script architecture: page-world logic plus an isolated bridge, so settings and the popup badge now actually sync via `chrome.storage`.
- New settings page: choose the shortcut modifier (Alt, Alt+Shift, Ctrl+Shift), toggle on-screen messages.
- 1440p and 2160p pinning works by default. The H.264-only codec preference is now optional and off by default.
- Removed the ad-data stripping code. The extension only handles video quality.
- Quality is verified against what the player really plays; if the chosen quality does not exist, the message says which one is used.
- Returning to Auto now uses the player's own menu first. A page reload is only a last resort.
- Fallback method that selects the quality through the player's settings menu if the player API stops working.
- On-screen message also works in fullscreen.
- English and Turkish interface (`chrome.i18n`).
- Optional (experimental, off by default): focus the player on video pages so the arrow keys control volume and seeking.
- Original icon set (16/32/48/128).
