# Security Policy

## Reporting a Vulnerability

If you discover a security issue, please report it by opening a GitHub Issue or contacting me directly on [LinkedIn](https://www.linkedin.com/in/gaurav-tomar-630b2a316).

## What This Extension Does

GT Unlock is a client-side browser extension that:

- Removes inline event handler attributes (`onmousedown`, `onselectstart`, `oncopy`, `oncut`) from the page DOM
- Injects CSS to restore `user-select: auto`
- Adds capture-phase event listeners to stop event propagation from the site's blocking handlers
- Reads from and writes to the browser clipboard using the standard `navigator.clipboard` API
- Interacts with the Ace editor and xterm.js terminal inside the page's same-origin iframe

## What This Extension Does NOT Do

- Does not make any network requests
- Does not collect or transmit any data
- Does not use cookies, analytics, or tracking
- Does not access any website other than OnlineGDB
- Does not modify your code or assignment submissions
- Does not store any personal information

## Permissions Explained

| Permission | Why |
|------------|-----|
| `activeTab` | Access the current tab's page content to remove blocking handlers |
| `clipboardRead` | Read clipboard content for the Paste to Editor and Paste to Terminal buttons |
| `clipboardWrite` | Write to clipboard for the Copy Output button |
| `storage` | Save the on/off toggle state locally |
