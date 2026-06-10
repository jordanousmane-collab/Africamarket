require('dotenv').config();
const { pool } = require('./db');

const migrations = `

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('buyer', 'vendor', 'admin');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE order_status AS ENUM ('en_attente', 'confirme', 'en_preparation', 'en_transit', 'livre', 'annule');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE payment_method AS ENUM ('cinetpay', 'orange_money', 'wave', 'carte_bancaire', 'cash');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE payment_status AS ENUM ('en_attente', 'paye', 'echoue', 'rembourse');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE notif_type AS ENUM ('order', 'payment', 'stock', 'review', 'system', 'promo');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS users (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(150) UNIQUE NOT NULL,
  phone         VARCHAR(20),
  password_hash VARCHAR(255) NOT NULL,
  role          user_role NOT NULL DEFAULT 'buyer',
  avatar_url    TEXT,
  region        VARCHAR(50),
  address       TEXT,
  is_active     BOOLEAN DEFAULT true,
  is_verified   BOOLEAN DEFAULT false,
  refresh_token TEXT,
  last_login    TIMESTAMPTZ,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS vendor_profiles (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  shop_name       VARCHAR(150),
  shop_description TEXT,
  region          VARCHAR(50) NOT NULL,
  address         TEXT,
  is_verified     BOOLEAN DEFAULT false,
  rating          DECIMAL(2,1) DEFAULT 0,
  total_sales     INTEGER DEFAULT 0,
  total_revenue   BIGINT DEFAULT 0,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS categories (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100) UNIQUE NOT NULL,
  slug        VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  icon        VARCHAR(10),
  is_active   BOOLEAN DEFAULT true,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS products (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vendor_id       UUID REFERENCES users(id) ON DELETE CASCADE,
  category_id     INTEGER REFERENCES categories(id),
  name            VARCHAR(200) NOT NULL,
  slug            VARCHAR(200) UNIQUE,
  description     TEXT,
  price           INTEGER NOT NULL CHECK (price > 0),
  unit            VARCHAR(50) NOT NULL,
  stock           INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  min_order_qty   INTEGER DEFAULT 1,
  region          VARCHAR(50),
  is_organic      BOOLEAN DEFAULT false,
  is_featured     BOOLEAN DEFAULT false,
  is_active       BOOLEAN DEFAULT true,
  images          TEXT[] DEFAULT '{}',
  rating          DECIMAL(2,1) DEFAULT 0,
  review_count    INTEGER DEFAULT 0,
  sold_count      INTEGER DEFAULT 0,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_number    VARCHAR(20) UNIQUE NOT NULL,
  buyer_id        UUID REFERENCES users(id),
  status          order_status DEFAULT 'en_attente',
  subtotal        INTEGER NOT NULL,
  delivery_fee    INTEGER DEFAULT 2500,
  total           INTEGER NOT NULL,
  delivery_address TEXT NOT NULL,
  delivery_city   VARCHAR(50) NOT NULL,
  delivery_phone  VARCHAR(20),
  notes           TEXT,
  payment_method  payment_method,
  payment_status  payment_status DEFAULT 'en_attente',
  payment_ref     VARCHAR(100),
  paid_at         TIMESTAMPTZ,
  delivered_at    TIMESTAMPTZ,
  cancelled_at    TIMESTAMPTZ,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id    UUID REFERENCES orders(id) ON DELETE CASCADE,
  product_id  UUID REFERENCES products(id),
  vendor_id   UUID REFERENCES users(id),
  quantity    INTEGER NOT NULL CHECK (quantity > 0),
  unit_price  INTEGER NOT NULL,
  total_price INTEGER NOT NULL,
  product_name VARCHAR(200),
  product_unit VARCHAR(50),
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS payments (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id        UUID REFERENCES orders(id),
  transaction_id  VARCHAR(100) UNIQUE,
  amount          INTEGER NOT NULL,
  currency        VARCHAR(10) DEFAULT 'XOF',
  method          payment_method,
  status          payment_status DEFAULT 'en_attente',
  gateway_response JSONB,
  paid_at         TIMESTAMPTZ,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS reviews (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id  UUID REFERENCES products(id) ON DELETE CASCADE,
  user_id     UUID REFERENCES users(id),
  order_id    UUID REFERENCES orders(id),
  rating      SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment     TEXT,
  is_verified BOOLEAN DEFAULT false,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(product_id, user_id, order_id)
);

CREATE TABLE IF NOT EXISTS notifications (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID REFERENCES users(id) ON DELETE CASCADE,
  type        notif_type NOT NULL,
  title       VARCHAR(200) NOT NULL,
  message     TEXT NOT NULL,
  data        JSONB,
  is_read     BOOLEAN DEFAULT false,
  read_at     TIMESTAMPTZ,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cart_items (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID REFERENCES users(id) ON DELETE CASCADE,
  product_id  UUID REFERENCES products(id) ON DELETE CASCADE,
  quantity    INTEGER NOT NULL DEFAULT 1,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

CREATE TABLE IF NOT EXISTS wishlist (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID REFERENCES users(id) ON DELETE CASCADE,
  product_id  UUID REFERENCES products(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

`;

async function migrate() {
  const client = await pool.connect();
  try {
    console.log('🔄 Exécution des migrations...');
    await client.query(migrations);
    console.log('✅ Migrations réussies !');
  } catch (err) {
    console.error('❌ Erreur de migration:', err.message);
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

migrate();