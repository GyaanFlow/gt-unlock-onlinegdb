# Security Policy

## What This Extension Does

GT Unlock is a client-side browser extension that removes copy/paste restrictions on OnlineGDB assignment pages. It runs entirely in your browser and makes no network requests.

## What It Does NOT Do

- Does not collect, store, or transmit any user data
- Does not make any network requests (no analytics, no telemetry, no tracking)
- Does not access any websites other than onlinegdb.com
- Does not modify or read your browsing history
- Does not access your bookmarks, downloads, or other browser data
- Does not run any background processes when you're not on OnlineGDB
- Does not load any external scripts, libraries, or CDNs
- Does not use cookies or local storage for tracking purposes

## Permissions Explained

| Permission | Why It's Needed | What It Accesses |
|------------|----------------|------------------|
| `activeTab` | To inject the content script into the current OnlineGDB page | Only the tab you're currently viewing on onlinegdb.com |
| `clipboardRead` | To read your clipboard when you click "Paste to Editor" or "Paste to Terminal" | Only reads when you explicitly click a paste button or use a keyboard shortcut |
| `clipboardWrite` | To write to your clipboard when you click "Copy Output" | Only writes when you explicitly click the copy button or use a shortcut |
| `storage` | To save your enabled/disabled preference across browser sessions | Stores a single boolean value (`gtEnabled: true/false`) |

## Content Script Scope

The content script (`content.js`) runs only on pages matching:
- `*://www.onlinegdb.com/*`
- `*://onlinegdb.com/*`

It does not run on any other website.

## How to Verify

This extension is fully open source. You can read every line of code:

- [`content.js`](content.js) — the main script (~985 lines, v2.0.0)
- [`popup.js`](popup.js) — popup toggle (~24 lines)
- [`manifest.json`](manifest.json) — extension configuration

Zero dependencies. Zero external imports. Zero build steps. What you read is exactly what runs.

## Debug Mode

The extension includes a debug mode (Ctrl+Shift+D) that logs operations to the browser console. Logs are local only and never transmitted anywhere. Debug mode is off by default.

## Power User API

The `window.__gtUnlock` API is exposed only on OnlineGDB pages for debugging. It provides read-only session statistics and debug controls. No data leaves the browser.

## Reporting a Vulnerability

If you discover a security issue, please report it responsibly:

1. **Do NOT open a public issue** for security vulnerabilities.
2. Contact the author via LinkedIn: [Gaurav Tomar](https://www.linkedin.com/in/gaurav-tomar-630b2a316)
3. Include steps to reproduce the issue.
4. Allow reasonable time for a fix before public disclosure.

## Security Best Practices

- Download only from the official [GitHub repository](https://github.com/GyaanFlow/gt-unlock-onlinegdb)
- Verify the code — it's fully open source
- Keep your browser updated
- Review the extension's permissions in your browser's settings
