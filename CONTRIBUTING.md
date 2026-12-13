# Contributing to GT Unlock

Thanks for your interest in contributing! Here's how to get started.

## Reporting Bugs

If something isn't working:

1. Open an [Issue](https://github.com/GyaanFlow/gt-unlock-onlinegdb/issues/new)
2. Describe the problem clearly — what you expected vs what happened
3. Include your browser name and version
4. Paste any error messages from the browser console (F12 > Console)
5. If possible, include a screenshot

## Suggesting Features

Open an Issue with the label "enhancement" and describe what you'd like to see.

## Submitting Changes

1. Fork the repo and create a branch from `main`:
   ```bash
   git checkout -b fix/your-fix-name
   ```

2. Make your changes. Keep them focused — one fix or feature per PR.

3. Test your changes:
   - Load the extension in Chrome via `chrome://extensions` > Load unpacked
   - Open an OnlineGDB assignment page
   - Verify copy, paste to editor, paste to terminal all work
   - Check the browser console for errors

4. Commit with a clear message:
   ```bash
   git commit -m "fix: describe what you fixed"
   ```

5. Push and open a Pull Request.

## Code Style

- Plain ES5 JavaScript (no build step, no transpiling)
- Wrap functions in the `safe()` wrapper to prevent page crashes
- Keep variable names simple and readable
- Minimal comments — only where the logic is non-obvious
- No external dependencies

## Questions?

Open an Issue or reach out on [LinkedIn](https://www.linkedin.com/in/gaurav-tomar-630b2a316).
