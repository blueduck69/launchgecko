import pg from 'pg';
import { SCHEMA_STATEMENTS } from './schema';

/** Minimal D1 binding surface used by this Worker. */
export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<unknown>;
}

export interface D1DatabaseLike {
  prepare(query: string): D1PreparedStatement;
  batch?(statements: D1PreparedStatement[]): Promise<unknown>;
  exec?(query: string): Promise<unknown>;
}

export interface WorkerEnv {
  ASSETS: { fetch(request: Request): Promise<Response> };
  DB?: D1DatabaseLike;
  DATABASE_URL?: string;
  APP_ORIGIN: string;
  BETTER_AUTH_SECRET?: string;
  TRUSTED_ORIGINS?: string;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  GITHUB_CLIENT_ID?: string;
  GITHUB_CLIENT_SECRET?: string;
  RESEND_API_KEY?: string;
  EMAIL_FROM?: string;
  /** Local development only: write verification and reset links to the log. */
  AUTH_DEBUG_LINKS?: string;
}

export interface Database {
  kind: 'postgres' | 'd1';
  all<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T[]>;
  first<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T | null>;
  run(sql: string, params?: unknown[]): Promise<void>;
  close(): Promise<void>;
}

/** Error shape that is safe to show to a client. */
export class ApiError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export function isUniqueViolation(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const candidate = error as { code?: string; message?: string; cause?: unknown };
  if (candidate.code === '23505' || candidate.code === 'SQLITE_CONSTRAINT_UNIQUE') return true;
  if (typeof candidate.message === 'string' && /unique constraint|unique constraint failed|duplicate key/i.test(candidate.message)) {
    return true;
  }
  return candidate.cause ? isUniqueViolation(candidate.cause) : false;
}

export function databaseKind(env: WorkerEnv): 'postgres' | 'd1' | null {
  if (typeof env.DATABASE_URL === 'string' && env.DATABASE_URL.trim()) return 'postgres';
  if (env.DB) return 'd1';
  return null;
}

/** Rewrites `?` placeholders to PostgreSQL `$1, $2, ...`. */
function toPostgresPlaceholders(sql: string): string {
  let index = 0;
  return sql.replace(/\?/g, () => {
    index += 1;
    return `$${index}`;
  });
}

function normalizeD1Param(value: unknown): unknown {
  if (value === undefined) return null;
  if (typeof value === 'boolean') return value ? 1 : 0;
  return value;
}

class D1Database implements Database {
  readonly kind = 'd1' as const;

  constructor(private readonly d1: D1DatabaseLike) {}

  async all<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
    const result = await this.d1
      .prepare(sql)
      .bind(...params.map(normalizeD1Param))
      .all<T>();
    return result.results ?? [];
  }

  async first<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T | null> {
    const row = await this.d1
      .prepare(sql)
      .bind(...params.map(normalizeD1Param))
      .first<T>();
    return row ?? null;
  }

  async run(sql: string, params: unknown[] = []): Promise<void> {
    await this.d1
      .prepare(sql)
      .bind(...params.map(normalizeD1Param))
      .run();
  }

  async close(): Promise<void> {
    // D1 needs no cleanup.
  }
}

class PostgresDatabase implements Database {
  readonly kind = 'postgres' as const;

  private client: pg.Client | null = null;
  private connecting: Promise<pg.Client> | null = null;

  constructor(private readonly connectionString: string) {}

  private async getClient(): Promise<pg.Client> {
    if (this.client) return this.client;
    if (!this.connecting) {
      this.connecting = (async () => {
        const client = new pg.Client({ connectionString: this.connectionString });
        await client.connect();
        this.client = client;
        return client;
      })();
    }
    try {
      return await this.connecting;
    } catch (error) {
      this.connecting = null;
      throw error;
    }
  }

  async all<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
    const client = await this.getClient();
    const result = await client.query(toPostgresPlaceholders(sql), params);
    return result.rows as T[];
  }

  async first<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T | null> {
    const rows = await this.all<T>(sql, params);
    return rows[0] ?? null;
  }

  async run(sql: string, params: unknown[] = []): Promise<void> {
    const client = await this.getClient();
    await client.query(toPostgresPlaceholders(sql), params);
  }

  async close(): Promise<void> {
    const client = this.client;
    this.client = null;
    this.connecting = null;
    if (client) {
      try {
        await client.end();
      } catch {
        // The request is already finished. A socket close error is not useful.
      }
    }
  }
}

const schemaReady = new Map<string, Promise<void>>();

async function applySchema(db: Database, cacheKey: string): Promise<void> {
  const existing = schemaReady.get(cacheKey);
  if (existing) return existing;
  const work = (async () => {
    for (const statement of SCHEMA_STATEMENTS) {
      await db.run(statement);
    }
  })();
  schemaReady.set(cacheKey, work);
  try {
    await work;
  } catch (error) {
    schemaReady.delete(cacheKey);
    throw error;
  }
}

/**
 * Opens the database for one request. A PostgreSQL connection is used when
 * DATABASE_URL is configured (PostgreSQL is the primary data layer). Otherwise
 * the D1 binding is used as a fallback.
 */
export async function openDatabase(env: WorkerEnv): Promise<Database> {
  if (typeof env.DATABASE_URL === 'string' && env.DATABASE_URL.trim()) {
    const db = new PostgresDatabase(env.DATABASE_URL.trim());
    await applySchema(db, `postgres:${env.DATABASE_URL.trim()}`);
    return db;
  }
  if (env.DB) {
    const db = new D1Database(env.DB);
    await applySchema(db, `d1:${env.APP_ORIGIN ?? 'default'}`);
    return db;
  }
  throw new ApiError(503, 'database_unavailable', 'Accounts are not connected to a database yet.');
}
