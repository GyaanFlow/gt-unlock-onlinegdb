<p align="center">
  <img src="icons/icon128.png" alt="GT Unlock Logo" width="120" height="120">
</p>

<h1 align="center">GT Unlock — OnlineGDB Copy Paste Extension</h1>

<p align="center">
  <strong>The most advanced unlock extension for OnlineGDB assignment pages.</strong><br>
  <sub>Copy questions, paste code to editor, paste input to terminal — with one click or one shortcut.</sub>
</p>

<p align="center">
  <a href="#installation"><img src="https://img.shields.io/badge/Chrome-supported-brightgreen?logo=googlechrome&logoColor=white" alt="Chrome"></a>
  <a href="#installation"><img src="https://img.shields.io/badge/Edge-supported-blue?logo=microsoftedge&logoColor=white" alt="Edge"></a>
  <a href="#installation"><img src="https://img.shields.io/badge/Brave-supported-orange?logo=brave&logoColor=white" alt="Brave"></a>
  <a href="#installation"><img src="https://img.shields.io/badge/Opera-supported-red?logo=opera&logoColor=white" alt="Opera"></a>
  <a href="#installation"><img src="https://img.shields.io/badge/Vivaldi-supported-red?logo=vivaldi&logoColor=white" alt="Vivaldi"></a>
  <br>
  <img src="https://img.shields.io/badge/Manifest-V3-blue" alt="Manifest V3">
  <img src="https://img.shields.io/badge/version-2.0.0-27ae60" alt="Version">
  <img src="https://img.shields.io/badge/license-MIT-blue" alt="License">
  <img src="https://img.shields.io/badge/size-~20KB-lightgrey" alt="Size">
  <img src="https://img.shields.io/badge/zero-dependencies-orange" alt="Zero Dependencies">
</p>

<p align="center">
  <a href="https://github.com/GyaanFlow/gt-unlock-onlinegdb/releases/latest">
    <img src="https://img.shields.io/badge/Download_Extension-v2.0.0-27ae60?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0id2hpdGUiPjxwYXRoIGQ9Ik01IDIwaDEzdjJINXYtMnptNy0xOGEuNS41IDAgMCAxIC41LjV2MTBsNC40LTQuNGExIDEgMCAxIDEgMS40IDEuNGwtNiA2YTEgMSAwIDAgMS0xLjQgMGwtNi02YTEgMSAwIDAgMSAxLjQtMS40TDExIDEyLjVWMi41QS41LjUgMCAwIDEgMTEuNSAyaDFaIi8+PC9zdmc+" alt="Download">
  </a>
</p>

---

## The Problem

OnlineGDB is widely used for coding assignments, but assignment pages **block everything**:

| Blocked Action | How the Site Blocks It |
|----------------|----------------------|
| Select text | `onselectstart="return false"` |
| Copy text | `oncopy="return false"` |
| Cut text | `oncut="return false"` |
| Right-click | `oncontextmenu="return false"` |
| Mouse interaction | `onmousedown="return false"` |

```html
<body onmousedown="return false" onselectstart="return false" oncopy="return false" oncut="return false">
```

**GT Unlock removes all restrictions instantly and permanently — even when the site tries to re-add them.**

---

## Features

### Core Unlock
| Feature | Description |
|---------|-------------|
| **Text Selection** | Select and copy any text on the question panel |
| **Copy Output** | One-click copy of terminal output / stdout to clipboard |
| **Paste to Editor** | Paste code directly into solution.sh Ace editor |
| **Paste to Terminal** | Paste input into the interactive xterm.js terminal |
| **Right-Click Menu** | Context menu fully restored |
| **Ctrl+C on Questions** | Standard copy shortcut works on the question panel |

### Advanced Engine (v2.0.0)
| Feature | Description |
|---------|-------------|
| **8-Method Editor Detection** | Finds Ace editor via DOM, `window.ide`, `window.env`, `ace.edit()`, window property scan, and more |
| **8-Method Terminal Paste** | `term.paste()`, `_core.handler()`, `_onData.fire()`, `term.write()`, ClipboardEvent, keyboard simulation, char-by-char, stdin fallback |
| **Deep Iframe Scan** | Recursively searches up to 3 levels of nested iframes |
| **Iframe Caching** | 2-second TTL cache prevents redundant DOM lookups |
| **Self-Healing DOM** | Auto-rebuilds toolbar if the page removes it |
| **Paste Retry Cascade** | Retries paste at 200ms, 400ms, 700ms for slow tab switches |
| **Clipboard Retry** | 3 attempts with backoff if browser blocks clipboard |
| **Throttled Observer** | MutationObserver is throttled to prevent CPU spikes |
| **Page Visibility Hook** | Re-unlocks when you switch back to the tab |
| **Deep Handler Cleaning** | Strips handlers from wrapper divs, not just `<body>` |
| **Draggable Toolbar** | Grab the toolbar and move it anywhere on screen |
| **Session Stats** | Click the green dot to see copy/paste/unlock counts |
| **Paste History** | Tracks your last 20 paste operations |
| **Debug Mode** | Ctrl+Shift+D for verbose console logging |
| **Power User API** | `window.__gtUnlock` — stats, history, debug toggle, re-init, get editor |

