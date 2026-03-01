CREATE TABLE IF NOT EXISTS invites (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  family_id INTEGER NOT NULL REFERENCES families(id),
  invite_code TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  accepted_by INTEGER REFERENCES users(id),
  created_at TEXT DEFAULT (datetime('now'))
);
