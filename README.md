<p align="center">
  <img src="icons/icon128.png" alt="GT Unlock Logo" width="100" height="100">
</p>

<h1 align="center">GT Unlock — OnlineGDB Copy Paste Extension</h1>

<p align="center">
  <strong>Unlock copy, paste, and text selection on OnlineGDB assignment pages.</strong>
</p>

<p align="center">
  <a href="#installation"><img src="https://img.shields.io/badge/Chrome-supported-brightgreen?logo=googlechrome&logoColor=white" alt="Chrome"></a>
  <a href="#installation"><img src="https://img.shields.io/badge/Edge-supported-blue?logo=microsoftedge&logoColor=white" alt="Edge"></a>
  <a href="#installation"><img src="https://img.shields.io/badge/Brave-supported-orange?logo=brave&logoColor=white" alt="Brave"></a>
  <a href="#installation"><img src="https://img.shields.io/badge/Opera-supported-red?logo=opera&logoColor=white" alt="Opera"></a>
  <a href="#installation"><img src="https://img.shields.io/badge/Vivaldi-supported-red?logo=vivaldi&logoColor=white" alt="Vivaldi"></a>
  <br>
  <img src="https://img.shields.io/badge/Manifest-V3-blue" alt="Manifest V3">
  <img src="https://img.shields.io/badge/version-1.0.0-green" alt="Version">
  <img src="https://img.shields.io/badge/license-MIT-blue" alt="License">
  <img src="https://img.shields.io/badge/size-~15KB-lightgrey" alt="Size">
</p>

<p align="center">
  <a href="https://github.com/GyaanFlow/gt-unlock-onlinegdb/releases/latest/download/gt-unlock-extension.zip">
    <img src="https://img.shields.io/badge/⬇️_Download_Extension-Latest_Release-27ae60?style=for-the-badge&logoColor=white" alt="Download">
  </a>
</p>

---

## The Problem

OnlineGDB is widely used by students for coding assignments, but assignment pages **block everything**:

- ❌ Can't select or copy the question text
- ❌ Can't paste code into the editor
- ❌ Can't paste input into the terminal
- ❌ Right-click is disabled
- ❌ Ctrl+C / Ctrl+V don't work

The site does this using inline event handlers on the `<body>` tag:

```html
<body onmousedown="return false" onselectstart="return false" oncopy="return false" oncut="return false">
```

**GT Unlock removes all of these restrictions instantly.**

---

## Features

| Feature | Description |
|---------|-------------|
| 🔓 **Text Selection** | Select and copy any text on the question panel |
| 📋 **Copy Output** | One-click copy of terminal output to clipboard |
| 📌 **Paste to Editor** | Paste code directly into the solution.sh Ace editor |
| ⌨️ **Paste to Terminal** | Paste input into the interactive xterm.js terminal |
| 🎹 **Keyboard Shortcuts** | Ctrl+Shift+C, Ctrl+Shift+V, Ctrl+Shift+B |
| 🔄 **Auto Re-unlock** | MutationObserver + periodic checks keep it working |
| ⚡ **Toggle On/Off** | Disable from the popup without uninstalling |
| 🛡️ **Non-destructive** | Does not break the Ace editor, terminal, or any page functionality |

---

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl + Shift + V` | Paste clipboard content into the code editor |
| `Ctrl + Shift + B` | Paste clipboard content into the terminal |
| `Ctrl + Shift + C` | Copy the terminal output to clipboard |

---

## Installation

### Download

**Option 1 — From Releases (recommended):**

Go to the [**Releases**](https://github.com/GyaanFlow/gt-unlock-onlinegdb/releases) page and download `gt-unlock-extension.zip`.

**Option 2 — Clone the repo:**

```bash
git clone https://github.com/GyaanFlow/gt-unlock-onlinegdb.git
```

### Load in Your Browser

<details>
<summary><strong>Google Chrome</strong></summary>

1. Extract the `.zip` file to a folder on your computer.
2. Open Chrome and go to `chrome://extensions`.
3. Turn on **Developer mode** (toggle in the top-right).
4. Click **Load unpacked**.
5. Select the extracted folder (the one with `manifest.json`).
6. Pin the extension from the puzzle piece icon in the toolbar.
7. Open any OnlineGDB assignment page — the buttons appear at the bottom-right.

</details>

<details>
<summary><strong>Microsoft Edge</strong></summary>

1. Extract the `.zip` file to a folder.
2. Go to `edge://extensions`.
3. Turn on **Developer mode** (bottom-left).
4. Click **Load unpacked** and select the folder.
5. Pin the extension if needed.

</details>

<details>
<summary><strong>Brave</strong></summary>

1. Extract the `.zip` file to a folder.
2. Go to `brave://extensions`.
3. Turn on **Developer mode** (top-right).
4. Click **Load unpacked** and select the folder.

</details>

<details>
<summary><strong>Opera</strong></summary>

1. Extract the `.zip` file to a folder.
2. Go to `opera://extensions`.
3. Turn on **Developer mode** (top-right).
4. Click **Load unpacked** and select the folder.
5. If Opera asks to allow the extension, confirm it.

</details>

<details>
<summary><strong>Vivaldi</strong></summary>

1. Extract the `.zip` file to a folder.
2. Go to `vivaldi://extensions`.
3. Turn on **Developer mode**.
4. Click **Load unpacked** and select the folder.

</details>

> **Tip:** Keep the extracted folder in a permanent location. If you delete or move it, the extension will stop working and you'll need to load it again.

---

