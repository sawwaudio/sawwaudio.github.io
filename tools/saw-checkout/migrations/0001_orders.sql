CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  cart TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed', 'expired')),
  stripe_session TEXT UNIQUE,
  checkout_url TEXT,
  expires_at INTEGER,
  created_at INTEGER NOT NULL,
  updated_at INTEGER
);
