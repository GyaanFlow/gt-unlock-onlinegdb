# Contributing to GT Unlock

Thanks for your interest in contributing! Here's how to get started.

## Reporting Bugs

1. Check existing [Issues](https://github.com/GyaanFlow/gt-unlock-onlinegdb/issues) to avoid duplicates.
2. Open a new issue with:
   - Browser name and version
   - What you expected to happen
   - What actually happened
   - Console errors (press F12 → Console tab, or enable debug mode with Ctrl+Shift+D)
   - Screenshot if relevant

## Suggesting Features

Open an issue with the `enhancement` label. Describe the use case — what problem does it solve?

## Submitting Code

1. Fork this repo.
2. Create a branch: `git checkout -b fix/your-fix` or `git checkout -b feat/your-feature`.
3. Make your changes.
4. Test on at least one OnlineGDB assignment page.
5. Commit: `git commit -m "fix: describe what you fixed"`.
6. Push: `git push origin fix/your-fix`.
7. Open a Pull Request with a clear description of what changed and why.

## Code Style

- **Plain ES5 JavaScript** — no transpiler, no build step, no dependencies
- Wrap every function in the `safe()` wrapper to prevent crashes
- Use simple variable names (`d`, `w`, `r`, `el`) for DOM references
- Keep comments minimal and plain — only when the code isn't obvious
- No complex one-liners or method chaining
- No `let`/`const` — use `var` for maximum browser compatibility
- No arrow functions — use `function () {}`
- No template literals — use string concatenation
- Test with debug mode on (Ctrl+Shift+D) to verify no console errors

## File Structure

- `content.js` — all unlock logic, buttons, shortcuts, detection
- `popup.html` / `popup.js` — extension popup (toggle + info)
- `scripts/console-script.js` — content.js minus chrome.storage block
- `scripts/gt-unlock.user.js` — userscript header + console script

When editing `content.js`, remember to regenerate the scripts:
```bash
# strip chrome.storage block from content.js
sed '/storage: listen for toggle from popup/,/^  } catch (e) {}$/d' content.js > scripts/console-script.js
```

## Testing Checklist

Before submitting a PR, verify these all work:

- [ ] Text selection on question panel
- [ ] Ctrl+C on question text
- [ ] Right-click context menu
- [ ] Paste to Editor button + Ctrl+Shift+V
- [ ] Paste to Terminal button + Ctrl+Shift+B (with running program)
- [ ] Copy Output button + Ctrl+Shift+C
- [ ] Toggle on/off from popup
- [ ] Toolbar appears and is draggable
- [ ] No console errors in normal operation
- [ ] Debug mode toggle (Ctrl+Shift+D) works

## Questions?

Open an issue or reach out on [LinkedIn](https://www.linkedin.com/in/gaurav-tomar-630b2a316).
