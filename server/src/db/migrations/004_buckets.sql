CREATE TABLE IF NOT EXISTS buckets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  child_id INTEGER NOT NULL REFERENCES users(id),
  type TEXT NOT NULL CHECK (type IN ('spend', 'save', 'invest')),
  balance_cents INTEGER NOT NULL DEFAULT 0,
  locked_until TEXT,
  UNIQUE(child_id, type)
);
