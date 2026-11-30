const btn = document.getElementById("toggle-btn");
const pickerBtn = document.getElementById("picker-btn");
const unhideBtn = document.getElementById("unhide-btn");
const siteLabel = document.getElementById("site-name");
const siteCountLabel = document.getElementById("site-count");
const totalCountLabel = document.getElementById("total-count");

chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  const currentTab = tabs[0];
  if (!currentTab || !currentTab.url) return;

  const tabId = currentTab.id;
  
  if (currentTab.url.startsWith("chrome://") || currentTab.url.startsWith("https://chromewebstore.google.com")) {
    siteLabel.textContent = "Restricted Page";
    btn.disabled = true;
    pickerBtn.disabled = true;
    unhideBtn.disabled = true;
    return;
  }

  const url = new URL(currentTab.url);
  const domain = url.hostname;
  siteLabel.textContent = domain;

  chrome.storage.local.get(["pausedSites"], (res) => {
    const isPaused = (res.pausedSites || []).includes(domain);
    btn.textContent = isPaused ? "Resume Blocking" : "Pause on this site";
  });

  chrome.runtime.sendMessage({ action: "getStats", tabId }, (response) => {
    if (response) {
      siteCountLabel.textContent = response.siteBlocked;
      totalCountLabel.textContent = response.totalBlocked;
    }
  });

  btn.addEventListener("click", () => {
    chrome.runtime.sendMessage({ action: "toggleSite", domain }, (response) => {
      if (chrome.runtime.lastError) return;
      btn.textContent = response && response.paused ? "Resume Blocking" : "Pause on this site";
      chrome.tabs.reload(tabId);
    });
  });

  pickerBtn.addEventListener("click", () => {
    chrome.tabs.sendMessage(tabId, { action: "togglePicker" }, (response) => {
      if (chrome.runtime.lastError) {
        alert("Cannot use element picker on this page. Refresh the tab.");
        return;
      }
      if (response && response.picking) {
        pickerBtn.textContent = "Click an element...";
        window.close();
      }
    });
  });

  unhideBtn.addEventListener("click", () => {
    chrome.runtime.sendMessage({ action: "unhideLast", domain }, (response) => {
      if (response && response.success) {
        alert("Last hidden element restored! Refreshing page...");
        chrome.tabs.reload(tabId);
      } else {
        alert("No custom hidden elements to unhide on this site.");
      }
    });
  });
});