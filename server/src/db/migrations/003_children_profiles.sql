CREATE TABLE IF NOT EXISTS children_profiles (
  user_id INTEGER PRIMARY KEY REFERENCES users(id),
  display_name TEXT NOT NULL,
  avatar TEXT DEFAULT '🐷',
  savings_interest_rate REAL DEFAULT 5.0,
  invest_interest_rate REAL DEFAULT 8.0,
  invest_lock_days INTEGER DEFAULT 30,
  created_at TEXT DEFAULT (datetime('now'))
);
