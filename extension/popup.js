const btn = document.getElementById("toggle-btn");
const pickerBtn = document.getElementById("picker-btn");
const siteLabel = document.getElementById("site-name");

chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  const currentTab = tabs[0];
  if (!currentTab || !currentTab.url) return;

  const tabId = currentTab.id;
  
  // Prevent running on restricted chrome:// or Web Store pages
  if (currentTab.url.startsWith("chrome://") || currentTab.url.startsWith("https://chromewebstore.google.com")) {
    siteLabel.textContent = "Restricted Page";
    btn.disabled = true;
    pickerBtn.disabled = true;
    return;
  }

  const url = new URL(currentTab.url);
  const domain = url.hostname;
  siteLabel.textContent = domain;

  chrome.storage.local.get(["pausedSites"], (res) => {
    const isPaused = (res.pausedSites || []).includes(domain);
    btn.textContent = isPaused ? "Resume Blocking" : "Pause on this site";
  });

  btn.addEventListener("click", () => {
    chrome.runtime.sendMessage({ action: "toggleSite", domain }, (response) => {
      if (chrome.runtime.lastError) {
        console.warn(chrome.runtime.lastError.message);
        return;
      }
      if (response && response.paused) {
        btn.textContent = "Resume Blocking";
      } else {
        btn.textContent = "Pause on this site";
      }
      chrome.tabs.reload(tabId);
    });
  });

  pickerBtn.addEventListener("click", () => {
    chrome.tabs.sendMessage(tabId, { action: "togglePicker" }, (response) => {
      // Catch connection errors if content.js isn't loaded on this tab
      if (chrome.runtime.lastError) {
        alert("Cannot use element picker on this page. Try refreshing the tab.");
        return;
      }
      if (response && response.picking) {
        pickerBtn.textContent = "Click an element...";
        window.close();
      }
    });
  });
});