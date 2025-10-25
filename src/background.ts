/// <reference types="chrome"/>
import { setupContextMenu } from "./contextMenu.ts";
import { setupStorage } from "./storage.ts";

// Initialize IndexedDB and context menu when extension is installed
chrome.runtime.onInstalled.addListener(() => {
  setupStorage();
  setupContextMenu();
});

// Listen for context menu clicks
chrome.contextMenus.onClicked.addListener(
  async (info: chrome.contextMenus.OnClickData, tab?: chrome.tabs.Tab) => {
    if (info.menuItemId === "clipToNote") {
      const selectedText = info.selectionText || "";
      const pageUrl = tab?.url || "";
      const pageTitle = tab?.title || "";

      try {
        // Use Chrome's built-in Gemini Nano for summarization
        const summary = await chrome.ai.summarizer.summarize({
          text: selectedText,
          options: {
            lengthPreference: "short",
            style: "bullet_points",
          },
        });

        // Store the clipped note
        const note = {
          id: Date.now(),
          text: selectedText,
          summary: summary.summary,
          url: pageUrl,
          title: pageTitle,
          timestamp: new Date().toISOString(),
        };

        // Save to IndexedDB
        const db = await chrome.storage.local.get("clipnotes");
        const notes = db.clipnotes || [];
        notes.push(note);
        await chrome.storage.local.set({ clipnotes: notes });

        // Notify user
        chrome.action.setBadgeText({ text: "✓" });
        setTimeout(() => {
          chrome.action.setBadgeText({ text: "" });
        }, 2000);
      } catch (error) {
        console.error("Error processing clip:", error);
      }
    }
  }
);