---

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl + Shift + V` | Paste clipboard to code editor (solution.sh) |
| `Ctrl + Shift + B` | Paste clipboard to interactive terminal |
| `Ctrl + Shift + C` | Copy terminal output to clipboard |
| `Ctrl + Shift + D` | Toggle debug mode (verbose console logging) |
| `Ctrl + C` | Copy selected question text (standard copy, unblocked) |

---

## Installation

### Download

**Option 1 — From Releases (recommended):**

Go to [**Releases**](https://github.com/GyaanFlow/gt-unlock-onlinegdb/releases/latest) and download `gt-unlock-extension-v2.0.0.zip`.

**Option 2 — Clone the repo:**

```bash
git clone https://github.com/GyaanFlow/gt-unlock-onlinegdb.git
```

### Load in Your Browser

<details>
<summary><strong>Google Chrome</strong></summary>

1. Extract the `.zip` file to a permanent folder.
2. Open Chrome and go to `chrome://extensions`.
3. Turn on **Developer mode** (toggle in the top-right).
4. Click **Load unpacked**.
5. Select the extracted folder (the one with `manifest.json`).
6. Pin the extension from the puzzle piece icon in the toolbar.
7. Open any OnlineGDB assignment page — the floating toolbar appears at the bottom-right.

</details>

<details>
<summary><strong>Microsoft Edge</strong></summary>

1. Extract the `.zip` file to a permanent folder.
2. Go to `edge://extensions`.
3. Turn on **Developer mode** (bottom-left sidebar).
4. Click **Load unpacked** and select the extracted folder.
5. Pin the extension from the toolbar.

</details>

<details>
<summary><strong>Brave</strong></summary>

1. Extract the `.zip` file to a permanent folder.
2. Go to `brave://extensions`.
3. Turn on **Developer mode** (top-right).
4. Click **Load unpacked** and select the extracted folder.

</details>

<details>
<summary><strong>Opera / Vivaldi</strong></summary>

1. Extract the `.zip` file to a permanent folder.
2. Go to `opera://extensions` or `vivaldi://extensions`.
3. Turn on **Developer mode**.
4. Click **Load unpacked** and select the extracted folder.
5. Opera may ask to allow the extension — confirm it.

</details>

> **Important:** Keep the extracted folder in a permanent location. If you delete or move it, the extension stops working and you'll need to load it again.

---

## How to Use

### 1. Copy Question Text

Select text on the assignment question panel (left side) with your mouse and press `Ctrl+C`. The site's copy-block is removed, so normal copy works everywhere.

### 2. Paste Code into Editor

1. Copy your code from wherever you wrote it.
2. Click **Paste to Editor** on the floating toolbar, or press `Ctrl+Shift+V`.
3. The extension auto-clicks the **solution.sh** tab and pastes your code.

> If the editor has placeholder text ("Write your code here"), it gets replaced. If there's existing code, the new code is appended.

### 3. Paste Input into Terminal

1. Click **Run** so the program starts and the terminal is waiting for input.
2. Copy the input you want to provide.
3. Click **Paste to Terminal**, or press `Ctrl+Shift+B`.

> The paste uses up to 8 different methods to find a working path into the terminal.

### 4. Copy Output

1. Run your program.
2. After it finishes, click **Copy Output**, or press `Ctrl+Shift+C`.
3. The terminal output / stdout is copied to your clipboard.

---

## How It Works

```
OnlineGDB Page (outer)
   |
   |-- [1] Remove inline handlers (onmousedown, oncopy, etc.)
   |-- [2] Inject user-select CSS
   |-- [3] Register capture-phase event interceptors
   |
   +-- <iframe> (editor/terminal)
         |
         |-- [4] Same handler removal + CSS injection
         |-- [5] Ace Editor detection (8 methods)
         |-- [6] xterm.js terminal detection (8 methods)
         |
         +-- Self-healing loop (every 4s)
               |-- Re-strips handlers if site re-adds them
               |-- Re-builds toolbar if DOM wipes it
               |-- Watches for new iframes (MutationObserver)
```

### Detection Methods

**Ace Editor (8 methods):**
1. Visible `.ace_editor` DOM elements with `.env.editor`
2. Any `.ace_editor` element (hidden included)
3. `window.ide.editor_N` numbered editors
4. `window.env.editor`
5. `window.editor` direct reference
6. `ace.edit()` on known element IDs
7. Full window property scan for ace-like objects
8. `ace.edit()` on any visible ace class element

**Terminal (8 methods):**
1. `term.paste()` — xterm.js native paste API
2. `term._core.handler()` — core write handler
3. `term._core._onData.fire()` — older xterm versions
4. `term.write()` — direct write method
5. ClipboardEvent dispatch on helper textarea
6. Keyboard event simulation (keypress per character)
7. Character-by-character via `_core.handler()`
8. Stdin textarea fallback (non-interactive mode)

---

## Extension Popup

The popup gives you quick controls and reference:

