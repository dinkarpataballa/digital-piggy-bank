CREATE TABLE IF NOT EXISTS recurring_deposits (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  child_id INTEGER NOT NULL REFERENCES users(id),
  amount_cents INTEGER NOT NULL,
  frequency TEXT NOT NULL CHECK (frequency IN ('weekly', 'biweekly', 'monthly')),
  target_bucket TEXT NOT NULL DEFAULT 'spend',
  day_of_week INTEGER DEFAULT 1,
  active INTEGER DEFAULT 1,
  last_run TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);
