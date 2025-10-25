import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import "../popup/Popup.css";

const Options: React.FC = () => {
  const [notes, setNotes] = useState<Note[]>([]);

  useEffect(() => {
    // Load notes from storage
    const loadNotes = async () => {
      const result = await chrome.storage.local.get("clipnotes");
      setNotes(result.clipnotes || []);
    };

    loadNotes();
  }, []);

  return (
    <div className="container">
      <h1>ClipNote Settings</h1>
      <div className="settings-section">
        <h2>Storage</h2>
        <p>You have {notes.length} saved notes.</p>
        <button
          onClick={async () => {
            await chrome.storage.local.set({ clipnotes: [] });
            setNotes([]);
          }}
          className="danger-button"
        >
          Clear All Notes
        </button>
      </div>
    </div>
  );
};

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Options />
  </React.StrictMode>
);
