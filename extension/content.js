const currentHost = window.location.hostname;

chrome.storage.local.get(["pausedSites", "hiddenElements"], (result) => {
  const pausedSites = result.pausedSites || [];
  if (pausedSites.includes(currentHost)) return;

  initAdBlocker();

  const hiddenMap = result.hiddenElements || {};
  const siteSelectors = hiddenMap[currentHost] || [];
  if (siteSelectors.length > 0) {
    applyCustomStyles(siteSelectors);
  }
});

function initAdBlocker() {
  const style = document.createElement("style");
  style.textContent = `
    .ad-banner, .adsbygoogle, [id^="google_ads_"], [class*="sponsored-ad"] {
      display: none !important;
    }
  `;
  document.documentElement.appendChild(style);

  setInterval(() => {
    const skipBtn = document.querySelector(".ytp-ad-skip-button, .ytp-skip-ad-button, [class*='skip-ad']");
    if (skipBtn) skipBtn.click();

    const adContainer = document.querySelector(".ad-showing, .ad-interrupting");
    const video = document.querySelector("video");
    if (adContainer && video && isFinite(video.duration)) {
      video.muted = true;
      video.currentTime = video.duration;
    }

    const antiAdblockModals = document.querySelectorAll('[class*="adblock"], [id*="adblock-modal"]');
    antiAdblockModals.forEach(modal => modal.remove());
    document.body.style.overflow = "auto";
  }, 500);
}

function applyCustomStyles(selectors) {
  const style = document.createElement("style");
  style.id = "custom-hidden-ads";
  style.textContent = selectors.join(", ") + " { display: none !important; }";
  document.documentElement.appendChild(style);
}

let isPicking = false;
let hoveredElement = null;

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "togglePicker") {
    isPicking = !isPicking;
    if (isPicking) {
      document.addEventListener("mouseover", handleMouseOver, true);
      document.addEventListener("mouseout", handleMouseOut, true);
      document.addEventListener("click", handleClick, true);
    } else {
      cleanupPicker();
    }
    sendResponse({ picking: isPicking });
  }
});

function handleMouseOver(e) {
  if (!isPicking) return;
  e.stopPropagation();
  hoveredElement = e.target;
  hoveredElement.style.outline = "2px dashed red";
  hoveredElement.style.backgroundColor = "rgba(255, 0, 0, 0.1)";
}

function handleMouseOut(e) {
  if (!isPicking || !e.target) return;
  e.target.style.outline = "";
  e.target.style.backgroundColor = "";
}

function handleClick(e) {
  if (!isPicking) return;
  e.preventDefault();
  e.stopPropagation();

  if (hoveredElement) {
    const selector = getUniqueSelector(hoveredElement);
    
    chrome.storage.local.get(["hiddenElements"], (res) => {
      let hiddenMap = res.hiddenElements || {};
      if (!hiddenMap[currentHost]) hiddenMap[currentHost] = [];
      if (!hiddenMap[currentHost].includes(selector)) {
        hiddenMap[currentHost].push(selector);
      }
      chrome.storage.local.set({ hiddenElements: hiddenMap }, () => {
        applyCustomStyles(hiddenMap[currentHost]);
        cleanupPicker();
      });
    });
  }
}

function cleanupPicker() {
  isPicking = false;
  if (hoveredElement) {
    hoveredElement.style.outline = "";
    hoveredElement.style.backgroundColor = "";
  }
  document.removeEventListener("mouseover", handleMouseOver, true);
  document.removeEventListener("mouseout", handleMouseOut, true);
  document.removeEventListener("click", handleClick, true);
}

function getUniqueSelector(el) {
  if (el.id) return `#${CSS.escape(el.id)}`;
  if (el.className && typeof el.className === "string") {
    const classes = el.className.trim().split(/\s+/).filter(c => c && !c.includes(":")).join(".");
    if (classes) return `${el.tagName.toLowerCase()}.${classes}`;
  }
  return el.tagName.toLowerCase();
}