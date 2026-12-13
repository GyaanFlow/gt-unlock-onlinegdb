# Changelog

All notable changes to GT Unlock are documented here.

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

- **v1–v8**: Console scripts with iterative fixes for iframe detection, terminal paste, and editor targeting
- **v9–v11**: Fixed pasting to wrong tab, improved Ace editor detection
- **v12**: Final console script version — exhaustive editor search, all fallbacks working
