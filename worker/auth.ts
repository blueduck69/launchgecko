import { betterAuth } from 'better-auth';
import type { BetterAuthOptions } from 'better-auth';
import { getMigrations } from 'better-auth/db/migration';
import pg from 'pg';
import { ApiError, openDatabase, type WorkerEnv } from './db';
import { sendAuthEmail } from './email';
import { getOrCreateProfile } from './store';

export type Auth = ReturnType<typeof betterAuth>;

/** The part of a Better Auth user that LaunchGecko needs. */
export interface AuthUser {
  id: string;
  email: string | null;
  image: string | null;
}

export interface RequestAuth {
  auth: Auth;
  /** Ends the per-request PostgreSQL pool. D1 needs no cleanup. */
  close: () => Promise<void>;
}

const migrations = new Map<string, Promise<void>>();

function text(value: string | undefined | null): string {
  return typeof value === 'string' ? value.trim() : '';
}

export function isAuthConfigured(env: WorkerEnv): boolean {
  return Boolean(text(env.BETTER_AUTH_SECRET)) && Boolean(text(env.DATABASE_URL) || env.DB);
}

/** Public, non-secret flags that let the UI disable providers that are not configured. */
export function authPublicConfig(env: WorkerEnv) {
  return {
    google: Boolean(text(env.GOOGLE_CLIENT_ID) && text(env.GOOGLE_CLIENT_SECRET)),
    github: Boolean(text(env.GITHUB_CLIENT_ID) && text(env.GITHUB_CLIENT_SECRET)),
    emailDelivery: Boolean(text(env.RESEND_API_KEY)),
  };
}

function buildAuth(env: WorkerEnv, database: BetterAuthOptions['database']): Auth {
  const secret = text(env.BETTER_AUTH_SECRET);
  if (!secret) throw new ApiError(503, 'auth_unavailable', 'Sign-in is not set up on this server yet.');

  const baseURL = text(env.APP_ORIGIN).replace(/\/+$/, '');
  const trustedOrigins = [
    baseURL,
    ...text(env.TRUSTED_ORIGINS)
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
  ].filter(Boolean);

  const socialProviders: NonNullable<BetterAuthOptions['socialProviders']> = {};
  if (text(env.GOOGLE_CLIENT_ID) && text(env.GOOGLE_CLIENT_SECRET)) {
    socialProviders.google = {
      clientId: text(env.GOOGLE_CLIENT_ID),
      clientSecret: text(env.GOOGLE_CLIENT_SECRET),
    };
  }
  if (text(env.GITHUB_CLIENT_ID) && text(env.GITHUB_CLIENT_SECRET)) {
    socialProviders.github = {
      clientId: text(env.GITHUB_CLIENT_ID),
      clientSecret: text(env.GITHUB_CLIENT_SECRET),
    };
  }

  return betterAuth({
    appName: 'LaunchGecko',
    baseURL,
    basePath: '/api/auth',
    secret,
    database,
    trustedOrigins,
    telemetry: { enabled: false },
    advanced: {
      ipAddress: {
        // Workers do not forward X-Forwarded-For. Use Cloudflare's client IP header.
        ipAddressHeaders: ['cf-connecting-ip'],
      },
    },
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      maxPasswordLength: 128,
      requireEmailVerification: true,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, url }) => {
        await sendAuthEmail(env, {
          to: user.email,
          subject: 'Reset your LaunchGecko password',
          heading: 'Reset your password',
          body:
            'Use this link to choose a new password for your LaunchGecko account. The link expires in one hour. ' +
            'If you did not ask for this, you can ignore this email.',
          linkLabel: 'Choose a new password',
          url,
        });
      },
    },
    emailVerification: {
      sendOnSignUp: true,
      autoSignInAfterVerification: true,
      expiresIn: 60 * 60,
      sendVerificationEmail: async ({ user, url }) => {
        await sendAuthEmail(env, {
          to: user.email,
          subject: 'Verify your email for LaunchGecko',
          heading: 'Confirm your email',
          body:
            'Welcome to LaunchGecko. Use this link to confirm your email address and finish setting up your account. ' +
            'The link expires in one hour.',
          linkLabel: 'Verify my email',
          url,
        });
      },
    },
    socialProviders,
    // Create the LaunchGecko profile as soon as an account is registered.
    databaseHooks: {
      user: {
        create: {
          after: async (user) => {
            try {
              const db = await openDatabase(env);
              try {
                await getOrCreateProfile(db, {
                  id: user.id,
                  email: user.email ?? null,
                  image: user.image ?? null,
                });
              } finally {
                await db.close();
              }
            } catch (error) {
              // The profile is also created on the first authenticated /api/me
              // request, so a failure here must not block registration.
              console.error('LaunchGecko profile setup error', error instanceof Error ? error.message : String(error));
            }
          },
        },
      },
    },
    // Keep the auth tables separate from the existing profiles and products tables.
    user: { modelName: 'auth_user' },
    session: { modelName: 'auth_session' },
    account: { modelName: 'auth_account' },
    verification: { modelName: 'auth_verification' },
  }) as unknown as Auth;
}

