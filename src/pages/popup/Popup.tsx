import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import "./Popup.css";

/// <reference types="chrome"/>

interface Note {
  id: number;
  text: string;
  summary: string;
  url: string;
  title: string;
  timestamp: string;
}

const Popup: React.FC = () => {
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

  const handleDeleteNote = async (id: number) => {
    const updatedNotes = notes.filter((note) => note.id !== id);
    await chrome.storage.local.set({ clipnotes: updatedNotes });
    setNotes(updatedNotes);
  };

  const handleExportMarkdown = () => {
    const markdown = notes
      .map(
        (note) => `
# ${note.title}
Source: ${note.url}
Date: ${new Date(note.timestamp).toLocaleDateString()}

## Summary
${note.summary}

## Original Text
${note.text}
    `
      )
      .join("\n\n---\n\n");

    const blob = new Blob([markdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "clipnotes-export.md";
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return <div className="loading">Loading notes...</div>;
  }

  return (
    <div className="popup">
      <header>
        <h1>ClipNote</h1>
        <button onClick={handleExportMarkdown}>Export All</button>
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
              <div className="note-meta">
                <a href={note.url} target="_blank" rel="noopener noreferrer">
                  View Source
                </a>
                <span>{new Date(note.timestamp).toLocaleDateString()}</span>
                <button onClick={() => handleDeleteNote(note.id)}>
                  Delete
                </button>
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
    <Popup />
  </React.StrictMode>
);
