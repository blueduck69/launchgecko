import { authPublicConfig, createRequestAuth, getAuthUser, isAuthConfigured, type Auth } from './auth';
import { ApiError, databaseKind, isUniqueViolation, openDatabase, type Database, type WorkerEnv } from './db';
import {
  createProduct,
  getOrCreateProfile,
  getPublicFounderByUsername,
  listProducts,
  parseProductInput,
  parseProfileUpdate,
  toAccountProfile,
  updateProfile,
} from './store';

function json(data: unknown, status = 200, personal = true): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': personal ? 'private, no-store' : 'no-store',
    },
  });
}

function methodNotAllowed(allowed: string[]): Response {
  return new Response(JSON.stringify({ error: 'method_not_allowed', message: 'Method not allowed.' }), {
    status: 405,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      allow: allowed.join(', '),
      'cache-control': 'no-store',
    },
  });
}

/**
 * Same-origin check for state-changing requests. The browser-set
 * Sec-Fetch-Site header covers pages that post with Origin: null.
 */
function isSameOriginRequest(request: Request, origin: string): boolean {
  const requestOrigin = request.headers.get('origin');
  if (requestOrigin && requestOrigin !== 'null') {
    try {
      return new URL(requestOrigin).origin === new URL(origin).origin;
    } catch {
      return false;
    }
  }
  return request.headers.get('sec-fetch-site') === 'same-origin';
}

async function readJsonBody(request: Request): Promise<unknown> {
  const text = await request.text();
  if (text.length > 20_000) throw new ApiError(413, 'body_too_large', 'The request is too large.');
  if (!text.trim()) throw new ApiError(400, 'invalid_body', 'Send a JSON object.');
  try {
    return JSON.parse(text);
  } catch {
    throw new ApiError(400, 'invalid_body', 'Send valid JSON.');
  }
}

async function handleApi(request: Request, env: WorkerEnv, auth: Auth | null): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname;

  if (path === '/api/health' && request.method === 'GET') {
    const kind = databaseKind(env);
    return json({ ok: true, auth: 'better-auth', database: kind }, 200, false);
  }

  if (path === '/api/auth-config' && (request.method === 'GET' || request.method === 'HEAD')) {
    return json(authPublicConfig(env), 200, false);
  }

  const writing = request.method !== 'GET' && request.method !== 'HEAD';
  if (writing && (path === '/api/me' || path === '/api/products')) {
    if (!isSameOriginRequest(request, env.APP_ORIGIN)) {
      return json({ error: 'forbidden', message: 'This request came from another site.' }, 403);
    }
  }

  let db: Database | null = null;
  try {
    db = await openDatabase(env);
    return await routeApi(request, auth, db);
  } catch (error) {
    if (error instanceof ApiError) {
      return json({ error: error.code, message: error.message }, error.status);
    }
    if (isUniqueViolation(error)) {
      return json({ error: 'conflict', message: 'That change conflicts with an existing record.' }, 409);
    }
    // Safe diagnostics only: never log cookies, tokens or request bodies.
    console.error('LaunchGecko API error', error instanceof Error ? error.message : String(error));
    return json({ error: 'server_error', message: 'Something went wrong. Please try again.' }, 500);
  } finally {
    if (db) await db.close();
  }
}

async function requireUser(request: Request, auth: Auth | null) {
  const user = await getAuthUser(request, auth);
  if (!user) throw new ApiError(401, 'sign_in_required', 'Sign in to continue.');
  return user;
}

