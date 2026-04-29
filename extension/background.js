const API_URL = "http://127.0.0.1:8000/scan-url";

async function injectAndScan(tabId, url) {
  if (!url) return;

  if (
    url.startsWith("chrome://") ||
    url.startsWith("edge://") ||
    url.startsWith("about:")
  ) return;

  try {
    // Force inject content.js
    await chrome.scripting.executeScript({
      target: { tabId: tabId },
      files: ["content.js"]
    });

    // Scan URL
    const res = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ url })
    });

    const data = await res.json();

    chrome.tabs.sendMessage(tabId, {
      type: "PHISH_RESULT",
      payload: data
    });

  } catch (e) {
    console.log("Injection/scan failed");
  }
}

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === "complete") {
    injectAndScan(tabId, tab.url);
  }
});

chrome.tabs.onActivated.addListener(async (activeInfo) => {
  const tab = await chrome.tabs.get(activeInfo.tabId);
  injectAndScan(tab.id, tab.url);
});