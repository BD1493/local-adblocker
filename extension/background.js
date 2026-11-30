chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "toggleSite") {
    const domain = message.domain;
    
    chrome.storage.local.get(["pausedSites"], (result) => {
      let pausedSites = result.pausedSites || [];
      const isPaused = pausedSites.includes(domain);

      if (isPaused) {
        pausedSites = pausedSites.filter(site => site !== domain);
        chrome.declarativeNetRequest.updateDynamicRules({
          removeRuleIds: [hashDomain(domain)]
        });
      } else {
        pausedSites.push(domain);
        chrome.declarativeNetRequest.updateDynamicRules({
          addRules: [{
            id: hashDomain(domain),
            priority: 1000,
            action: { type: "allowAllRequests" },
            condition: { requestDomains: [domain] }
          }]
        });
      }

      chrome.storage.local.set({ pausedSites }, () => {
        sendResponse({ paused: !isPaused });
      });
    });
    return true; 
  }

  if (message.action === "getStats") {
    chrome.declarativeNetRequest.getMatchedRules({ tabId: message.tabId }, (details) => {
      const blockedCount = details && details.rulesMatched ? details.rulesMatched.length : 0;
      
      chrome.storage.local.get(["totalBlocked"], (res) => {
        const total = (res.totalBlocked || 0) + blockedCount;
        sendResponse({ siteBlocked: blockedCount, totalBlocked: total });
      });
    });
    return true;
  }

  if (message.action === "unhideLast") {
    const domain = message.domain;
    chrome.storage.local.get(["hiddenElements"], (res) => {
      let hiddenMap = res.hiddenElements || {};
      if (hiddenMap[domain] && hiddenMap[domain].length > 0) {
        hiddenMap[domain].pop();
        chrome.storage.local.set({ hiddenElements: hiddenMap }, () => {
          sendResponse({ success: true, remaining: hiddenMap[domain].length });
        });
      } else {
        sendResponse({ success: false });
      }
    });
    return true;
  }
});

function hashDomain(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash) + 5000;
}