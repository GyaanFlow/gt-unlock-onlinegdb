# GT Unlock — Console Script (for Firefox and manual use)

If you can't install the extension (Firefox, restricted environment, etc.), you can paste this script into the browser console on any OnlineGDB assignment page.

## How to use

1. Open the OnlineGDB assignment page.
2. Press `F12` to open Developer Tools.
3. Click the **Console** tab.
4. Copy the entire script below and paste it in.
5. Press `Enter`.
6. The Copy Output, Paste to Editor, and Paste to Terminal buttons will appear at the bottom-right.

> You need to do this on every page refresh. For a persistent solution on Firefox, use [Tampermonkey](https://www.tampermonkey.net/) or [Greasemonkey](https://www.greasespot.net/) and wrap the script in a userscript header.

## The Script

Copy everything below:

```javascript
// GT Unlock v1.0 — Console Script
// Built by Gaurav Tomar (GT)
// https://www.linkedin.com/in/gaurav-tomar-630b2a316

// Paste this into the browser console (F12 > Console) on any OnlineGDB assignment page.
// The full script is identical to content.js from the extension, minus the chrome.storage toggle.
// Get the latest version from: https://github.com/GyaanFlow/gt-unlock-onlinegdb
```

> **Note:** The full console script is the same as `content.js` in this repo, with the `chrome.storage` section removed. Copy `content.js`, remove lines 547–564 (the storage listener block), and it works as a standalone console script.

## Tampermonkey / Greasemonkey Userscript

To auto-run on every page load, create a new userscript with this header:

```javascript
// ==UserScript==
// @name         GT Unlock — OnlineGDB
// @namespace    https://github.com/GyaanFlow
// @version      1.0.0
// @description  Unlock copy, paste, text selection on OnlineGDB assignments
// @author       Gaurav Tomar (GT)
// @match        *://www.onlinegdb.com/*
// @match        *://onlinegdb.com/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==
```

Then paste the content of `content.js` below the header (removing the chrome.storage block).

## Chrome DevTools Snippets (alternative)

If you use Chrome but don't want to install an extension:

1. Open DevTools (`F12`)
2. Go to **Sources** > **Snippets** (in the left sidebar)
3. Click **New snippet**
4. Paste the script and save it
5. Right-click the snippet and choose **Run**

The snippet persists across browser restarts, but you still need to run it manually on each page.
