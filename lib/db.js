import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.resolve(process.cwd(), 'study_planner.db');
const db = new Database(dbPath);

// Configuration de la base de données au démarrage
const initDB = () => {
  // Table des matières
  db.prepare(`
    CREATE TABLE IF NOT EXISTS subjects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      coefficient REAL DEFAULT 1.0
    )
  `).run();

  // Table des tâches (mise à jour avec priority_score)
  db.prepare(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject_id INTEGER,
      title TEXT NOT NULL,
      deadline TEXT,
      estimated_time INTEGER,
      status TEXT DEFAULT 'pending',
      priority_score REAL DEFAULT 0.0,
      FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE
    )
  `).run();

  // Table des activités quotidiennes (Smart Daily Planner)
  db.prepare(`
    CREATE TABLE IF NOT EXISTS activities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      date TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      type TEXT CHECK(type IN ('revision', 'sport', 'travail', 'pause', 'personnel')),
      status TEXT DEFAULT 'pending',
      subject_id INTEGER,
      FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE SET NULL
    )
  `).run();

  // Table de progression
  db.prepare(`
    CREATE TABLE IF NOT EXISTS progress (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject_id INTEGER,
      hours_spent REAL,
      date TEXT DEFAULT CURRENT_DATE,
      activity_id INTEGER,
      FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE,
      FOREIGN KEY (activity_id) REFERENCES activities(id) ON DELETE SET NULL
    )
  `).run();
};

initDB();

export default db;
