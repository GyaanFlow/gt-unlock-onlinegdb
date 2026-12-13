# Changelog

All notable changes to GT Unlock are documented here.

## [2.0.0] — 2026-12-14

### Added

- 8-method Ace editor detection (up from 6) — window property scan, ace.edit on visible elements
- 8-method terminal paste (up from 6) — term.write(), keyboard event simulation
- Deep recursive iframe scanning for nested iframes (up to 3 levels)
- Iframe caching with 2-second TTL for performance
- Self-healing DOM — auto-rebuilds toolbar if the page removes it
- Paste-to-editor retry cascade (200ms, 400ms, 700ms delays)
- Clipboard read retry (3 attempts with 200ms backoff)
- Throttled MutationObserver to prevent CPU spikes
- Page visibility re-unlock — re-applies unlock when switching back to the tab
- Right-click context menu restore
- Deep handler cleaning — strips inline handlers from wrapper divs
- Draggable floating toolbar — click and drag to reposition
- Session stats counter — click green dot to see copy/paste/unlock counts
- Paste history tracking — last 20 operations with timestamps
- Debug mode toggle — Ctrl+Shift+D for verbose console logging
- Power user API — `window.__gtUnlock.stats()`, `.history()`, `.debug()`, `.reInit()`, `.getEditor()`
- DOMContentLoaded fallback for init
- Expanded output selectors for copy (12 selector patterns)
- Expanded tab click selectors (9 patterns)
- Console script at `scripts/console-script.js`
- Tampermonkey/Greasemonkey userscript at `scripts/gt-unlock.user.js`
- Extension-only release zip at `dist/gt-unlock-extension-v2.0.0.zip`

### Changed

- Version bumped to 2.0.0
- Popup updated with v2.0.0 branding, debug shortcut, 12 feature tags
- README completely rewritten with architecture diagrams, power user API docs, expanded troubleshooting
- content.js grew from 620 to 985 lines

## [1.0.0] — 2026-12-14

### Added

- Initial release as a Chrome Manifest V3 extension
- Unlocks text selection, copy, and paste on OnlineGDB assignment pages
- Copy Output button — copies terminal output to clipboard
- Paste to Editor button — pastes clipboard into the solution.sh Ace editor
- Paste to Terminal button — pastes clipboard into the xterm.js interactive terminal
- Keyboard shortcuts: Ctrl+Shift+C, Ctrl+Shift+V, Ctrl+Shift+B
- Dark-themed popup UI with toggle switch
- Exhaustive Ace editor detection (6 methods)
- Multiple xterm.js paste methods (6 fallbacks)
- MutationObserver + periodic re-check for dynamic content
- Auto-clicks solution.sh tab before pasting to editor
- Safe wrapper on every function to prevent page crashes
- Works on Chrome, Edge, Brave, Opera, and Vivaldi

## Pre-release — Console Script Versions

- **v1-v8**: Console scripts with iterative fixes for iframe detection, terminal paste, and editor targeting
- **v9-v11**: Fixed pasting to wrong tab, improved Ace editor detection
- **v12**: Final console script version — exhaustive editor search, all fallbacks working
