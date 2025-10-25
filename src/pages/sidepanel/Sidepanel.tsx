import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import "../popup/Popup.css";

interface Note {
  id: number;
  text: string;
  summary: string;
  url: string;
  title: string;
  timestamp: string;
}

const Sidepanel: React.FC = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load notes from storage
    const loadNotes = async () => {
      const result = await chrome.storage.local.get("clipnotes");
      setNotes(result.clipnotes || []);
      setLoading(false);
    };

    loadNotes();
  }, []);

  if (loading) {
    return <div className="loading">Loading notes...</div>;
  }

  return (
    <div className="sidepanel">
      <header>
        <h1>ClipNote</h1>
      </header>

      <div className="notes-list">
        {notes.length === 0 ? (
          <div className="empty-state">
            No notes yet. Highlight text on any webpage and use "Clip to
            ClipNote" to save it.
          </div>
        ) : (
          notes.map((note) => (
            <div key={note.id} className="note-card">
              <h3>{note.title}</h3>
              <div className="note-summary">{note.summary}</div>
              <div className="note-text">{note.text}</div>
              <div className="note-meta">
                <a href={note.url} target="_blank" rel="noopener noreferrer">
                  View Source
                </a>
                <span>{new Date(note.timestamp).toLocaleDateString()}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Sidepanel />
  </React.StrictMode>
);