async function ensureAuthSchema(auth: Auth, cacheKey: string): Promise<void> {
  const existing = migrations.get(cacheKey);
  if (existing) return existing;

  const work = (async () => {
    // Better Auth creates only the missing auth_* tables. It never drops or
    // rewrites the existing LaunchGecko tables.
    const plan = await getMigrations(auth.options);
    if (plan.toBeCreated.length > 0 || plan.toBeAdded.length > 0 || plan.toBeAddedIndexes.length > 0) {
      await plan.runMigrations();
    }
  })();

  migrations.set(cacheKey, work);
  try {
    await work;
  } catch (error) {
    migrations.delete(cacheKey);
    throw error;
  }
}

/**
 * Builds a Better Auth instance for one request.
 *
 * PostgreSQL is used when DATABASE_URL is set. Workers cannot reuse a
 * PostgreSQL pool across requests, so a pool is opened here and closed after
 * the response. The D1 binding is the fallback when DATABASE_URL is
 * absent, which keeps the preview site working.
 */
export async function createRequestAuth(env: WorkerEnv): Promise<RequestAuth> {
  if (!isAuthConfigured(env)) {
    throw new ApiError(503, 'auth_unavailable', 'Sign-in is not set up on this server yet.');
  }

  let close: () => Promise<void> = async () => {};
  let database: BetterAuthOptions['database'];
  let cacheKey: string;

  if (text(env.DATABASE_URL)) {
    const connectionString = text(env.DATABASE_URL);
    const pool = new pg.Pool({ connectionString, max: 1, connectionTimeoutMillis: 15_000 });
    // A broken idle connection must not crash the request.
    pool.on('error', () => {});
    database = pool as unknown as BetterAuthOptions['database'];
    cacheKey = `pg:${connectionString}`;
    close = async () => {
      try {
        await pool.end();
      } catch {
        // The request is already finished.
      }
    };
  } else if (env.DB) {
    database = env.DB as unknown as BetterAuthOptions['database'];
    cacheKey = `d1:${text(env.APP_ORIGIN)}`;
  } else {
    throw new ApiError(503, 'database_unavailable', 'Accounts are not connected to a database yet.');
  }

  const auth = buildAuth(env, database);
  try {
    await ensureAuthSchema(auth, cacheKey);
  } catch (error) {
    await close();
    throw error;
  }
  return { auth, close };
}

export async function getAuthUser(request: Request, auth: Auth | null): Promise<AuthUser | null> {
  if (!auth) return null;
  const session = await auth.api.getSession({ headers: request.headers });
  const user = session?.user;
  if (!user) return null;
  return {
    id: user.id,
    email: user.email ?? null,
    image: user.image ?? null,
  };
}
