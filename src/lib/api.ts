import type { Founder } from '../data/founders';
import type { Category, Product } from '../data/products';

export interface AccountProfile {
  id: string;
  username: string | null;
  displayName: string | null;
  email: string | null;
  bio: string | null;
  location: string | null;
  website: string | null;
  avatarUrl: string | null;
  createdAt: string;
}

export interface PublicFounder {
  id: string;
  username: string;
  displayName: string | null;
  bio: string | null;
  location: string | null;
  avatarUrl: string | null;
  createdAt: string;
}

export interface ApiProduct {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: string;
  glyph: string;
  tone: number;
  votes: number;
  comments: number;
  createdAt: string;
  founder: PublicFounder;
}

export interface ProfilePatch {
  username?: string;
  displayName?: string | null;
  bio?: string | null;
  location?: string | null;
  website?: string | null;
}

export interface NewProductPayload {
  name: string;
  tagline: string;
  description: string;
  category: Category;
  glyph: string;
  tone: number;
}

/** A request to the LaunchGecko API. `status: 0` means the API is not reachable. */
export class ApiRequestError extends Error {
  status: number;
  code: string;

  constructor(message: string, status: number, code: string) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.code = code;
  }
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      credentials: 'same-origin',
      headers: {
        accept: 'application/json',
        ...(options.body ? { 'content-type': 'application/json' } : {}),
        ...(options.headers ?? {}),
      },
    });
  } catch {
    throw new ApiRequestError('The LaunchGecko server is not reachable.', 0, 'unavailable');
  }

  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    throw new ApiRequestError('The LaunchGecko server is not reachable.', 0, 'unavailable');
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    throw new ApiRequestError('The server sent an unexpected response.', response.status, 'invalid_response');
  }

  if (!response.ok) {
    const data = (body ?? {}) as { message?: string; error?: string };
    throw new ApiRequestError(data.message || 'Something went wrong. Please try again.', response.status, data.error || 'request_failed');
  }
  return body as T;
}

export const api = {
  me: () => request<{ profile: AccountProfile }>('/api/me'),
  updateMe: (patch: ProfilePatch) =>
    request<{ profile: AccountProfile }>('/api/me', { method: 'PATCH', body: JSON.stringify(patch) }),
  products: () => request<{ products: ApiProduct[] }>('/api/products'),
  createProduct: (input: NewProductPayload) =>
    request<{ product: ApiProduct }>('/api/products', { method: 'POST', body: JSON.stringify(input) }),
  founder: (username: string) =>
    request<{ founder: PublicFounder; products: ApiProduct[] }>(
      `/api/founders/${encodeURIComponent(username)}`,
    ),
};

const FOUNDER_COLOURS: Array<{ bg: string; fg: string }> = [
  { bg: '#2455E8', fg: '#FFFFFF' },
  { bg: '#FFD84D', fg: '#171717' },
  { bg: '#FFE3D6', fg: '#171717' },
  { bg: '#DDF25C', fg: '#171717' },
  { bg: '#F2E9FF', fg: '#171717' },
  { bg: '#C9D6FF', fg: '#171717' },
  { bg: '#FF8A4C', fg: '#171717' },
];

export function coloursForName(value: string): { avatarBg: string; avatarFg: string } {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) % 100000;
  }
  const colour = FOUNDER_COLOURS[hash % FOUNDER_COLOURS.length];
  return { avatarBg: colour.bg, avatarFg: colour.fg };
}

export function formatJoined(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Recently';
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function founderFromPublic(person: PublicFounder): Founder {
  const username = person.username;
  const name = person.displayName?.trim() || `@${username}`;
  const colours = coloursForName(username || name);
  return {
    id: `db:${person.id}`,
    name,
    handle: username,
    role: 'Founder on LaunchGecko',
    bio: person.bio?.trim() || 'No bio yet. This founder is just getting started on LaunchGecko.',
    location: person.location?.trim() || 'Somewhere on the internet',
    joined: formatJoined(person.createdAt),
    followers: 0,
    following: 0,
    avatarBg: colours.avatarBg,
    avatarFg: colours.avatarFg,
    avatarUrl: person.avatarUrl,
  };
}

export function founderFromAccount(person: AccountProfile): Founder {
  const username = person.username ?? '';
  const name = person.displayName?.trim() || (username ? `@${username}` : 'You');
  const colours = coloursForName(username || person.id);
  return {
    id: `db:${person.id}`,
    name,
    handle: username,
    role: 'Founder on LaunchGecko',
    bio: person.bio?.trim() || 'No bio yet. Add one whenever you like.',
    location: person.location?.trim() || 'Somewhere on the internet',
    joined: formatJoined(person.createdAt),
    followers: 0,
    following: 0,
    avatarBg: colours.avatarBg,
    avatarFg: colours.avatarFg,
    avatarUrl: person.avatarUrl,
  };
}

export function productFromApi(product: ApiProduct, currentProfileId: string | null): Product {
  const founder = founderFromPublic(product.founder);
  const created = new Date(product.createdAt).getTime();
  const daysAgo = Number.isFinite(created) ? Math.max(0, Math.floor((Date.now() - created) / 86_400_000)) : 0;
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    tagline: product.tagline,
    description: product.description,
    category: product.category as Category,
    founderId: founder.id,
    founder,
    featured: false,
    votes: product.votes,
    comments: product.comments,
    launchDate: product.createdAt,
    daysAgo,
    weeklyGrowth: 0,
    glyph: product.glyph,
    tone: product.tone,
    isUserProduct: currentProfileId !== null && founder.id === `db:${currentProfileId}`,
    isServerProduct: true,
  };
}