- **Green dot** = active, **Red dot** = paused
- Toggle the switch to pause/resume without uninstalling
- All keyboard shortcuts listed including Debug mode
- Complete feature list showing what's active

---

## Power User API

Open the browser console on any OnlineGDB page and use:

```javascript
// see copy/paste/unlock stats for this session
window.__gtUnlock.stats()

// see last 20 paste operations (text preview, target, timestamp)
window.__gtUnlock.history()

// toggle debug mode (verbose console logging)
window.__gtUnlock.debug(true)
window.__gtUnlock.debug(false)

// force re-init (re-unlock + rebuild toolbar)
window.__gtUnlock.reInit()

// get the current Ace editor instance
window.__gtUnlock.getEditor()
```

---

## Project Structure

```
gt-unlock-onlinegdb/
├── manifest.json          # Chrome Extension Manifest V3 config
├── content.js             # Main content script (~985 lines) — all unlock logic
├── popup.html             # Extension popup UI (dark theme)
├── popup.js               # Popup toggle logic
├── icons/
│   ├── icon16.png         # Toolbar icon
│   ├── icon48.png         # Extensions page icon
│   └── icon128.png        # Chrome Web Store / large icon
├── scripts/
│   ├── console-script.js  # Standalone console script (Firefox/any browser)
│   └── gt-unlock.user.js  # Tampermonkey/Greasemonkey userscript
├── dist/
│   └── gt-unlock-extension-v2.0.0.zip  # Extension-only zip for releases
├── docs/
│   └── CONSOLE_SCRIPT.md  # Console script guide + Tampermonkey setup
├── LICENSE                # MIT License
├── CHANGELOG.md           # Version history
├── CONTRIBUTING.md        # Contribution guide
├── SECURITY.md            # Security & permissions documentation
└── README.md              # This file
```

---

## For Firefox Users

Firefox does not support Chrome Manifest V3 extensions directly. You have three options:

### Option 1: Console Script (quickest)

1. Open the OnlineGDB assignment page.
2. Press `F12` to open Developer Tools → **Console** tab.
3. Paste the script from [`scripts/console-script.js`](scripts/console-script.js) and press Enter.
4. The toolbar appears at the bottom-right.

> You need to do this on every page refresh.

### Option 2: Tampermonkey/Greasemonkey (persistent)

1. Install [Tampermonkey](https://www.tampermonkey.net/) for Firefox.
2. Create a new script.
3. Replace the default content with [`scripts/gt-unlock.user.js`](scripts/gt-unlock.user.js).
4. Save — it runs automatically on every OnlineGDB page.

### Option 3: Chrome DevTools Snippets

See [`docs/CONSOLE_SCRIPT.md`](docs/CONSOLE_SCRIPT.md) for instructions on saving as a DevTools Snippet.

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Buttons don't show up | Check the extension is enabled in the popup (green dot). Refresh the page. Wait 3-5 seconds for iframe to load. |
| Paste to Editor does nothing | Browser may need clipboard permission — click Allow when prompted. Make sure you copied something. Try clicking the solution.sh tab manually first. |
| Paste to Terminal not working | Terminal paste only works when a program is running and waiting for input. Click **Run** first. Use Interactive Console mode. |
| Clipboard blocked by browser | Click the lock/shield icon in the address bar → Allow clipboard access for onlinegdb.com. |
| Extension disappeared after Chrome update | Chrome removes unpacked extensions on update. Go to `chrome://extensions` → Load unpacked again. |
| "Cannot read properties of null" | The iframe hasn't loaded yet. Wait a few seconds and retry, or refresh the page. |
| Toolbar is in the way | The toolbar is draggable — click and drag it to any position on screen. |
| Need to debug | Press `Ctrl+Shift+D` to enable debug mode. Open console (`F12`) to see verbose logs. |

---

## Privacy & Safety

This extension is designed with privacy as a core principle:

- **No data collection** — the extension does not send any data anywhere
- **No network requests** — everything runs locally in your browser
- **No tracking** — no analytics, no telemetry, no cookies
- **Open source** — read every line of code to see exactly what it does
- **Minimal permissions** — only `activeTab`, `clipboardRead`, `clipboardWrite`, `storage`
- **No remote code** — zero dependencies, no CDN loads, no external scripts

See [SECURITY.md](SECURITY.md) for a detailed breakdown of each permission.

---

## Contributing

Contributions are welcome! If you find a bug or want to add a feature:

1. Fork this repo
2. Create a branch (`git checkout -b fix/your-fix`)
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

Please read [CONTRIBUTING.md](CONTRIBUTING.md) for coding style and guidelines.

---

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for the full version history.

---

## License

This project is licensed under the **MIT License** — see [LICENSE](LICENSE) for details.

---

## Author

**Gaurav Tomar (GT)**

- LinkedIn: [linkedin.com/in/gaurav-tomar-630b2a316](https://www.linkedin.com/in/gaurav-tomar-630b2a316)
- GitHub: [github.com/GyaanFlow](https://github.com/GyaanFlow)

---

<p align="center">
  <sub>If this helped you, give it a <b>Star</b> — it means a lot!</sub>
</p>