async function routeApi(request: Request, auth: Auth | null, db: Database): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method;

  if (path === '/api/me') {
    if (method === 'GET' || method === 'HEAD') {
      const user = await requireUser(request, auth);
      const profile = await getOrCreateProfile(db, user);
      return json({ profile: toAccountProfile(profile) });
    }
    if (method === 'PATCH') {
      const user = await requireUser(request, auth);
      const profile = await getOrCreateProfile(db, user);
      const body = await readJsonBody(request);
      const update = parseProfileUpdate(body);
      const updated = await updateProfile(db, profile.id, update);
      return json({ profile: toAccountProfile(updated) });
    }
    return methodNotAllowed(['GET', 'PATCH']);
  }

  if (path === '/api/products') {
    if (method === 'GET' || method === 'HEAD') {
      return json({ products: await listProducts(db) }, 200, false);
    }
    if (method === 'POST') {
      const user = await requireUser(request, auth);
      const profile = await getOrCreateProfile(db, user);
      const body = await readJsonBody(request);
      const input = parseProductInput(body);
      const product = await createProduct(db, profile, input);
      return json({ product }, 201);
    }
    return methodNotAllowed(['GET', 'POST']);
  }

  if (path.startsWith('/api/founders/')) {
    if (method !== 'GET' && method !== 'HEAD') return methodNotAllowed(['GET']);
    const raw = path.slice('/api/founders/'.length);
    if (!raw || raw.includes('/')) return json({ error: 'not_found', message: 'Founder not found.' }, 404);
    let username: string;
    try {
      username = decodeURIComponent(raw).trim().toLowerCase();
    } catch {
      return json({ error: 'not_found', message: 'Founder not found.' }, 404);
    }
    const result = await getPublicFounderByUsername(db, username);
    if (!result) return json({ error: 'not_found', message: 'Founder not found.' }, 404);
    return json(result, 200, false);
  }

  return json({ error: 'not_found', message: 'API route not found.' }, 404);
}

async function serveApp(request: Request, env: WorkerEnv): Promise<Response> {
  const url = new URL(request.url);
  const response = await env.ASSETS.fetch(request);
  if (response.status !== 404) return response;
  if (request.method !== 'GET' && request.method !== 'HEAD') return response;
  if (/\.[a-zA-Z0-9]{1,8}$/.test(url.pathname)) return response;

  const indexUrl = new URL('/', url);
  const indexRequest = new Request(indexUrl.toString(), {
    method: 'GET',
    headers: request.headers,
  });
  const index = await env.ASSETS.fetch(indexRequest);
  if (index.status !== 200) return response;
  const headers = new Headers(index.headers);
  headers.set('cache-control', 'no-cache');
  return new Response(index.body, { status: 200, statusText: 'OK', headers });
}

function needsAuth(request: Request, pathname: string): boolean {
  if (pathname === '/api/auth' || pathname.startsWith('/api/auth/')) return true;
  if (pathname === '/api/me') return true;
  if (pathname === '/api/products' && request.method !== 'GET' && request.method !== 'HEAD') return true;
  return false;
}

export async function handleRequest(request: Request, env: WorkerEnv, auth: Auth | null): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname;

  if (path === '/api/auth' || path.startsWith('/api/auth/')) {
    if (!auth) return json({ error: 'auth_unavailable', message: 'Sign-in is not set up on this server yet.' }, 503);
    try {
      return await auth.handler(request);
    } catch (error) {
      console.error('LaunchGecko auth error', error instanceof Error ? error.message : String(error));
      return json({ error: 'auth_error', message: 'Sign-in could not be completed. Please try again.' }, 500);
    }
  }
  if (path.startsWith('/api/')) {
    return handleApi(request, env, auth);
  }
  return serveApp(request, env);
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);
    if (needsAuth(request, url.pathname)) {
      if (!isAuthConfigured(env)) {
        return json({ error: 'auth_unavailable', message: 'Sign-in is not set up on this server yet.' }, 503);
      }
      let requestAuth;
      try {
        requestAuth = await createRequestAuth(env);
      } catch (error) {
        if (error instanceof ApiError) {
          return json({ error: error.code, message: error.message }, error.status);
        }
        console.error('LaunchGecko auth setup error', error instanceof Error ? error.message : String(error));
        return json({ error: 'auth_unavailable', message: 'Sign-in is not available right now. Please try again.' }, 503);
      }
      try {
        return await handleRequest(request, env, requestAuth.auth);
      } finally {
        await requestAuth.close();
      }
    }
    return handleRequest(request, env, null);
  },
};
