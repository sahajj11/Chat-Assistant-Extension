chrome.sidePanel.setPanelBehavior({
  openPanelOnActionClick: true,
});

chrome.runtime.onInstalled.addListener(() => {
  console.log("Chat Assistant installed successfully!");
});