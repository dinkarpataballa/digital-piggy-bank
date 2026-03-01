CREATE TABLE IF NOT EXISTS interest_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  child_id INTEGER NOT NULL REFERENCES users(id),
  bucket_type TEXT NOT NULL,
  principal_cents INTEGER NOT NULL,
  rate REAL NOT NULL,
  interest_earned_cents INTEGER NOT NULL,
  compounded_at TEXT DEFAULT (datetime('now'))
);
