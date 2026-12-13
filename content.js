(function () {
  "use strict";

  // prevent double-injection
  if (window.__gtUnlockActive) return;
  window.__gtUnlockActive = true;

  var VER = "2.0";
  var enabled = true;
  var debugMode = false;
  var retryCount = 0;
  var MAX_RETRIES = 50;
  var iframeCache = null;
  var iframeCacheTime = 0;
  var CACHE_TTL = 2000;
  var pasteHistory = [];
  var MAX_HISTORY = 20;
  var stats = { copies: 0, pastes: 0, termPastes: 0, unlocks: 0 };

  // ── safe wrapper — no function ever crashes the page ───────────
  function safe(fn, label) {
    return function () {
      try { return fn.apply(this, arguments); }
      catch (e) {
        if (debugMode) console.error("[GT Unlock:" + (label || "?") + "]", e);
        else console.warn("[GT Unlock]", e.message);
        return null;
      }
    };
  }

  // ── log helper ─────────────────────────────────────────────────
  function log() {
    if (!debugMode) return;
    var args = Array.prototype.slice.call(arguments);
    args.unshift("[GT Unlock]");
    console.log.apply(console, args);
  }

  // ── helpers ────────────────────────────────────────────────────
  function $(sel, ctx) {
    try { return (ctx || document).querySelector(sel); } catch (e) { return null; }
  }
  function $$(sel, ctx) {
    try { return Array.from((ctx || document).querySelectorAll(sel)); } catch (e) { return []; }
  }

  // ── wait for element with timeout ──────────────────────────────
  function waitFor(sel, ctx, timeout, cb) {
    var start = Date.now();
    var doc = ctx || document;
    function check() {
      var el = $(sel, doc);
      if (el) return cb(el);
      if (Date.now() - start > timeout) return cb(null);
      requestAnimationFrame(check);
    }
    check();
  }

  // ── throttle helper ────────────────────────────────────────────
  function throttle(fn, ms) {
    var last = 0;
    return function () {
      var now = Date.now();
      if (now - last < ms) return;
      last = now;
      return fn.apply(this, arguments);
    };
  }

  // ── iframe access with caching ─────────────────────────────────
  function getIframe(forceRefresh) {
    if (!forceRefresh && iframeCache && (Date.now() - iframeCacheTime < CACHE_TTL)) {
      try {
        if (iframeCache.doc && iframeCache.doc.body && iframeCache.win) return iframeCache;
      } catch (e) {}
    }
    var selectors = [
      'iframe[src*="solve"]',
      'iframe[src*="onlinegdb"]',
      'iframe[src*="editor"]',
      'iframe[src*="ide"]',
      'iframe[src*="compile"]',
      'iframe:not([src=""])',
      'iframe'
    ];
    for (var s = 0; s < selectors.length; s++) {
      var frames = $$(selectors[s]);
      for (var i = 0; i < frames.length; i++) {
        try {
          var d = frames[i].contentDocument;
          var w = frames[i].contentWindow;
          if (d && w && d.body) {
            iframeCache = { el: frames[i], doc: d, win: w };
            iframeCacheTime = Date.now();
            return iframeCache;
          }
        } catch (e) { /* cross-origin, skip */ }
      }
    }
    iframeCache = null;
    return null;
  }

  // ── deep iframe scan (recursive for nested iframes) ────────────
  function getDeepIframe(maxDepth) {
    maxDepth = maxDepth || 3;
    function scan(doc, depth) {
      if (depth > maxDepth) return null;
      var frames = $$("iframe", doc);
      for (var i = 0; i < frames.length; i++) {
        try {
          var d = frames[i].contentDocument;
          var w = frames[i].contentWindow;
          if (d && w && d.body) {
            if ($(".ace_editor", d) || $(".xterm", d) || d.getElementById("editor_1")) {
              return { el: frames[i], doc: d, win: w };
            }
            var deeper = scan(d, depth + 1);
            if (deeper) return deeper;
          }
        } catch (e) {}
      }
      return null;
    }
    return scan(document, 0);
  }

  // ── attribute blockers ─────────────────────────────────────────
  var blockAttrs = [
    "onmousedown", "onselectstart", "oncopy", "oncut",
    "onpaste", "oncontextmenu", "ondragstart", "ondrag",
    "ondrop", "onbeforecopy", "onbeforecut", "onbeforepaste"
  ];
  var blockEvents = [
    "copy", "cut", "paste", "selectstart", "mousedown",
    "mouseup", "contextmenu", "select", "dragstart",
    "beforecopy", "beforecut", "beforepaste"
  ];

  // ── remove inline event handlers from element + children ───────
  function deepCleanHandlers(el) {
    if (!el) return;
    try {
      blockAttrs.forEach(function (h) {
        try { el[h] = null; el.removeAttribute(h); } catch (e) {}
      });
      // also clean all direct children up to 3 levels deep
      var kids = el.children;
      if (kids && kids.length < 500) {
        for (var i = 0; i < Math.min(kids.length, 100); i++) {
          blockAttrs.forEach(function (h) {
            try { kids[i][h] = null; kids[i].removeAttribute(h); } catch (e) {}
          });
        }
      }
    } catch (e) {}
  }

  // ── unlock a document ──────────────────────────────────────────
  var unlockOuter = safe(function () {
    if (!document.body) return;
    deepCleanHandlers(document.body);
    deepCleanHandlers(document.documentElement);
    // also clean any wrapper divs that might have handlers
    var wrappers = $$("[onmousedown], [onselectstart], [oncopy], [oncut], [onpaste], [oncontextmenu]");
    wrappers.forEach(function (el) {
      deepCleanHandlers(el);
    });
    stats.unlocks++;
  }, "unlockOuter");

  // ── capture-phase unlock (registered once per document) ────────
  function registerCapture(doc, label) {
    if (doc.__gtCaptured) return;
    doc.__gtCaptured = true;
    blockEvents.forEach(function (evt) {
      doc.addEventListener(evt, function (e) {
        if (!enabled) return;
        var t = e.target;
        if (!t || !t.tagName) return;
        var tag = t.tagName;
        if (tag === "IFRAME" || tag === "TEXTAREA" || tag === "INPUT" || tag === "CANVAS") return;
        // don't interfere with ace editor or xterm
        try {
          if (t.closest && (t.closest(".ace_editor") || t.closest(".xterm") ||
              t.closest("#interactive-terminal-container") || t.closest(".terminal") ||
              t.closest(".ace_text-input") || t.closest("[class*='term']"))) return;
        } catch (e) {}
        e.stopPropagation();
      }, true);
    });
    log("capture registered:", label);
  }

  // ── inject user-select CSS ─────────────────────────────────────
  function injectCSS(doc, id) {
    try {
      if (doc.getElementById(id)) return;
      var s = doc.createElement("style");
      s.id = id;
      s.textContent =
        "body,html,body *:not(.ace_editor):not(.ace_editor *):not(.xterm *):not(.terminal *):not(canvas):not([contenteditable])" +
        "{user-select:auto!important;-webkit-user-select:auto!important;" +
        "-moz-user-select:auto!important;-ms-user-select:auto!important;}" +
        "body{pointer-events:auto!important;}" +
        "#gt-toolbar *{user-select:none!important;}";
      (doc.head || doc.documentElement).appendChild(s);
    } catch (e) {}
  }

  // ── Ctrl+C on question text (outer page) ───────────────────────
  document.addEventListener("keydown", function (e) {
    if (!enabled) return;
    if (!(e.ctrlKey || e.metaKey)) return;
    var sel = window.getSelection();
    if (e.key === "c" && sel && sel.toString().trim()) {
      try { navigator.clipboard.writeText(sel.toString()); } catch (e) {}
    }
  }, true);

  // ── iframe unlock ──────────────────────────────────────────────
  var unlockIframe = safe(function () {
    var r = getIframe();
    if (!r || !r.doc || !r.doc.body) {
      // try deep scan as fallback
      r = getDeepIframe();
      if (!r) return;
    }
    var d = r.doc;
    deepCleanHandlers(d.body);
    try { deepCleanHandlers(d.documentElement); } catch (e) {}
    // also clean all elements with inline handlers inside iframe
    var blocked = $$("[onmousedown], [onselectstart], [oncopy], [oncut], [onpaste]", d);
    blocked.forEach(function (el) { deepCleanHandlers(el); });
    injectCSS(d, "gt-ifr-css");
    registerCapture(d, "iframe");
  }, "unlockIframe");

  // ── find ace editor (exhaustive, 8 methods) ────────────────────
  var getAceEditor = safe(function (w, d) {
    if (!w || !d) return null;

    // 1. visible .ace_editor DOM elements with .env.editor
    var els = $$(".ace_editor", d);
    for (var i = 0; i < els.length; i++) {
      try {
        if (els[i].offsetHeight === 0 || els[i].style.display === "none") continue;
        if (els[i].env && els[i].env.editor) return els[i].env.editor;
      } catch (e) {}
    }

    // 2. any .ace_editor (hidden included), pick last
    for (var j = els.length - 1; j >= 0; j--) {
      try { if (els[j].env && els[j].env.editor) return els[j].env.editor; } catch (e) {}
    }

    // 3. window.ide numbered editors
    try {
      if (w.ide) {
        for (var k = 20; k >= 0; k--) {
          var key = "editor_" + k;
          if (w.ide[key] && typeof w.ide[key].getSession === "function") return w.ide[key];
        }
        if (w.ide.editor && typeof w.ide.editor.getSession === "function") return w.ide.editor;
      }
    } catch (e) {}

    // 4. window.env.editor
    try { if (w.env && w.env.editor) return w.env.editor; } catch (e) {}

    // 5. window.editor
    try { if (w.editor && typeof w.editor.getSession === "function") return w.editor; } catch (e) {}

    // 6. ace.edit on known IDs
    try {
      if (w.ace && w.ace.edit) {
        var ids = ["editor_2", "editor_1", "editor", "code-editor", "source"];
        for (var m = 0; m < ids.length; m++) {
          var el = d.getElementById(ids[m]);
          if (el) try { return w.ace.edit(el); } catch (e) {}
        }
      }
    } catch (e) {}

    // 7. search all window properties for ace instances
    try {
      var keys = Object.keys(w);
      for (var n = 0; n < keys.length; n++) {
        try {
          var v = w[keys[n]];
          if (v && typeof v === "object" && typeof v.getSession === "function" &&
              typeof v.insert === "function") return v;
        } catch (e) {}
      }
    } catch (e) {}

    // 8. ace.edit on any visible element with ace class
    try {
      if (w.ace && w.ace.edit) {
        for (var p = 0; p < els.length; p++) {
          if (els[p].id && els[p].offsetHeight > 0) {
            try { return w.ace.edit(els[p].id); } catch (e) {}
          }
        }
      }
    } catch (e) {}

    return null;
  }, "getAceEditor");

  // ── click solution tab (with better detection) ─────────────────
  var clickSolutionTab = safe(function (doc) {
    var selectors = [
      ".nav-tabs a", "[data-toggle='tab']", ".editor-tab",
      ".nav-tabs li a", ".nav-tabs li", ".tab-link",
      "[role='tab']", ".file-tab", ".editor-tabs a"
    ];
    var tabEls = [];
    selectors.forEach(function (s) {
      $$(s, doc).forEach(function (el) { tabEls.push(el); });
    });
    // remove duplicates
    var seen = [];
    tabEls = tabEls.filter(function (el) {
      if (seen.indexOf(el) !== -1) return false;
      seen.push(el);
      return true;
    });
    for (var i = 0; i < tabEls.length; i++) {
      try {
        var txt = tabEls[i].textContent.trim().toLowerCase();
        if (txt.indexOf("solution") !== -1 || txt.indexOf(".sh") !== -1) {
          tabEls[i].click();
          log("clicked tab:", txt);
          return true;
        }
      } catch (e) {}
    }
    return false;
  }, "clickSolutionTab");

  // ── clipboard helpers (with retry) ─────────────────────────────
  function readClip(cb, attempt) {
    attempt = attempt || 0;
    try {
      navigator.clipboard.readText().then(function (t) { cb(t); }).catch(function (err) {
        if (attempt < 2) {
          // retry after a small delay
          setTimeout(function () { readClip(cb, attempt + 1); }, 200);
          return;
        }
        notify("Allow clipboard - click the lock icon in address bar", "warn");
        cb(null);
      });
    } catch (e) {
      if (attempt < 2) {
        setTimeout(function () { readClip(cb, attempt + 1); }, 200);
        return;
      }
      notify("Clipboard API not available", "warn");
      cb(null);
    }
  }

  function writeClip(text, cb) {
    try {
      navigator.clipboard.writeText(text).then(function () {
        if (cb) cb(true);
      }).catch(function () {
        // fallback: execCommand
        try {
          var ta = document.createElement("textarea");
          ta.value = text;
          ta.style.cssText = "position:fixed;left:-9999px;top:-9999px;opacity:0";
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          document.body.removeChild(ta);
          if (cb) cb(true);
        } catch (e) { if (cb) cb(false); }
      });
    } catch (e) { if (cb) cb(false); }
  }

  // ── paste history tracker ──────────────────────────────────────
  function addToHistory(text, target) {
    pasteHistory.unshift({
      text: text.substring(0, 200),
      target: target,
      time: new Date().toLocaleTimeString()
    });
    if (pasteHistory.length > MAX_HISTORY) pasteHistory.pop();
  }

  // ── notification toast (improved) ──────────────────────────────
  function notify(text, type) {
    try {
      var old = $("#gt-toast");
      if (old) old.remove();
      var t = document.createElement("div");
      t.id = "gt-toast";
      var bg = type === "warn" ? "#e74c3c" : type === "info" ? "#3498db" : "#27ae60";
      var icon = type === "warn" ? "⚠" : type === "info" ? "ℹ" : "✔";
      t.style.cssText =
        "position:fixed;top:16px;right:16px;z-index:999999;padding:12px 20px;" +
        "border-radius:10px;font:600 13px/1.4 system-ui,Arial,sans-serif;color:#fff;" +
        "background:" + bg + ";box-shadow:0 6px 24px rgba(0,0,0,.35);" +
        "animation:gtFadeIn .25s ease;pointer-events:none;max-width:360px;" +
        "backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.15);";
      t.textContent = icon + " " + text;
      document.body.appendChild(t);
      setTimeout(function () { try { t.style.opacity = "0"; t.style.transition = "opacity .3s"; } catch (e) {} }, 2500);
      setTimeout(function () { try { t.remove(); } catch (e) {} }, 2900);
    } catch (e) {}
  }

  // ── toolbar UI (advanced) ──────────────────────────────────────
  function buildToolbar() {
    try {
      var old = $("#gt-toolbar");
      if (old) old.remove();
    } catch (e) {}

    // animation keyframes
    if (!$("#gt-keyframes")) {
      var kf = document.createElement("style");
      kf.id = "gt-keyframes";
      kf.textContent =
        "@keyframes gtFadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}" +
        "@keyframes gtPulse{0%,100%{box-shadow:0 2px 8px rgba(0,0,0,.25)}50%{box-shadow:0 2px 16px rgba(39,174,96,.5)}}" +
        "@keyframes gtSpin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}";
      document.head.appendChild(kf);
    }

    var bar = document.createElement("div");
    bar.id = "gt-toolbar";
    bar.style.cssText =
      "position:fixed;bottom:14px;right:14px;z-index:999999;" +
      "display:flex;gap:0;align-items:stretch;" +
      "font-family:system-ui,-apple-system,Arial,sans-serif;" +
      "border-radius:10px;overflow:hidden;" +
      "box-shadow:0 4px 20px rgba(0,0,0,.35);" +
      "animation:gtFadeIn .3s ease;" +
      "backdrop-filter:blur(4px);";

    // drag support
    var isDragging = false, dragX = 0, dragY = 0;
    bar.addEventListener("mousedown", function (e) {
      if (e.target.tagName === "BUTTON") return;
      isDragging = true;
      dragX = e.clientX - bar.getBoundingClientRect().left;
      dragY = e.clientY - bar.getBoundingClientRect().top;
      bar.style.cursor = "grabbing";
    });
    document.addEventListener("mousemove", function (e) {
      if (!isDragging) return;
      bar.style.left = (e.clientX - dragX) + "px";
      bar.style.right = "auto";
      bar.style.top = (e.clientY - dragY) + "px";
      bar.style.bottom = "auto";
    });
    document.addEventListener("mouseup", function () {
      isDragging = false;
      bar.style.cursor = "";
    });

    function addBtn(id, icon, label, bg, hoverBg, tooltip) {
      var b = document.createElement("button");
      b.id = id;
      b.title = tooltip || label;
      b.innerHTML = '<span style="font-size:15px;margin-right:5px">' + icon + "</span>" + label;
      b.style.cssText =
        "padding:9px 14px;border:none;font-size:12px;font-weight:600;" +
        "cursor:pointer;color:#fff;background:" + bg + ";" +
        "display:flex;align-items:center;white-space:nowrap;" +
        "transition:background .15s,transform .1s;outline:none;";
      b.onmouseenter = function () { b.style.background = hoverBg; };
      b.onmouseleave = function () { b.style.background = bg; };
      b.onmousedown = function (e) { e.stopPropagation(); b.style.transform = "scale(.96)"; };
      b.onmouseup = function () { b.style.transform = "scale(1)"; };
      bar.appendChild(b);
      return b;
    }

    function addDiv() {
      var d = document.createElement("div");
      d.style.cssText = "width:1px;background:rgba(255,255,255,.15);";
      bar.appendChild(d);
    }

    var copyBtn = addBtn("gt-copy", "📋", "Copy Output", "#27ae60", "#2ecc71", "Copy terminal/stdout output (Ctrl+Shift+C)");
    addDiv();
    var pasteBtn = addBtn("gt-paste", "📌", "Paste to Editor", "#2980b9", "#3498db", "Paste clipboard to solution.sh (Ctrl+Shift+V)");
    addDiv();
    var pasteTermBtn = addBtn("gt-paste-term", "⌨️", "Paste to Terminal", "#8e44ad", "#9b59b6", "Paste to interactive terminal (Ctrl+Shift+B)");

    // status dot
    var dot = document.createElement("div");
    dot.id = "gt-dot";
    dot.title = "GT Unlock v" + VER + " Active | Click for stats";
    dot.style.cssText =
      "width:10px;height:10px;border-radius:50%;background:#2ecc71;" +
      "margin:0 10px;flex-shrink:0;animation:gtPulse 2s ease infinite;cursor:pointer;";
    dot.onclick = function () {
      notify("Copies: " + stats.copies + " | Pastes: " + stats.pastes +
             " | Terminal: " + stats.termPastes + " | Unlocks: " + stats.unlocks, "info");
    };
    bar.appendChild(dot);

    document.body.appendChild(bar);

    // ── COPY OUTPUT (enhanced) ───────────────────────────────────
    copyBtn.onclick = safe(function () {
      var r = getIframe() || getDeepIframe();
      if (!r) { notify("Page not ready - wait for iframe to load", "warn"); return; }
      var d = r.doc, w = r.win, text = "";

      // 1. xterm buffer (interactive terminal)
      try {
        if (w.term && w.term.buffer) {
          var buf = w.term.buffer.active || w.term.buffer;
          var lines = [];
          for (var i = 0; i < buf.length; i++) {
            var ln = buf.getLine(i);
            if (ln) {
              var line = ln.translateToString(true);
              if (line) lines.push(line);
            }
          }
          text = lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
        }
      } catch (e) { log("xterm buffer read failed:", e.message); }

      // 2. xterm selection
      if (!text) {
        try { if (w.term && w.term.getSelection) text = (w.term.getSelection() || "").trim(); } catch (e) {}
      }

      // 3. stdout/stderr containers (expanded selectors)
      if (!text) {
        try {
          var outSels = [
            "#stdout-container pre.msg", "#stdout-container pre",
            "#tab-stdout pre", "#stderr-container pre.msg",
            "#output pre", ".output-panel pre", ".result pre",
            "#stdout pre", "#stderr pre", ".compile-output pre",
            "#execution-output pre", ".run-output pre"
          ];
          $$(outSels.join(", "), d).forEach(function (p) {
            var t = p.textContent.trim();
            if (t) text += (text ? "\n" : "") + t;
          });
        } catch (e) {}
      }

      // 4. bottom component
      if (!text) {
        try {
          var bc = d.getElementById("bottom-component");
          if (bc) {
            var pre = bc.querySelector("pre");
            if (pre && pre.textContent.trim()) text = pre.textContent.trim();
          }
        } catch (e) {}
      }

      // 5. any div/pre with output class
      if (!text) {
        try {
          $$("[class*='output'] pre, [class*='result'] pre, [id*='output'] pre", d).forEach(function (p) {
            var t = p.textContent.trim();
            if (t && t.length > 1) text += (text ? "\n" : "") + t;
          });
        } catch (e) {}
      }

      // 6. selected text inside iframe
      if (!text) {
        try { var s = w.getSelection(); if (s && s.toString().trim()) text = s.toString().trim(); } catch (e) {}
      }

      // 7. selected text on outer page (question text)
      if (!text) {
        try { var os = window.getSelection(); if (os && os.toString().trim()) text = os.toString().trim(); } catch (e) {}
      }

      if (!text) { notify("No output - run your code first", "warn"); return; }
      writeClip(text, function (ok) {
        if (ok) {
          stats.copies++;
          addToHistory(text, "copy");
        }
        notify(ok ? "Output copied! (" + text.length + " chars)" : "Copy failed", ok ? "ok" : "warn");
      });
    }, "copyOutput");

    // ── PASTE TO EDITOR (solution.sh) — enhanced ─────────────────
    pasteBtn.onclick = safe(function () {
      var r = getIframe() || getDeepIframe();
      if (!r) { notify("Page not ready - wait for iframe to load", "warn"); return; }
      readClip(function (clip) {
        if (!clip) { notify("Clipboard is empty", "warn"); return; }

        // click solution.sh tab
        clickSolutionTab(r.doc);

        // try with increasing delays for tab switch
        var delays = [200, 400, 700];
        var attempt = 0;

        function tryPaste() {
          var editor = getAceEditor(r.win, r.doc);
          if (editor) {
            try {
              var session = editor.getSession();
              var val = session.getValue().trim();
              // if empty or placeholder, replace all
              if (!val || val.length < 60 ||
                  /^(#|\/\/)?\s*(write|type|enter|your)\s*(your)?\s*(code|solution|answer)/i.test(val) ||
                  /^(#|\/\/)?\s*start/i.test(val)) {
                session.setValue(clip);
              } else {
                editor.navigateFileEnd();
                editor.insert("\n" + clip);
              }
              editor.clearSelection();
              editor.focus();
              stats.pastes++;
              addToHistory(clip, "editor");
              notify("Pasted to solution.sh! (" + clip.length + " chars)", "ok");
              return true;
            } catch (e) { log("ace paste failed:", e.message); }
          }

          // fallback 1: visible ace_text-input, use execCommand
          var inputs = $$(".ace_text-input", r.doc);
          for (var i = 0; i < inputs.length; i++) {
            try {
              var parent = inputs[i].closest(".ace_editor");
              if (!parent || parent.offsetHeight === 0) continue;
              inputs[i].focus();
              if (r.doc.execCommand("insertText", false, clip)) {
                stats.pastes++;
                addToHistory(clip, "editor-exec");
                notify("Pasted to editor!", "ok");
                return true;
              }
              inputs[i].value = clip;
              inputs[i].dispatchEvent(new InputEvent("input", {
                bubbles: true, data: clip, inputType: "insertText"
              }));
              stats.pastes++;
              addToHistory(clip, "editor-input");
              notify("Pasted to editor!", "ok");
              return true;
            } catch (e) {}
          }

          // fallback 2: active textarea
          try {
            var active = r.doc.activeElement;
            if (active && (active.tagName === "TEXTAREA" || active.classList.contains("ace_text-input"))) {
              active.focus();
              r.doc.execCommand("insertText", false, clip);
              stats.pastes++;
              addToHistory(clip, "editor-active");
              notify("Pasted!", "ok");
              return true;
            }
          } catch (e) {}

          return false;
        }

        function attemptPaste() {
          if (tryPaste()) return;
          attempt++;
          if (attempt < delays.length) {
            setTimeout(attemptPaste, delays[attempt]);
          } else {
            // last resort: try force-refreshing iframe cache
            getIframe(true);
            if (!tryPaste()) {
              notify("Click on solution.sh tab first, then try again", "warn");
            }
          }
        }

        setTimeout(attemptPaste, delays[0]);
      });
    }, "pasteEditor");

    // ── PASTE TO TERMINAL (xterm.js) — 8 methods ─────────────────
    pasteTermBtn.onclick = safe(function () {
      var r = getIframe() || getDeepIframe();
      if (!r) { notify("Page not ready - wait for iframe to load", "warn"); return; }
      readClip(function (clip) {
        if (!clip) { notify("Clipboard is empty", "warn"); return; }
        var w = r.win, d = r.doc;

        // Method 1: xterm.js paste() API
        try {
          if (w.term && typeof w.term.paste === "function") {
            w.term.paste(clip);
            stats.termPastes++;
            addToHistory(clip, "terminal-paste");
            notify("Pasted to terminal!", "ok");
            return;
          }
        } catch (e) { log("M1 fail:", e.message); }

        // Method 2: xterm core handler
        try {
          if (w.term && w.term._core && typeof w.term._core.handler === "function") {
            w.term._core.handler(clip);
            stats.termPastes++;
            addToHistory(clip, "terminal-handler");
            notify("Pasted to terminal!", "ok");
            return;
          }
        } catch (e) { log("M2 fail:", e.message); }

        // Method 3: xterm core _onData
        try {
          if (w.term && w.term._core && w.term._core._onData) {
            w.term._core._onData.fire(clip);
            stats.termPastes++;
            addToHistory(clip, "terminal-ondata");
            notify("Pasted to terminal!", "ok");
            return;
          }
        } catch (e) { log("M3 fail:", e.message); }

        // Method 4: xterm write method
        try {
          if (w.term && typeof w.term.write === "function") {
            w.term.write(clip);
            stats.termPastes++;
            addToHistory(clip, "terminal-write");
            notify("Pasted to terminal!", "ok");
            return;
          }
        } catch (e) { log("M4 fail:", e.message); }

        // Method 5: ClipboardEvent on helper textarea
        try {
          var hta = $(".xterm-helper-textarea", d);
          if (hta) {
            hta.focus();
            var dt = new DataTransfer();
            dt.setData("text/plain", clip);
            var pe = new ClipboardEvent("paste", { bubbles: true, cancelable: true, clipboardData: dt });
            hta.dispatchEvent(pe);
            stats.termPastes++;
            addToHistory(clip, "terminal-clipboard");
            notify("Pasted to terminal!", "ok");
            return;
          }
        } catch (e) {
          // older browser fallback
          try {
            var hta2 = $(".xterm-helper-textarea", d);
            if (hta2) {
              hta2.focus();
              var pe2 = new Event("paste", { bubbles: true, cancelable: true });
              pe2.clipboardData = { getData: function () { return clip; } };
              hta2.dispatchEvent(pe2);
              stats.termPastes++;
              addToHistory(clip, "terminal-event");
              notify("Pasted to terminal!", "ok");
              return;
            }
          } catch (e2) { log("M5b fail:", e2.message); }
        }

        // Method 6: keyboard event simulation
        try {
          var target = $(".xterm-helper-textarea", d) || $(".xterm", d);
          if (target) {
            target.focus();
            for (var c = 0; c < clip.length; c++) {
              var ch = clip[c];
              var kd = new KeyboardEvent("keypress", {
                key: ch, char: ch, charCode: ch.charCodeAt(0),
                keyCode: ch.charCodeAt(0), which: ch.charCodeAt(0),
                bubbles: true
              });
              target.dispatchEvent(kd);
            }
            stats.termPastes++;
            addToHistory(clip, "terminal-keypress");
            notify("Pasted to terminal!", "ok");
            return;
          }
        } catch (e) { log("M6 fail:", e.message); }

        // Method 7: char-by-char via handler
        try {
          if (w.term && w.term._core) {
            var handler = w.term._core.handler || w.term._core._inputHandler;
            if (typeof handler === "function") {
              for (var c2 = 0; c2 < clip.length; c2++) {
                handler.call(w.term._core, clip[c2]);
              }
              stats.termPastes++;
              addToHistory(clip, "terminal-char");
              notify("Pasted to terminal!", "ok");
              return;
            }
          }
        } catch (e) { log("M7 fail:", e.message); }

        // Method 8: stdin textarea (non-interactive / Text mode)
        try {
          var stdinSels = [
            "#input-textarea", "[name='stdin']", "#stdin",
            ".stdin-input", "#interactive-stdin", "textarea.stdin"
          ];
          for (var si = 0; si < stdinSels.length; si++) {
            var stdin = $(stdinSels[si], d);
            if (stdin) {
              stdin.focus();
              stdin.value += clip;
              stdin.dispatchEvent(new Event("input", { bubbles: true }));
              stdin.dispatchEvent(new Event("change", { bubbles: true }));
              stats.termPastes++;
              addToHistory(clip, "stdin");
              notify("Pasted to stdin input!", "ok");
              return;
            }
          }
        } catch (e) { log("M8 fail:", e.message); }

        notify("Terminal not found - click Run first (use Interactive Console mode)", "warn");
      });
    }, "pasteTerm");
  }

  // ── keyboard shortcuts ─────────────────────────────────────────
  document.addEventListener("keydown", function (e) {
    if (!enabled) return;
    if (!(e.ctrlKey || e.metaKey) || !e.shiftKey) return;
    try {
      var k = e.key.toUpperCase();
      if (k === "V") { e.preventDefault(); var b1 = $("#gt-paste"); if (b1) b1.click(); }
      if (k === "B") { e.preventDefault(); var b2 = $("#gt-paste-term"); if (b2) b2.click(); }
      if (k === "C") { e.preventDefault(); var b3 = $("#gt-copy"); if (b3) b3.click(); }
      if (k === "D") {
        e.preventDefault();
        debugMode = !debugMode;
        notify("Debug mode: " + (debugMode ? "ON" : "OFF"), "info");
      }
    } catch (e) {}
  }, true);

  // ── right-click context menu restore ───────────────────────────
  document.addEventListener("contextmenu", function (e) {
    if (!enabled) return;
    e.stopImmediatePropagation();
  }, true);

  // ── storage: listen for toggle from popup ──────────────────────
  try {
    if (typeof chrome !== "undefined" && chrome.storage) {
      chrome.storage.onChanged.addListener(function (changes) {
        if (changes.gtEnabled) {
          enabled = changes.gtEnabled.newValue !== false;
          var dot = $("#gt-dot");
          if (dot) {
            dot.style.background = enabled ? "#2ecc71" : "#e74c3c";
            dot.style.animation = enabled ? "gtPulse 2s ease infinite" : "none";
          }
          notify(enabled ? "GT Unlock enabled" : "GT Unlock paused", "info");
        }
      });
      chrome.storage.local.get("gtEnabled", function (data) {
        if (data.gtEnabled === false) enabled = false;
      });
    }
  } catch (e) {}

  // ── self-healing: re-inject if DOM gets wiped ──────────────────
  var selfHealCheck = throttle(function () {
    if (!enabled) return;
    try {
      unlockOuter();
      unlockIframe();
      if (!$("#gt-toolbar") && document.body) {
        log("toolbar missing, rebuilding...");
        buildToolbar();
        retryCount++;
      }
      // re-attach iframe listeners if new iframes appeared
      $$("iframe").forEach(function (f) {
        if (f.__gtWatched) return;
        f.__gtWatched = true;
        f.addEventListener("load", function () {
          setTimeout(function () { try { unlockIframe(); } catch (e) {} }, 300);
          setTimeout(function () { try { unlockIframe(); } catch (e) {} }, 1000);
        });
      });
    } catch (e) {}
  }, 2000);

  // ── init with retry cascade ────────────────────────────────────
  function fullInit() {
    unlockOuter();
    injectCSS(document, "gt-css");
    registerCapture(document, "outer");
    unlockIframe();
    if (!$("#gt-toolbar")) buildToolbar();
  }

  // run now
  if (document.body) {
    fullInit();
  } else {
    document.addEventListener("DOMContentLoaded", fullInit);
  }

  // cascade retries for late-loading iframes
  var retryDelays = [500, 1000, 2000, 3000, 5000];
  retryDelays.forEach(function (ms) {
    setTimeout(fullInit, ms);
  });

  // periodic self-heal every 4 seconds
  setInterval(selfHealCheck, 4000);

  // mutation observer for dynamic content (throttled)
  try {
    var mutationHandler = throttle(function () {
      if (!enabled) return;
      try { unlockIframe(); } catch (e) {}
    }, 500);
    new MutationObserver(mutationHandler)
      .observe(document.body || document.documentElement, { childList: true, subtree: true });
  } catch (e) {}

  // watch all existing iframes
  try {
    $$("iframe").forEach(function (f) {
      f.__gtWatched = true;
      f.addEventListener("load", function () {
        setTimeout(function () { try { unlockIframe(); } catch (e) {} }, 300);
        setTimeout(function () { try { unlockIframe(); } catch (e) {} }, 1000);
      });
    });
  } catch (e) {}

  // page visibility: re-unlock when tab becomes active again
  try {
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden && enabled) {
        setTimeout(function () {
          unlockOuter();
          unlockIframe();
        }, 200);
      }
    });
  } catch (e) {}

  // expose debug API on window for power users
  try {
    window.__gtUnlock = {
      version: VER,
      stats: function () { return stats; },
      history: function () { return pasteHistory; },
      debug: function (on) { debugMode = on !== false; return debugMode; },
      reInit: fullInit,
      getEditor: function () {
        var r = getIframe();
        return r ? getAceEditor(r.win, r.doc) : null;
      }
    };
  } catch (e) {}

  console.log(
    "%c GT UNLOCK v" + VER + " %c Extension loaded — Copy Output | Paste to Editor (Ctrl+Shift+V) | Paste to Terminal (Ctrl+Shift+B) | Debug (Ctrl+Shift+D)",
    "background:#27ae60;color:white;font-weight:bold;padding:5px 10px;border-radius:4px 0 0 4px;font-size:13px;",
    "background:#2c3e50;color:#ecf0f1;padding:5px 10px;border-radius:0 4px 4px 0;font-size:13px;"
  );
})();
