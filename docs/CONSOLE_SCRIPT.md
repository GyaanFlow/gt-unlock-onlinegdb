# GT Unlock — Console Script & Userscript Guide

If you can't install the Chrome extension (Firefox, restricted environment, etc.), you can use the standalone script.

## Option 1: Browser Console (quickest)

1. Open the OnlineGDB assignment page.
2. Press `F12` to open Developer Tools.
3. Go to the **Console** tab.
4. Copy the entire contents of [`scripts/console-script.js`](../scripts/console-script.js).
5. Paste it into the console and press `Enter`.
6. The floating toolbar appears at the bottom-right with Copy Output, Paste to Editor, and Paste to Terminal buttons.

> **Note:** You need to paste the script again every time you refresh the page.

### What You Get

Same features as the extension (v2.0.0):
- 8-method Ace editor detection
- 8-method terminal paste
- Deep recursive iframe scanning
- Self-healing DOM
- Paste retry cascade
- Draggable toolbar
- Session stats and paste history
- Debug mode (Ctrl+Shift+D)
- Power user API (`window.__gtUnlock`)

The only difference: no popup toggle (there's no extension popup in console mode).

---

## Option 2: Tampermonkey / Greasemonkey (persistent)

This runs the script automatically on every OnlineGDB page — no pasting needed.

### Setup

1. Install [Tampermonkey](https://www.tampermonkey.net/) (Chrome/Edge/Firefox/Safari/Opera) or [Greasemonkey](https://www.greasespot.net/) (Firefox).
2. Click the Tampermonkey icon → **Create a new script**.
3. Delete the default template.
4. Copy the entire contents of [`scripts/gt-unlock.user.js`](../scripts/gt-unlock.user.js).
5. Paste it into the editor.
6. Press `Ctrl+S` to save.
7. Open any OnlineGDB assignment page — the toolbar appears automatically.

### Updating

When a new version is released:
1. Open Tampermonkey → **Dashboard**.
2. Click on **GT Unlock — OnlineGDB Copy Paste**.
3. Replace the script content with the new version from `scripts/gt-unlock.user.js`.
4. Save.

---

## Option 3: Chrome DevTools Snippets (semi-persistent)

Chrome can save scripts as "Snippets" that you can run with two clicks:

1. Open Chrome DevTools (`F12`).
2. Go to **Sources** → **Snippets** (in the left sidebar).
3. Click **New snippet**.
4. Name it `GT Unlock`.
5. Paste the contents of [`scripts/console-script.js`](../scripts/console-script.js).
6. Save with `Ctrl+S`.

To run it on any OnlineGDB page:
1. Open DevTools (`F12`).
2. Press `Ctrl+P`, type `!GT Unlock`, and press `Enter`.

> Snippets persist across browser restarts, but you still need to run it manually on each page.

---

## Keyboard Shortcuts

These work the same in all modes (extension, console, userscript):

| Shortcut | Action |
|----------|--------|
| `Ctrl + Shift + V` | Paste to Editor |
| `Ctrl + Shift + B` | Paste to Terminal |
| `Ctrl + Shift + C` | Copy Output |
| `Ctrl + Shift + D` | Toggle Debug Mode |

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| "Clipboard blocked" message | Click the lock icon in the address bar → Allow clipboard for onlinegdb.com |
| Script stops working after page navigation | Re-paste the script, or use Tampermonkey for auto-injection |
| Terminal paste not working | Make sure the program is running and waiting for input (Interactive Console mode) |
| Need detailed logs | Press Ctrl+Shift+D to enable debug mode, then check console |
