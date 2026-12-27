-- LaunchGecko PostgreSQL schema.
-- Applied automatically by the Worker on first use (see worker/schema.ts).
-- The same statements also run on the built-in D1 database.

CREATE TABLE IF NOT EXISTS profiles (
  id TEXT PRIMARY KEY,
  freebuff_sub TEXT NOT NULL UNIQUE,
  email TEXT,
  username TEXT UNIQUE,
  display_name TEXT,
  bio TEXT,
  location TEXT,
  website TEXT,
  avatar_url TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  tagline TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  founder_id TEXT NOT NULL REFERENCES profiles(id),
  glyph TEXT NOT NULL,
  tone INTEGER NOT NULL DEFAULT 0,
  votes INTEGER NOT NULL DEFAULT 0,
  comments INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_products_founder_id ON products(founder_id);
CREATE INDEX IF NOT EXISTS idx_products_created_at ON products(created_at);
