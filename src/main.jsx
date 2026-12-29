import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

function App() {
  const [notes, setNotes] = useState([]);
  const [text, setText] = useState('');
  const [databaseStatus, setDatabaseStatus] = useState('checking');
  const [error, setError] = useState('');

  async function loadNotes() {
    try {
      const response = await fetch('/api/notes');
      if (!response.ok) throw new Error('Could not load notes.');
      setNotes(await response.json());
      setDatabaseStatus('connected');
      setError('');
    } catch (err) {
      setDatabaseStatus('disconnected');
      setError(err.message);
    }
  }

  useEffect(() => { loadNotes(); }, []);

  async function addNote(event) {
    event.preventDefault();
    if (!text.trim()) return;
    const response = await fetch('/api/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    });
    if (!response.ok) return setError('Could not save the note.');
    setText('');
    loadNotes();
  }

  async function deleteNote(id) {
    const response = await fetch(`/api/notes/${id}`, { method: 'DELETE' });
    if (!response.ok) return setError('Could not delete the note.');
    loadNotes();
  }

  return (
    <main className="page-shell">
      <section className="card">
        <header>
          <div>
            <p className="eyebrow">Snapshot verification</p>
            <h1>Restore Test Notes</h1>
            <p className="subtitle">Leave a note, restore the server, and confirm it is still here.</p>
          </div>
          <div className={`status ${databaseStatus}`}>
            <span className="status-dot" />
            Database {databaseStatus}
          </div>
        </header>

        <form className="note-form" onSubmit={addNote}>
          <input
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Write a test note..."
            aria-label="Note text"
          />
          <button type="submit">Add Note</button>
        </form>
        {error && <p className="error">{error}</p>}

        <div className="notes-heading">
          <h2>Saved notes</h2>
          <span>{notes.length} {notes.length === 1 ? 'note' : 'notes'}</span>
        </div>
        {notes.length === 0 ? (
          <p className="empty">No notes yet. Add one to begin your restoration test.</p>
        ) : (
          <ul className="notes-list">
            {notes.map((note) => (
              <li key={note.id}>
                <div>
                  <p className="note-text">{note.text}</p>
                  <time dateTime={note.createdAt}>{new Date(note.createdAt).toLocaleString()}</time>
                </div>
                <button className="delete-button" onClick={() => deleteNote(note.id)}>Delete</button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
