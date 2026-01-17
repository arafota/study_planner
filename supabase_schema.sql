-- EXÉCUTER CE SCRIPT DANS LE SQL EDITOR DE SUPABASE --

-- Désactiver le RLS pour la démo ou configurer des politiques selon vos besoins
-- ALTER TABLE ... DISABLE ROW LEVEL SECURITY;

-- Table des matières
CREATE TABLE IF NOT EXISTS subjects (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  name TEXT NOT NULL,
  coefficient FLOAT DEFAULT 1.0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table des tâches
CREATE TABLE IF NOT EXISTS tasks (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  subject_id BIGINT REFERENCES subjects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  deadline TEXT,
  estimated_time INT,
  status TEXT DEFAULT 'pending',
  priority_score FLOAT DEFAULT 0.0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table des activités
CREATE TABLE IF NOT EXISTS activities (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  title TEXT NOT NULL,
  date TEXT NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  type TEXT CHECK(type IN ('revision', 'sport', 'travail', 'pause', 'personnel')),
  status TEXT DEFAULT 'pending',
  subject_id BIGINT REFERENCES subjects(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table de progression
CREATE TABLE IF NOT EXISTS progress (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  subject_id BIGINT REFERENCES subjects(id) ON DELETE CASCADE,
  hours_spent FLOAT,
  date TEXT DEFAULT (CURRENT_DATE)::text,
  activity_id BIGINT REFERENCES activities(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
