CREATE TABLE IF NOT EXISTS order_emails (
  order_id TEXT PRIMARY KEY REFERENCES orders(id),
  livemode INTEGER NOT NULL CHECK (livemode IN (0, 1)),
  state TEXT NOT NULL DEFAULT 'pending' CHECK (state IN ('pending', 'sent', 'needs_review')),
  next_attempt_at INTEGER NOT NULL,
  first_attempt_at INTEGER,
  attempts INTEGER NOT NULL DEFAULT 0,
  provider_id TEXT,
  sent_at INTEGER
);
CREATE INDEX IF NOT EXISTS order_emails_due ON order_emails(livemode, state, next_attempt_at);