## How to Use

### Copy Question Text

Just select text on the assignment question panel (left side) with your mouse and press `Ctrl+C`. The site's copy-block is removed, so normal copy works.

### Paste Code into Editor

1. Copy your code from wherever you wrote it (VS Code, Notepad, another tab).
2. Click the **solution.sh** tab (or whichever file you need).
3. Click the **Paste to Editor** button at the bottom-right, or press `Ctrl+Shift+V`.
4. Your code appears in the editor, ready to run.

> The extension auto-clicks the solution.sh tab if it isn't active. If the editor already has code, the pasted content replaces it.

### Paste Input into Terminal

1. Click **Run** so the program starts and the terminal is waiting for input.
2. Copy the input you want to provide.
3. Click **Paste to Terminal**, or press `Ctrl+Shift+B`.

### Copy Output

1. Run your program.
2. After it finishes, click **Copy Output**, or press `Ctrl+Shift+C`.
3. The terminal output is copied to your clipboard.

---

## How It Works

The extension uses a content script (`content.js`) that runs on every OnlineGDB page. Here's what it does:

1. **Removes inline blockers** — strips `onmousedown`, `onselectstart`, `oncopy`, `oncut` etc. from the `<body>` and `<html>` elements on both the outer page and the inner iframe.

2. **Injects CSS** — adds `user-select: auto !important` to all elements except the Ace editor and xterm terminal, so they keep working normally.

3. **Capture-phase event listeners** — intercepts blocked events at the capture phase and stops their propagation before the site's handlers can fire. Carefully skips Ace editor, xterm, and form elements.

4. **Ace Editor detection** — uses 6 different methods to find the Ace editor instance inside the iframe (DOM elements, `window.ide`, `window.env.editor`, `ace.edit()` etc.) for reliable paste.

5. **xterm.js integration** — pastes into the terminal using `term.paste()`, `_core.handler()`, `_onData.fire()`, ClipboardEvent dispatch, or char-by-char fallback.

6. **Self-healing** — a MutationObserver and periodic interval re-apply the unlock if the site dynamically re-adds blockers.

---

## Extension Popup

The popup gives you a quick toggle and shortcut reference:

- **Green dot** = active, **Red dot** = paused
- Toggle the switch to pause/resume without uninstalling
- All keyboard shortcuts listed for quick reference

---

## Project Structure

```
gt-unlock-onlinegdb/
├── manifest.json        # Chrome Extension Manifest V3 config
├── content.js           # Main content script — all the unlock logic
├── popup.html           # Extension popup UI
├── popup.js             # Popup toggle logic
├── icons/
│   ├── icon16.png       # Toolbar icon
│   ├── icon48.png       # Extensions page icon
│   └── icon128.png      # Chrome Web Store / large icon
├── docs/
│   └── CONSOLE_SCRIPT.md   # Standalone console script for Firefox users
├── LICENSE              # MIT License
├── CHANGELOG.md         # Version history
└── README.md            # This file
```

---

## For Firefox Users

Firefox does not support Chrome Manifest V3 extensions directly. As an alternative, you can use the standalone console script:

1. Open the OnlineGDB assignment page.
2. Press `F12` to open Developer Tools.
3. Go to the **Console** tab.
4. Paste the script from [`docs/CONSOLE_SCRIPT.md`](docs/CONSOLE_SCRIPT.md) and press Enter.
5. The buttons will appear at the bottom-right.

> You need to do this on every page refresh. For a persistent solution, use a userscript manager like [Tampermonkey](https://www.tampermonkey.net/) or [Greasemonkey](https://www.greasespot.net/).

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Buttons don't show up | Check the extension is enabled in the popup (green dot). Refresh the page. |
| Paste to Editor does nothing | Browser may need clipboard permission — click Allow when prompted. Make sure you copied something first. |
| Paste to Terminal not working | The terminal paste only works when a program is running and waiting for input. Click Run first. |
| Extension disappeared after restart | Chrome may remove unpacked extensions on update. Go to `chrome://extensions` and Load unpacked again. |
| "Cannot read properties of null" in console | The iframe hasn't loaded yet. Wait a few seconds and try again, or refresh the page. |

---

## Privacy & Safety

- 🔒 **No data collection** — the extension does not send any data anywhere.
- 🔒 **No network requests** — everything runs locally in your browser.
- 🔒 **No tracking** — no analytics, no telemetry, no cookies.
- 🔒 **Open source** — read every line of `content.js` to see exactly what it does.
- 🔒 **Minimal permissions** — only `activeTab`, `clipboardRead`, `clipboardWrite`, `storage`.

---

## Contributing

Contributions are welcome! If you find a bug or want to add a feature:

1. Fork this repo
2. Create a branch (`git checkout -b fix/your-fix`)
3. Commit your changes (`git commit -m "fix: describe what you fixed"`)
4. Push to the branch (`git push origin fix/your-fix`)
5. Open a Pull Request

Please read [CONTRIBUTING.md](CONTRIBUTING.md) for details.

---

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for the full version history.

---

## License

This project is licensed under the MIT License — see [LICENSE](LICENSE) for details.

---

## Author

**Gaurav Tomar (GT)**

- LinkedIn: [linkedin.com/in/gaurav-tomar-630b2a316](https://www.linkedin.com/in/gaurav-tomar-630b2a316)
- GitHub: [github.com/GyaanFlow](https://github.com/GyaanFlow)

---

<p align="center">
  <sub>If this helped you, give it a ⭐ — it means a lot!</sub>
</p>
