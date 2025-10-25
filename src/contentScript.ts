/// <reference types="chrome"/>

interface RequestMessage {
  action: string;
}

// Listen for messages from the background script
chrome.runtime.onMessage.addListener(
  (
    request: RequestMessage,
    sender: chrome.runtime.MessageSender,
    sendResponse: (response: { text: string }) => void
  ) => {
    if (request.action === "getSelection") {
      sendResponse({ text: window.getSelection()?.toString() || "" });
    }
  }
);

// Add a highlight effect when text is selected
document.addEventListener("mouseup", () => {
  const selection = window.getSelection();
  if (selection && selection.toString().length > 0) {
    // Add a subtle highlight effect
    const range = selection.getRangeAt(0);
    const span = document.createElement("span");
    span.className = "clipnote-highlight";
    span.style.backgroundColor = "rgba(255, 220, 0, 0.2)";
    range.surroundContents(span);

    // Remove the highlight after a short delay
    setTimeout(() => {
      const parent = span.parentNode;
      if (parent) {
        parent.replaceChild(span.firstChild!, span);
      }
    }, 1000);
  }
});
