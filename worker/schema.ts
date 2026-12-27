/**
 * SQL schema for LaunchGecko accounts.
 *
 * Every statement is valid in both PostgreSQL and SQLite (D1), so the same
 * migration runs on the PostgreSQL database and on the built-in D1 database.
 * See db/schema.sql for the PostgreSQL version with comments.
 */
export const SCHEMA_STATEMENTS: string[] = [
  `CREATE TABLE IF NOT EXISTS profiles (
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
  )`,
  `CREATE TABLE IF NOT EXISTS products (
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
  )`,
  `CREATE INDEX IF NOT EXISTS idx_products_founder_id ON products(founder_id)`,
  `CREATE INDEX IF NOT EXISTS idx_products_created_at ON products(created_at)`,
];
