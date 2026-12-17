-- Начальная схема (TECH.md §6.3).
-- Отклонения: metal_id допускает NULL (сертификаты без металла);
-- schema_migrations создаётся мигратором до применения миграций, здесь — IF NOT EXISTS.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS schema_migrations (
  version     TEXT PRIMARY KEY,
  applied_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ─── Пользователи и аутентификация ──────────────────────────────
CREATE TABLE users (
  id                 INTEGER PRIMARY KEY AUTOINCREMENT,
  email              TEXT    NOT NULL UNIQUE COLLATE NOCASE,
  password_hash      TEXT    NOT NULL,
  first_name         TEXT    NOT NULL,
  last_name          TEXT,
  phone              TEXT,
  role               TEXT    NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  status             TEXT    NOT NULL DEFAULT 'pending'  CHECK (status IN ('pending', 'active', 'blocked')),
  email_verified_at  TEXT,
  created_at         TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at         TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE verification_codes (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  purpose      TEXT    NOT NULL CHECK (purpose IN ('register', 'password_reset')),
  code_hash    TEXT    NOT NULL,              -- sha256(code)
  attempts     INTEGER NOT NULL DEFAULT 0,
  expires_at   TEXT    NOT NULL,
  consumed_at  TEXT,
  created_at   TEXT    NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_verification_codes_user ON verification_codes(user_id, purpose, created_at);

CREATE TABLE sessions (
  id          TEXT    PRIMARY KEY,            -- sha256(token)
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at  TEXT    NOT NULL,
  user_agent  TEXT,
  created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_sessions_user ON sessions(user_id);

-- ─── Каталог ────────────────────────────────────────────────────
CREATE TABLE categories (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  slug         TEXT    NOT NULL UNIQUE,
  name         TEXT    NOT NULL,
  description  TEXT,
  image_path   TEXT,
  has_sizes    INTEGER NOT NULL DEFAULT 0 CHECK (has_sizes IN (0, 1)),
  sort_order   INTEGER NOT NULL DEFAULT 0,
  is_active    INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at   TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at   TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE collections (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  slug         TEXT    NOT NULL UNIQUE,
  name         TEXT    NOT NULL,
  description  TEXT,
  sort_order   INTEGER NOT NULL DEFAULT 0,
  is_active    INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at   TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at   TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- справочник, заполняется сидом, без админки
CREATE TABLE metals (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  code        TEXT    NOT NULL UNIQUE CHECK (code IN ('gold', 'silver', 'platinum')),
  name        TEXT    NOT NULL,
  sort_order  INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE products (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  sku            TEXT    NOT NULL UNIQUE,
  slug           TEXT    NOT NULL UNIQUE,
  name           TEXT    NOT NULL,
  description    TEXT,
  care_text      TEXT,
  category_id    INTEGER NOT NULL REFERENCES categories(id)  ON DELETE RESTRICT,
  collection_id  INTEGER          REFERENCES collections(id) ON DELETE SET NULL,
  metal_id       INTEGER          REFERENCES metals(id)      ON DELETE RESTRICT, -- NULL у сертификатов
  metal_color    TEXT    CHECK (metal_color IS NULL OR metal_color IN ('yellow', 'white', 'rose')),
  purity         INTEGER CHECK (purity IS NULL OR purity IN (585, 750, 925, 950)),
  insert_name    TEXT,                         -- «сапфир», «бриллиант», «фианит»…
  weight_g       REAL    CHECK (weight_g IS NULL OR weight_g > 0),
  width_mm       REAL    CHECK (width_mm IS NULL OR width_mm > 0),
  price          INTEGER NOT NULL CHECK (price >= 0),           -- копейки
  old_price      INTEGER CHECK (old_price IS NULL OR old_price > price),
  is_new         INTEGER NOT NULL DEFAULT 0 CHECK (is_new IN (0, 1)),
  is_active      INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  popularity     INTEGER NOT NULL DEFAULT 0,
  created_at     TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at     TEXT    NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_products_category   ON products(category_id, is_active);
CREATE INDEX idx_products_collection ON products(collection_id);
CREATE INDEX idx_products_metal      ON products(metal_id);
CREATE INDEX idx_products_price      ON products(price);
CREATE INDEX idx_products_new        ON products(is_new, created_at);

CREATE TABLE product_images (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id  INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  path        TEXT    NOT NULL,                -- /uploads/products/12/abc-1600.webp
  thumb_path  TEXT    NOT NULL,                -- /uploads/products/12/abc-600.webp
  alt         TEXT,
  width       INTEGER,
  height      INTEGER,
  sort_order  INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX idx_product_images_product ON product_images(product_id, sort_order);

CREATE TABLE product_variants (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id  INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  size        REAL,                            -- NULL для товаров без размера
  stock       INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  UNIQUE (product_id, size)
);
-- в SQLite NULL ≠ NULL в UNIQUE, поэтому отдельный индекс: не более одного «безразмерного» варианта
CREATE UNIQUE INDEX ux_product_variants_no_size ON product_variants(product_id) WHERE size IS NULL;
CREATE INDEX idx_product_variants_size ON product_variants(size, stock);

CREATE TABLE reviews (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id    INTEGER REFERENCES products(id) ON DELETE SET NULL,  -- NULL = отзыв о магазине
  author_name   TEXT    NOT NULL,
  text          TEXT    NOT NULL,
  rating        INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  is_published  INTEGER NOT NULL DEFAULT 1 CHECK (is_published IN (0, 1)),
  created_at    TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE favorites (
  user_id     INTEGER NOT NULL REFERENCES users(id)    ON DELETE CASCADE,
  product_id  INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, product_id)
);

-- ─── Заказы ─────────────────────────────────────────────────────
CREATE TABLE orders (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  number           TEXT    NOT NULL UNIQUE,    -- LR-2026-000123
  user_id          INTEGER REFERENCES users(id) ON DELETE SET NULL,
  status           TEXT    NOT NULL DEFAULT 'new'
                   CHECK (status IN ('new', 'confirmed', 'assembling', 'shipped', 'delivered', 'cancelled')),
  payment_method   TEXT    NOT NULL CHECK (payment_method IN ('cash_on_delivery', 'card_online', 'installment', 'split')),
  payment_status   TEXT    NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'refunded')),
  delivery_method  TEXT    NOT NULL CHECK (delivery_method IN ('cdek_pickup', 'courier', 'russian_post', 'store_pickup')),
  customer_name    TEXT    NOT NULL,
  customer_phone   TEXT    NOT NULL,
  customer_email   TEXT    NOT NULL,
  city             TEXT    NOT NULL,
  postal_code      TEXT,
  delivery_address TEXT,
  pickup_point     TEXT,
  comment          TEXT,
  subtotal         INTEGER NOT NULL CHECK (subtotal >= 0),
  discount         INTEGER NOT NULL DEFAULT 0 CHECK (discount >= 0),
  delivery_cost    INTEGER NOT NULL DEFAULT 0 CHECK (delivery_cost >= 0),
  total            INTEGER NOT NULL CHECK (total >= 0),
  created_at       TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at       TEXT    NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_orders_user    ON orders(user_id, created_at);
CREATE INDEX idx_orders_status  ON orders(status, created_at);

CREATE TABLE order_items (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id        INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id      INTEGER REFERENCES products(id)         ON DELETE SET NULL,
  variant_id      INTEGER REFERENCES product_variants(id) ON DELETE SET NULL,
  -- снимок на момент заказа:
  product_name    TEXT    NOT NULL,
  sku             TEXT    NOT NULL,
  size            REAL,
  image_path      TEXT,
  unit_price      INTEGER NOT NULL CHECK (unit_price >= 0),
  unit_old_price  INTEGER,
  quantity        INTEGER NOT NULL CHECK (quantity > 0),
  line_total      INTEGER NOT NULL CHECK (line_total >= 0)
);
CREATE INDEX idx_order_items_order ON order_items(order_id);

CREATE TABLE order_status_history (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id            INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  from_status         TEXT,
  to_status           TEXT    NOT NULL,
  changed_by_user_id  INTEGER REFERENCES users(id) ON DELETE SET NULL,
  note                TEXT,
  created_at          TEXT    NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_order_status_history_order ON order_status_history(order_id, created_at);
