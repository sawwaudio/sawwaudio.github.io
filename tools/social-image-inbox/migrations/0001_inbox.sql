CREATE TABLE batches (
  id TEXT PRIMARY KEY,
  upload_key TEXT NOT NULL UNIQUE,
  media_key TEXT NOT NULL UNIQUE,
  image_count INTEGER NOT NULL CHECK (image_count BETWEEN 1 AND 10),
  expires_at INTEGER NOT NULL
);
CREATE INDEX batches_expires_at ON batches(expires_at);

CREATE TABLE files (
  batch_id TEXT NOT NULL REFERENCES batches(id) ON DELETE CASCADE,
  slot INTEGER NOT NULL,
  part INTEGER NOT NULL,
  kind TEXT NOT NULL,
  bytes BLOB NOT NULL,
  PRIMARY KEY (batch_id, slot, part)
);
