document.addEventListener("DOMContentLoaded", function () {
  var toggle = document.getElementById("toggleSwitch");
  var dot = document.getElementById("statusDot");
  var text = document.getElementById("statusText");

  // load saved state
  chrome.storage.local.get("gtEnabled", function (data) {
    var on = data.gtEnabled !== false;
    toggle.checked = on;
    updateUI(on);
  });

  toggle.addEventListener("change", function () {
    var on = toggle.checked;
    chrome.storage.local.set({ gtEnabled: on });
    updateUI(on);
  });

  function updateUI(on) {
    dot.className = "status-dot" + (on ? "" : " off");
    text.textContent = on ? "Active" : "Paused";
  }
});
