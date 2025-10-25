/// <reference types="chrome"/>

export const setupStorage = async (): Promise<void> => {
  // Initialize storage with empty array if it doesn't exist
  const storage = (await chrome.storage.local.get("clipnotes")) as {
    clipnotes?: Note[];
  };
  if (!storage.clipnotes) {
    await chrome.storage.local.set({ clipnotes: [] });
  }
};
