import express from 'express';
import Database from 'better-sqlite3';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT) || 3000;
const dataDirectory = '/data';
const databasePath = path.join(dataDirectory, 'notes.db');

fs.mkdirSync(dataDirectory, { recursive: true });
const db = new Database(databasePath);
db.pragma('journal_mode = WAL');
db.exec(`
  CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    text TEXT NOT NULL,
    created_at TEXT NOT NULL
  )
`);

const app = express();
app.use(express.json());

app.get('/health', (_req, res) => {
  try {
    db.prepare('SELECT 1').get();
    res.json({ status: 'ok', database: 'connected' });
  } catch {
    res.status(503).json({ status: 'error', database: 'disconnected' });
  }
});

app.get('/api/notes', (_req, res) => {
  const notes = db.prepare('SELECT id, text, created_at AS createdAt FROM notes ORDER BY id DESC').all();
  res.json(notes);
});

app.post('/api/notes', (req, res) => {
  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  if (!text) return res.status(400).json({ error: 'Note text is required.' });

  const createdAt = new Date().toISOString();
  const result = db.prepare('INSERT INTO notes (text, created_at) VALUES (?, ?)').run(text, createdAt);
  res.status(201).json({ id: result.lastInsertRowid, text, createdAt });
});

app.delete('/api/notes/:id', (req, res) => {
  const result = db.prepare('DELETE FROM notes WHERE id = ?').run(req.params.id);
  if (!result.changes) return res.status(404).json({ error: 'Note not found.' });
  res.status(204).end();
});

const clientDirectory = path.join(__dirname, 'dist');
app.use(express.static(clientDirectory));
app.get('*', (_req, res) => res.sendFile(path.join(clientDirectory, 'index.html')));

app.listen(port, () => {
  console.log(`Restore Test Notes listening on port ${port}`);
  console.log(`SQLite database: ${databasePath}`);
});
