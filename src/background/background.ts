import { setupContextMenu } from "../contextMenu";
import { setupStorage } from "../storage";

// Ensure storage and context menu exist when the service worker starts.
// onInstalled only runs on fresh install/update; calling on startup covers reloads.
console.log("[ClipNote] background starting");
setupStorage();
setupContextMenu();

// Also run setup on install to keep behavior consistent
chrome.runtime.onInstalled.addListener(() => {
  setupStorage();
  setupContextMenu();
});

// Listen for context menu clicks
chrome.contextMenus.onClicked.addListener(
  async (info: chrome.contextMenus.OnClickData, tab?: chrome.tabs.Tab) => {
    console.log("[ClipNote] context menu clicked", info);
    if (info.menuItemId === "clipToNote") {
      let selectedText = info.selectionText || "";
      const pageUrl = tab?.url || "";
      const pageTitle = tab?.title || "";

      try {
        // If selectionText is empty (for whatever reason), try to retrieve selection from the page
        if (!selectedText && tab?.id) {
          try {
            const [result] = await chrome.scripting.executeScript({
              target: { tabId: tab.id },
              func: () => window.getSelection()?.toString() || "",
            });
            selectedText = result.result || "";
          } catch (e) {
            console.warn(
              "[ClipNote] failed to fetch selection via scripting:",
              e
            );
          }
        }

        // Resilient summarizer helper: tries multiple call shapes and extracts summary text.
        async function callSummarizer(text: string): Promise<string> {
          if (!text) return "";
          const ai = (chrome as any)?.ai;
          if (!ai || !ai.summarizer) {
            console.warn("[ClipNote] chrome.ai.summarizer not available");
            return "";
          }

          // Try a few possible invocation patterns and extraction heuristics
          const candidates = [
            // Common: summarize({ text, options }) -> { summary }
            async () =>
              await ai.summarizer.summarize({
                text,
                options: { lengthPreference: "short", style: "bullet_points" },
              }),
            // Sometimes API might expect input: { input: text }
            async () => await ai.summarizer.summarize({ input: text }),
            // Rare: summarize(text)
            async () => await ai.summarizer.summarize(text),
          ];

          for (const fn of candidates) {
            try {
              const res = await fn();
              // Extract summary string from known shapes
              if (!res) continue;
              if (typeof res === "string") return res;
              if (typeof res.summary === "string") return res.summary;
              if (typeof res.text === "string") return res.text;
              if (res?.result && typeof res.result === "string")
                return res.result;
              if (Array.isArray(res.outputs) && res.outputs[0]) {
                const o = res.outputs[0];
                if (typeof o.text === "string") return o.text;
                if (typeof o === "string") return o;
              }
              if (Array.isArray(res.results) && res.results[0]) {
                const r0 = res.results[0];
                if (typeof r0.summary === "string") return r0.summary;
                if (typeof r0.text === "string") return r0.text;
              }
              if (Array.isArray(res.summaries) && res.summaries[0]) {
                const s0 = res.summaries[0];
                if (typeof s0.text === "string") return s0.text;
                if (typeof s0 === "string") return s0;
              }

              // Fallback: try to stringify and use as summary (last resort)
              const maybe = JSON.stringify(res);
              if (maybe && maybe.length < 2000) return maybe;
            } catch (e) {
              // ignore and try next pattern
            }
          }

          console.warn("[ClipNote] summarizer returned no usable output shape");
          return "";
        }

        const summaryText = await callSummarizer(selectedText);

        // Store the clipped note
        const note = {
          id: Date.now(),
          text: selectedText,
          summary: summaryText,
          url: pageUrl,
          title: pageTitle,
          timestamp: new Date().toISOString(),
        };

        // Save to storage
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
