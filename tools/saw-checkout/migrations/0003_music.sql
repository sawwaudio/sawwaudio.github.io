-- saww の曲の販売（デジタル）。saw の商品注文と同じ表を使い、shop で分ける。
ALTER TABLE orders ADD COLUMN shop TEXT NOT NULL DEFAULT 'saw' CHECK (shop IN ('saw', 'saww-music'));
-- ダウンロードの回数。注文・曲・形式ごと。
CREATE TABLE IF NOT EXISTS downloads (
  order_id TEXT NOT NULL REFERENCES orders(id),
  item TEXT NOT NULL,
  format TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  last_at INTEGER,
  PRIMARY KEY (order_id, item, format)
);
