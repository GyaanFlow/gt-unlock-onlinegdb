(function () {
  "use strict";

  // prevent double-injection
  if (window.__gtUnlockActive) return;
  window.__gtUnlockActive = true;

  var VER = "1.0";
  var enabled = true;

  // ── safe wrapper — no function ever crashes the page ───────────
  function safe(fn) {
    return function () {
      try { return fn.apply(this, arguments); }
      catch (e) { console.warn("[GT Unlock]", e.message); return null; }
    };
  }

  // ── helpers ────────────────────────────────────────────────────
  function $(sel, ctx) {
    try { return (ctx || document).querySelector(sel); } catch (e) { return null; }
  }
  function $$(sel, ctx) {
    try { return Array.from((ctx || document).querySelectorAll(sel)); } catch (e) { return []; }
  }

  // ── iframe access (retries across iframes) ─────────────────────
  function getIframe() {
    var selectors = [
      'iframe[src*="solve"]',
      'iframe[src*="onlinegdb"]',
      'iframe[src*="editor"]',
      'iframe:not([src=""])'
    ];
    for (var s = 0; s < selectors.length; s++) {
      var frames = $$(selectors[s]);
      for (var i = 0; i < frames.length; i++) {
        try {
          var d = frames[i].contentDocument;
          var w = frames[i].contentWindow;
          if (d && w && d.body) return { el: frames[i], doc: d, win: w };
        } catch (e) { /* cross-origin, skip */ }
      }
    }
    return null;
  }

  // ── attribute blockers ─────────────────────────────────────────
  var blockAttrs = [
    "onmousedown", "onselectstart", "oncopy", "oncut",
    "onpaste", "oncontextmenu", "ondragstart", "ondrag"
  ];
  var blockEvents = [
    "copy", "cut", "paste", "selectstart", "mousedown",
    "mouseup", "contextmenu", "select", "dragstart"
  ];

  // ── unlock a document ──────────────────────────────────────────
  var unlockOuter = safe(function () {
    if (!document.body) return;
    blockAttrs.forEach(function (h) {
      try { document.body[h] = null; document.body.removeAttribute(h); } catch (e) {}
    });
    // also check html element
    blockAttrs.forEach(function (h) {
      try { document.documentElement[h] = null; document.documentElement.removeAttribute(h); } catch (e) {}
    });
  });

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
              t.closest("#interactive-terminal-container") || t.closest(".terminal"))) return;
        } catch (e) {}
        e.stopPropagation();
      }, true);
    });
  }

  // ── inject user-select CSS ─────────────────────────────────────
  function injectCSS(doc, id) {
    try {
      if (doc.getElementById(id)) return;
      var s = doc.createElement("style");
      s.id = id;
      s.textContent =
        "body,html,body *:not(.ace_editor):not(.ace_editor *):not(.xterm *):not(.terminal *):not(canvas)" +
        "{user-select:auto!important;-webkit-user-select:auto!important;" +
        "-moz-user-select:auto!important;-ms-user-select:auto!important;}" +
        "body{pointer-events:auto!important;}";
      (doc.head || doc.documentElement).appendChild(s);
    } catch (e) {}
  }

  // ── Ctrl+C on question text ────────────────────────────────────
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
    if (!r || !r.doc || !r.doc.body) return;
    var d = r.doc;
    blockAttrs.forEach(function (h) {
      try { d.body[h] = null; d.body.removeAttribute(h); } catch (e) {}
    });
    try {
      blockAttrs.forEach(function (h) {
        try { d.documentElement[h] = null; d.documentElement.removeAttribute(h); } catch (e) {}
      });
    } catch (e) {}
    injectCSS(d, "gt-ifr-css");
    registerCapture(d, "iframe");
  });

  // ── find ace editor (exhaustive, safe) ─────────────────────────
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
        for (var k = 10; k >= 0; k--) {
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
        var ids = ["editor_2", "editor_1", "editor"];
        for (var m = 0; m < ids.length; m++) {
          var el = d.getElementById(ids[m]);
          if (el) try { return w.ace.edit(el); } catch (e) {}
        }
      }
    } catch (e) {}

    return null;
  });

  // ── click solution tab ─────────────────────────────────────────
  var clickSolutionTab = safe(function (doc) {
    var tabs = $$(".nav-tabs a, [data-toggle='tab'], .editor-tab, .nav-tabs li a, .nav-tabs li", doc);
    for (var i = 0; i < tabs.length; i++) {
      try {
        var txt = tabs[i].textContent.trim().toLowerCase();
        if (txt.indexOf("solution") !== -1) { tabs[i].click(); return true; }
      } catch (e) {}
    }
    return false;
  });

  // ── clipboard helpers ──────────────────────────────────────────
  function readClip(cb) {
    try {
      navigator.clipboard.readText().then(function (t) { cb(t); }).catch(function () {
        notify("⚠️ Allow clipboard — click 🔒 in address bar", "warn");
        cb(null);
      });
    } catch (e) {
      notify("⚠️ Clipboard API not available", "warn");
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

  // ── notification toast ─────────────────────────────────────────
  function notify(text, type) {
    try {
      var old = $("#gt-toast");
      if (old) old.remove();
      var t = document.createElement("div");
      t.id = "gt-toast";
      var bg = type === "warn" ? "#e74c3c" : type === "info" ? "#3498db" : "#27ae60";
      t.style.cssText =
        "position:fixed;top:16px;right:16px;z-index:999999;padding:10px 18px;" +
        "border-radius:8px;font:600 13px/1.4 system-ui,Arial,sans-serif;color:#fff;" +
        "background:" + bg + ";box-shadow:0 4px 16px rgba(0,0,0,.3);" +
        "animation:gtFadeIn .25s ease;pointer-events:none;max-width:320px;";
      t.textContent = text;
      document.body.appendChild(t);
      setTimeout(function () { try { t.style.opacity = "0"; t.style.transition = "opacity .3s"; } catch (e) {} }, 2200);
      setTimeout(function () { try { t.remove(); } catch (e) {} }, 2600);
    } catch (e) {}
  }

  // ── toolbar UI ─────────────────────────────────────────────────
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
        "@keyframes gtPulse{0%,100%{box-shadow:0 2px 8px rgba(0,0,0,.25)}50%{box-shadow:0 2px 16px rgba(39,174,96,.5)}}";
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
      "animation:gtFadeIn .3s ease;";

    function addBtn(id, icon, label, bg, hoverBg) {
      var b = document.createElement("button");
      b.id = id;
      b.innerHTML = '<span style="font-size:15px;margin-right:5px">' + icon + "</span>" + label;
      b.style.cssText =
        "padding:9px 14px;border:none;font-size:12px;font-weight:600;" +
        "cursor:pointer;color:#fff;background:" + bg + ";" +
        "display:flex;align-items:center;white-space:nowrap;" +
        "transition:background .15s,transform .1s;outline:none;";
      b.onmouseenter = function () { b.style.background = hoverBg; };
      b.onmouseleave = function () { b.style.background = bg; };
      b.onmousedown = function () { b.style.transform = "scale(.96)"; };
      b.onmouseup = function () { b.style.transform = "scale(1)"; };
      bar.appendChild(b);
      return b;
    }

    function addDiv() {
      var d = document.createElement("div");
      d.style.cssText = "width:1px;background:rgba(255,255,255,.2);";
      bar.appendChild(d);
    }

    var copyBtn = addBtn("gt-copy", "📋", "Copy Output", "#27ae60", "#2ecc71");
    addDiv();
    var pasteBtn = addBtn("gt-paste", "📌", "Paste to Editor", "#2980b9", "#3498db");
    addDiv();
    var pasteTermBtn = addBtn("gt-paste-term", "⌨️", "Paste to Terminal", "#8e44ad", "#9b59b6");

    // status dot
    var dot = document.createElement("div");
    dot.id = "gt-dot";
    dot.title = "GT Unlock Active";
    dot.style.cssText =
      "width:8px;height:8px;border-radius:50%;background:#2ecc71;" +
      "margin:0 10px;flex-shrink:0;animation:gtPulse 2s ease infinite;";
    bar.appendChild(dot);

    document.body.appendChild(bar);

    // ── COPY OUTPUT ──────────────────────────────────────────────
    copyBtn.onclick = safe(function () {
      var r = getIframe();
      if (!r) { notify("⚠️ Page not ready — wait for iframe to load", "warn"); return; }
      var d = r.doc, w = r.win, text = "";

      // 1. xterm buffer (interactive terminal running)
      try {
        if (w.term && w.term.buffer) {
          var buf = w.term.buffer.active || w.term.buffer;
          var lines = [];
          for (var i = 0; i < buf.length; i++) {
            var ln = buf.getLine(i);
            if (ln) lines.push(ln.translateToString(true));
          }
          text = lines.join("\n").trim();
        }
      } catch (e) {}

      // 2. xterm selection
      if (!text) {
        try { if (w.term && w.term.getSelection) text = (w.term.getSelection() || "").trim(); } catch (e) {}
      }

      // 3. stdout/stderr containers
      if (!text) {
        try {
          $$("#stdout-container pre.msg, #stdout-container pre, #tab-stdout pre, #stderr-container pre.msg, #output pre", d)
            .forEach(function (p) {
              var t = p.textContent.trim();
              if (t) text += (text ? "\n" : "") + t;
            });
        } catch (e) {}
      }

      // 4. any visible output in bottom component
      if (!text) {
        try {
          var bc = d.getElementById("bottom-component");
          if (bc) {
            var pre = bc.querySelector("pre");
            if (pre && pre.textContent.trim()) text = pre.textContent.trim();
          }
        } catch (e) {}
      }

      // 5. selected text inside iframe
      if (!text) {
        try { var s = w.getSelection(); if (s && s.toString().trim()) text = s.toString().trim(); } catch (e) {}
      }

      // 6. selected text on outer page (question text)
      if (!text) {
        try { var os = window.getSelection(); if (os && os.toString().trim()) text = os.toString().trim(); } catch (e) {}
      }

      if (!text) { notify("⚠️ No output — run your code first", "warn"); return; }
      writeClip(text, function (ok) {
        notify(ok ? "✅ Output copied to clipboard!" : "⚠️ Copy failed", ok ? "ok" : "warn");
      });
    });

    // ── PASTE TO EDITOR (solution.sh) ────────────────────────────
    pasteBtn.onclick = safe(function () {
      var r = getIframe();
      if (!r) { notify("⚠️ Page not ready — wait for iframe to load", "warn"); return; }
      readClip(function (clip) {
        if (!clip) { notify("⚠️ Clipboard is empty", "warn"); return; }

        // click solution.sh tab
        clickSolutionTab(r.doc);

        // small delay for tab switch
        setTimeout(safe(function () {
          // try Ace API first
          var editor = getAceEditor(r.win, r.doc);
          if (editor) {
            try {
              var session = editor.getSession();
              var val = session.getValue().trim();
              // if empty or placeholder, replace all
              if (!val || /^(#|\/\/)?\s*(write|type|enter)\s*(your)?\s*(code|solution)/i.test(val)) {
                session.setValue(clip);
              } else {
                // insert at cursor
                editor.insert(clip);
              }
              editor.focus();
              notify("✅ Pasted to solution.sh!", "ok");
              return;
            } catch (e) {}
          }

          // fallback 1: find visible ace_text-input, use execCommand
          var inputs = $$(".ace_text-input", r.doc);
          for (var i = 0; i < inputs.length; i++) {
            try {
              var parent = inputs[i].closest(".ace_editor");
              if (!parent || parent.offsetHeight === 0) continue;
              inputs[i].focus();
              if (r.doc.execCommand("insertText", false, clip)) {
                notify("✅ Pasted to editor!", "ok");
                return;
              }
              // manual fallback
              inputs[i].value = clip;
              inputs[i].dispatchEvent(new InputEvent("input", {
                bubbles: true, data: clip, inputType: "insertText"
              }));
              notify("✅ Pasted to editor!", "ok");
              return;
            } catch (e) {}
          }

          // fallback 2: find any focused/active textarea in iframe
          try {
            var active = r.doc.activeElement;
            if (active && (active.tagName === "TEXTAREA" || active.classList.contains("ace_text-input"))) {
              active.focus();
              r.doc.execCommand("insertText", false, clip);
              notify("✅ Pasted!", "ok");
              return;
            }
          } catch (e) {}

          notify("⚠️ Click on solution.sh tab first, then try again", "warn");
        }), 350);
      });
    });

    // ── PASTE TO TERMINAL (xterm.js) ─────────────────────────────
    pasteTermBtn.onclick = safe(function () {
      var r = getIframe();
      if (!r) { notify("⚠️ Page not ready — wait for iframe to load", "warn"); return; }
      readClip(function (clip) {
        if (!clip) { notify("⚠️ Clipboard is empty", "warn"); return; }
        var w = r.win, d = r.doc;

        // Method 1: xterm.js paste() API (best)
        try {
          if (w.term && typeof w.term.paste === "function") {
            w.term.paste(clip);
            notify("✅ Pasted to terminal!", "ok");
            return;
          }
        } catch (e) {}

        // Method 2: xterm core handler (direct write)
        try {
          if (w.term && w.term._core && typeof w.term._core.handler === "function") {
            w.term._core.handler(clip);
            notify("✅ Pasted to terminal!", "ok");
            return;
          }
        } catch (e) {}

        // Method 3: xterm core _onData (older xterm versions)
        try {
          if (w.term && w.term._core && w.term._core._onData) {
            w.term._core._onData.fire(clip);
            notify("✅ Pasted to terminal!", "ok");
            return;
          }
        } catch (e) {}

        // Method 4: dispatch ClipboardEvent on xterm helper textarea
        try {
          var hta = $(".xterm-helper-textarea", d);
          if (hta) {
            hta.focus();
            var dt = new DataTransfer();
            dt.setData("text/plain", clip);
            var pe = new ClipboardEvent("paste", { bubbles: true, cancelable: true, clipboardData: dt });
            hta.dispatchEvent(pe);
            notify("✅ Pasted to terminal!", "ok");
            return;
          }
        } catch (e) {
          // older browser: fake clipboardData
          try {
            var hta2 = $(".xterm-helper-textarea", d);
            if (hta2) {
              hta2.focus();
              var pe2 = new Event("paste", { bubbles: true, cancelable: true });
              pe2.clipboardData = { getData: function () { return clip; } };
              hta2.dispatchEvent(pe2);
              notify("✅ Pasted to terminal!", "ok");
              return;
            }
          } catch (e2) {}
        }

        // Method 5: type char by char into xterm (last resort for running terminal)
        try {
          if (w.term && w.term._core) {
            for (var c = 0; c < clip.length; c++) {
              w.term._core.handler(clip[c]);
            }
            notify("✅ Pasted to terminal!", "ok");
            return;
          }
        } catch (e) {}

        // Method 6: stdin textarea (non-interactive / Text mode)
        try {
          var stdin = $("#input-textarea", d) || $("[name='stdin']", d) || $("#stdin", d);
          if (stdin) {
            stdin.focus();
            stdin.value += clip;
            stdin.dispatchEvent(new Event("input", { bubbles: true }));
            stdin.dispatchEvent(new Event("change", { bubbles: true }));
            notify("✅ Pasted to stdin input!", "ok");
            return;
          }
        } catch (e) {}

        notify("⚠️ Terminal not found — click Run first (use Interactive Console mode)", "warn");
      });
    });
  }

  // ── keyboard shortcuts ─────────────────────────────────────────
  document.addEventListener("keydown", function (e) {
    if (!enabled) return;
    if (!(e.ctrlKey || e.metaKey) || !e.shiftKey) return;
    try {
      if (e.key === "V" || e.key === "v") { e.preventDefault(); var b1 = $("#gt-paste"); if (b1) b1.click(); }
      if (e.key === "B" || e.key === "b") { e.preventDefault(); var b2 = $("#gt-paste-term"); if (b2) b2.click(); }
      if (e.key === "C" || e.key === "c") { e.preventDefault(); var b3 = $("#gt-copy"); if (b3) b3.click(); }
    } catch (e) {}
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
          notify(enabled ? "✅ GT Unlock enabled" : "⏸️ GT Unlock paused", "info");
        }
      });
      chrome.storage.local.get("gtEnabled", function (data) {
        if (data.gtEnabled === false) enabled = false;
      });
    }
  } catch (e) {}

  // ── init with retry ────────────────────────────────────────────
  function fullInit() {
    unlockOuter();
    injectCSS(document, "gt-css");
    registerCapture(document, "outer");
    unlockIframe();
    // only build toolbar once
    if (!$("#gt-toolbar")) buildToolbar();
  }

  // run now
  if (document.body) {
    fullInit();
  }

  // run again after short delay (iframe might load late)
  setTimeout(fullInit, 1000);
  setTimeout(fullInit, 3000);

  // periodic re-check every 4 seconds
  setInterval(function () {
    if (!enabled) return;
    try {
      unlockOuter();
      unlockIframe();
      // re-build toolbar if it got removed (some pages clear DOM)
      if (!$("#gt-toolbar") && document.body) buildToolbar();
    } catch (e) {}
  }, 4000);

  // mutation observer for dynamic content
  try {
    new MutationObserver(function () {
      if (!enabled) return;
      try { unlockIframe(); } catch (e) {}
    }).observe(document.body || document.documentElement, { childList: true, subtree: true });
  } catch (e) {}

  // also watch for iframe load event
  try {
    var frames = $$("iframe");
    frames.forEach(function (f) {
      f.addEventListener("load", function () {
        setTimeout(function () { try { unlockIframe(); } catch (e) {} }, 500);
      });
    });
  } catch (e) {}

  console.log(
    "%c GT UNLOCK v" + VER + " %c Extension loaded — Copy Output | Paste to Editor (Ctrl+Shift+V) | Paste to Terminal (Ctrl+Shift+B) | Text selection unlocked",
    "background:#27ae60;color:white;font-weight:bold;padding:5px 10px;border-radius:4px 0 0 4px;font-size:13px;",
    "background:#2c3e50;color:#ecf0f1;padding:5px 10px;border-radius:0 4px 4px 0;font-size:13px;"
  );
})();
