/// <reference types="chrome"/>

export const setupContextMenu = async (): Promise<void> => {
  try {
    // Remove any previous items to avoid duplicates when the service worker restarts
    await chrome.contextMenus.removeAll();
  } catch (e) {
    // ignore if removeAll is not available yet
  }

  chrome.contextMenus.create({
    id: "clipToNote",
    title: "Clip to ClipNote",
    contexts: ["selection"],
  });
  console.log("[ClipNote] context menu created: clipToNote");
};
