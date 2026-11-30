const btn = document.getElementById("toggle-btn");
const pickerBtn = document.getElementById("picker-btn");
const siteLabel = document.getElementById("site-name");

chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  const tabId = tabs[0].id;
  const url = new URL(tabs[0].url);
  const domain = url.hostname;
  siteLabel.textContent = domain;

  chrome.storage.local.get(["pausedSites"], (res) => {
    const isPaused = (res.pausedSites || []).includes(domain);
    btn.textContent = isPaused ? "Resume Blocking" : "Pause on this site";
  });

  btn.addEventListener("click", () => {
    chrome.runtime.sendMessage({ action: "toggleSite", domain }, (response) => {
      btn.textContent = response.paused ? "Resume Blocking" : "Pause on this site";
      chrome.tabs.reload(tabId);
    });
  });

  pickerBtn.addEventListener("click", () => {
    chrome.tabs.sendMessage(tabId, { action: "togglePicker" }, (response) => {
      if (response && response.picking) {
        pickerBtn.textContent = "Click an element...";
        window.close();
      }
    });
  });
});