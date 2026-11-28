CREATE TABLE IF NOT EXISTS restaurant_tables (
  table_number INTEGER PRIMARY KEY CHECK (table_number BETWEEN 1 AND 10),
  active_session_id TEXT,
  version INTEGER NOT NULL DEFAULT 0,
  opened_at TEXT,
  updated_at TEXT NOT NULL
);

INSERT OR IGNORE INTO restaurant_tables (table_number, active_session_id, version, opened_at, updated_at)
VALUES
  (1, NULL, 0, NULL, '2026-11-28T00:00:00.000Z'),
  (2, NULL, 0, NULL, '2026-11-28T00:00:00.000Z'),
  (3, NULL, 0, NULL, '2026-11-28T00:00:00.000Z'),
  (4, NULL, 0, NULL, '2026-11-28T00:00:00.000Z'),
  (5, NULL, 0, NULL, '2026-11-28T00:00:00.000Z'),
  (6, NULL, 0, NULL, '2026-11-28T00:00:00.000Z'),
  (7, NULL, 0, NULL, '2026-11-28T00:00:00.000Z'),
  (8, NULL, 0, NULL, '2026-11-28T00:00:00.000Z'),
  (9, NULL, 0, NULL, '2026-11-28T00:00:00.000Z'),
  (10, NULL, 0, NULL, '2026-11-28T00:00:00.000Z');

CREATE TABLE IF NOT EXISTS table_orders (
  id TEXT PRIMARY KEY,
  order_code TEXT NOT NULL UNIQUE,
  table_number INTEGER NOT NULL CHECK (table_number BETWEEN 1 AND 10),
  session_id TEXT NOT NULL,
  customer_name TEXT NOT NULL DEFAULT '',
  items_json TEXT NOT NULL,
  total_cents INTEGER NOT NULL CHECK (total_cents > 0),
  has_drink_first INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL CHECK (status IN ('AGUARDANDO_COZINHA','EM_PREPARO','PRONTO','ENTREGUE','PAGO','CANCELADO')),
  created_at TEXT NOT NULL,
  kitchen_accepted_at TEXT,
  ready_at TEXT,
  delivered_at TEXT,
  paid_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_table_orders_session ON table_orders(table_number, session_id, created_at);
CREATE INDEX IF NOT EXISTS idx_table_orders_status ON table_orders(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_table_orders_created ON table_orders(created_at DESC);

CREATE TABLE IF NOT EXISTS idempotency_keys (
  scope_key TEXT NOT NULL,
  idem_key TEXT NOT NULL,
  request_hash TEXT NOT NULL,
  response_status INTEGER NOT NULL,
  response_body TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (scope_key, idem_key)
);

CREATE TABLE IF NOT EXISTS staff_login_attempts (
  ip_key TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL DEFAULT 0,
  window_reset_at INTEGER NOT NULL
);
