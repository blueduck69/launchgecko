import { ApiError, isUniqueViolation, type Database } from './db';
import demoSlugs from './demo-slugs.json';
import reservedHandles from './reserved-handles.json';

export const CATEGORIES = [
  'AI',
  'Developer Tools',
  'Productivity',
  'Design',
  'Marketing',
  'No-Code',
  'Fintech',
  'Community',
  'Education',
  'Health',
  'Analytics',
] as const;

export const GLYPHS = [
  'Sparkles',
  'Rocket',
  'PenTool',
  'Layers',
  'Blocks',
  'BarChart3',
  'Bot',
  'Camera',
  'NotebookPen',
  'MessageSquareText',
] as const;

const RESERVED_USERNAMES = new Set<string>([
  'admin',
  'api',
  'auth',
  'login',
  'logout',
  'signup',
  'signin',
  'signout',
  'submit',
  'explore',
  'community',
  'collections',
  'products',
  'product',
  'founders',
  'founder',
  'notifications',
  'profile',
  'settings',
  'account',
  'launchgecko',
  'support',
  'help',
  'about',
  'home',
  'me',
  'root',
  'system',
  'official',
  'new',
  'edit',
  ...(reservedHandles as string[]),
]);

const DEMO_SLUGS = new Set<string>(demoSlugs as string[]);

const USERNAME_PATTERN = /^[a-z][a-z0-9](?:[a-z0-9-]{1,22}[a-z0-9])?$/;

export interface ProfileRow {
  id: string;
  /** Legacy column name. Kept so existing rows and products stay intact. */
  freebuff_sub: string;
  email: string | null;
  username: string | null;
  display_name: string | null;
  bio: string | null;
  location: string | null;
  website: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProductRow {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: string;
  founder_id: string;
  glyph: string;
  tone: number;
  votes: number;
  comments: number;
  created_at: string;
}

export interface PublicProfile {
  id: string;
  username: string;
  displayName: string | null;
  bio: string | null;
  location: string | null;
  avatarUrl: string | null;
  createdAt: string;
}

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
  founder: PublicProfile;
}

interface JoinedProductRow extends ProductRow {
  username: string;
  display_name: string | null;
  bio: string | null;
  location: string | null;
  avatar_url: string | null;
  founder_created_at: string;
}

function nowIso(): string {
  return new Date().toISOString();
}

export function normalizeUsername(value: string): string {
  return value.trim().toLowerCase();
}

export function validateUsername(value: string): string | null {
  if (!value) return 'Choose a username.';
  if (value.length < 3) return 'Use at least 3 characters.';
  if (value.length > 24) return 'Keep the username under 24 characters.';
  if (!USERNAME_PATTERN.test(value)) {
    return 'Use lowercase letters, numbers and hyphens. Start with a letter and end with a letter or number.';
  }
  if (RESERVED_USERNAMES.has(value)) return 'That username is reserved. Try another one.';
  return null;
}

function toPublicProfile(row: {
  id: string;
  username: string | null;
  display_name: string | null;
  bio: string | null;
  location: string | null;
  avatar_url: string | null;
  created_at: string;
}): PublicProfile {
  return {
    id: row.id,
    username: row.username ?? '',
    displayName: row.display_name,
    bio: row.bio,
    location: row.location,
    avatarUrl: row.avatar_url,
    createdAt: row.created_at,
  };
}

export function toAccountProfile(row: ProfileRow): AccountProfile {
  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    email: row.email,
    bio: row.bio,
    location: row.location,
    website: row.website,
    avatarUrl: row.avatar_url,
    createdAt: row.created_at,
  };
}

function toFounder(row: {
  id: string;
  username: string | null;
  display_name: string | null;
  bio: string | null;
  location: string | null;
  avatar_url: string | null;
  created_at: string;
}): PublicProfile {
  return toPublicProfile(row);
}

function toApiProduct(row: ProductRow, founderRow: {
  id: string;
  username: string | null;
  display_name: string | null;
  bio: string | null;
  location: string | null;
  avatar_url: string | null;
  created_at: string;
}): ApiProduct {
  return {
    id: `db:${row.id}`,
    slug: row.slug,
    name: row.name,
    tagline: row.tagline,
    description: row.description,
    category: row.category,
    glyph: row.glyph,
    tone: row.tone,
    votes: row.votes,
    comments: row.comments,
    createdAt: row.created_at,
    founder: toFounder(founderRow),
  };
}

export interface ProfileUser {
  id: string;
  email?: string | null;
  image?: string | null;
}

/** New profiles are keyed by the Better Auth user ID in the existing legacy column. */
function profileAccountKey(user: ProfileUser): string {
  return `auth:${user.id}`;
}

export async function getOrCreateProfile(db: Database, user: ProfileUser): Promise<ProfileRow> {
  const accountKey = profileAccountKey(user);
  const existing = await db.first<ProfileRow>('SELECT * FROM profiles WHERE freebuff_sub = ?', [accountKey]);
  if (existing) return existing;

  const id = crypto.randomUUID();
  const timestamp = nowIso();
  const email = user.email ?? null;
  // Display name stays empty at sign-up. Never publish the email address or its local part.
  const avatarUrl = user.image && /^https:\/\//i.test(user.image) ? user.image : null;

  try {
    await db.run(
      `INSERT INTO profiles (id, freebuff_sub, email, username, display_name, bio, location, website, avatar_url, created_at, updated_at)
       VALUES (?, ?, ?, NULL, NULL, NULL, NULL, NULL, ?, ?, ?)`,
      [id, accountKey, email, avatarUrl, timestamp, timestamp],
    );
  } catch (error) {
    if (!isUniqueViolation(error)) throw error;
    const raced = await db.first<ProfileRow>('SELECT * FROM profiles WHERE freebuff_sub = ?', [accountKey]);
    if (raced) return raced;
    throw error;
  }

  const created = await db.first<ProfileRow>('SELECT * FROM profiles WHERE id = ?', [id]);
  if (!created) throw new ApiError(500, 'profile_error', 'Could not create your profile.');
  return created;
}

interface ProfileUpdate {
  username?: string | null;
  displayName?: string | null;
  bio?: string | null;
  location?: string | null;
  website?: string | null;
}

function cleanText(value: unknown, max: number, label: string): string | null {
  if (value === null) return null;
  if (typeof value !== 'string') throw new ApiError(400, 'invalid_field', `${label} must be text.`);
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.length > max) throw new ApiError(400, 'invalid_field', `${label} must be ${max} characters or fewer.`);
  return trimmed;
}

export function parseProfileUpdate(input: unknown): ProfileUpdate {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new ApiError(400, 'invalid_body', 'Send a JSON object.');
  }
  const data = input as Record<string, unknown>;
  const update: ProfileUpdate = {};

  if ('username' in data) {
    if (data.username === null || data.username === '') {
      throw new ApiError(400, 'invalid_username', 'A username cannot be removed after it is set.');
    }
    if (typeof data.username !== 'string') {
      throw new ApiError(400, 'invalid_username', 'Username must be text.');
    }
    const username = normalizeUsername(data.username);
    const problem = validateUsername(username);
    if (problem) throw new ApiError(400, 'invalid_username', problem);
    update.username = username;
  }
  if ('displayName' in data) update.displayName = cleanText(data.displayName, 60, 'Display name');
  if ('bio' in data) update.bio = cleanText(data.bio, 300, 'Bio');
  if ('location' in data) update.location = cleanText(data.location, 80, 'Location');
  if ('website' in data) {
    const website = cleanText(data.website, 200, 'Website');
    if (website) {
      let valid = false;
      try {
        const url = new URL(website);
        valid = url.protocol === 'https:' || url.protocol === 'http:';
      } catch {
        valid = false;
      }
      if (!valid) throw new ApiError(400, 'invalid_field', 'Website must be a full http:// or https:// link.');
    }
    update.website = website;
  }

  return update;
}

export async function updateProfile(db: Database, profileId: string, update: ProfileUpdate): Promise<ProfileRow> {
  const sets: string[] = [];
  const params: unknown[] = [];

  if (update.username !== undefined) {
    const taken = await db.first<{ id: string }>('SELECT id FROM profiles WHERE username = ? AND id <> ?', [
      update.username,
      profileId,
    ]);
    if (taken) throw new ApiError(409, 'username_taken', 'That username is already taken. Try another one.');
    sets.push('username = ?');
    params.push(update.username);
  }
  if (update.displayName !== undefined) {
    sets.push('display_name = ?');
    params.push(update.displayName);
  }
  if (update.bio !== undefined) {
    sets.push('bio = ?');
    params.push(update.bio);
  }
  if (update.location !== undefined) {
    sets.push('location = ?');
    params.push(update.location);
  }
  if (update.website !== undefined) {
    sets.push('website = ?');
    params.push(update.website);
  }

  if (sets.length > 0) {
    sets.push('updated_at = ?');
    params.push(nowIso(), profileId);
    try {
      await db.run(`UPDATE profiles SET ${sets.join(', ')} WHERE id = ?`, params);
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ApiError(409, 'username_taken', 'That username is already taken. Try another one.');
      }
      throw error;
    }
  }

  const updated = await db.first<ProfileRow>('SELECT * FROM profiles WHERE id = ?', [profileId]);
  if (!updated) throw new ApiError(404, 'profile_not_found', 'We could not find that profile.');
  return updated;
}

export async function findProfileByUsername(db: Database, username: string): Promise<ProfileRow | null> {
  return db.first<ProfileRow>('SELECT * FROM profiles WHERE username = ?', [username]);
}

const PRODUCT_SELECT = `SELECT p.*, pr.username AS username, pr.display_name AS display_name, pr.bio AS bio,
  pr.location AS location, pr.avatar_url AS avatar_url, pr.created_at AS founder_created_at
  FROM products p JOIN profiles pr ON pr.id = p.founder_id`;

export async function listProducts(db: Database): Promise<ApiProduct[]> {
  const rows = await db.all<JoinedProductRow>(`${PRODUCT_SELECT} ORDER BY p.created_at DESC`);
  return rows.map((row) =>
    toApiProduct(row, {
      id: row.founder_id,
      username: row.username,
      display_name: row.display_name,
      bio: row.bio,
      location: row.location,
      avatar_url: row.avatar_url,
      created_at: row.founder_created_at,
    }),
  );
}

export async function listProductsByFounder(db: Database, membership: string): Promise<ApiProduct[]> {
  const rows = await db.all<JoinedProductRow>(`${PRODUCT_SELECT} WHERE p.founder_id = ? ORDER BY p.created_at DESC`, [
    membership,
  ]);
  return rows.map((row) =>
    toApiProduct(row, {
      id: row.founder_id,
      username: row.username,
      display_name: row.display_name,
      bio: row.bio,
      location: row.location,
      avatar_url: row.avatar_url,
      created_at: row.founder_created_at,
    }),
  );
}

export async function getPublicFounderByUsername(
  db: Database,
  username: string,
): Promise<{ founder: PublicProfile; products: ApiProduct[] } | null> {
  const row = await findProfileByUsername(db, username);
  if (!row) return null;
  return {
    founder: toPublicProfile(row),
    products: await listProductsByFounder(db, row.id),
  };
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

interface ProductInput {
  name: string;
  tagline: string;
  description: string;
  category: string;
  glyph: string;
  tone: number;
}

export function parseProductInput(input: unknown): ProductInput {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new ApiError(400, 'invalid_body', 'Send a JSON object.');
  }
  const data = input as Record<string, unknown>;
  const name = typeof data.name === 'string' ? data.name.trim() : '';
  const tagline = typeof data.tagline === 'string' ? data.tagline.trim() : '';
  const description = typeof data.description === 'string' ? data.description.trim() : '';
  const category = typeof data.category === 'string' ? data.category : '';
  const glyph = typeof data.glyph === 'string' ? data.glyph : 'Sparkles';
  const tone = typeof data.tone === 'number' && Number.isInteger(data.tone) ? data.tone : 0;

  if (name.length < 2) throw new ApiError(400, 'invalid_name', 'Add a product name (at least 2 characters).');
  if (name.length > 40) throw new ApiError(400, 'invalid_name', 'Keep the name under 40 characters.');
  if (tagline.length < 8) throw new ApiError(400, 'invalid_tagline', 'Write a tagline of at least 8 characters.');
  if (tagline.length > 70) throw new ApiError(400, 'invalid_tagline', 'Keep the tagline under 70 characters.');
  if (description.length < 30) {
    throw new ApiError(400, 'invalid_description', 'Add a bit more detail (at least 30 characters).');
  }
  if (description.length > 280) {
    throw new ApiError(400, 'invalid_description', 'Keep the description under 280 characters.');
  }
  if (!(CATEGORIES as readonly string[]).includes(category)) {
    throw new ApiError(400, 'invalid_category', 'Pick the category that fits best.');
  }
  if (!(GLYPHS as readonly string[]).includes(glyph)) {
    throw new ApiError(400, 'invalid_glyph', 'Pick one of the available icons.');
  }
  if (tone < 0 || tone > 9) throw new ApiError(400, 'invalid_tone', 'Pick one of the available icon colours.');

  return { name, tagline, description, category, glyph, tone };
}

export async function createProduct(db: Database, profile: ProfileRow, input: ProductInput): Promise<ApiProduct> {
  if (!profile.username) {
    throw new ApiError(409, 'username_required', 'Choose a username before publishing your first product.');
  }

  const base = slugify(input.name) || 'product';
  const rows = await db.all<{ slug: string }>('SELECT slug FROM products');
  const taken = new Set<string>([...DEMO_SLUGS, ...rows.map((row) => row.slug)]);
  let slug = base;
  let suffix = 2;
  while (taken.has(slug)) {
    slug = `${base}-${suffix}`;
    suffix += 1;
  }

  const id = crypto.randomUUID();
  const createdAt = nowIso();
  await db.run(
    `INSERT INTO products (id, slug, name, tagline, description, category, founder_id, glyph, tone, votes, comments, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, ?)`,
    [
      id,
      slug,
      input.name,
      input.tagline,
      input.description,
      input.category,
      profile.id,
      input.glyph,
      input.tone,
      createdAt,
    ],
  );

  const row: ProductRow = {
    id,
    slug,
    name: input.name,
    tagline: input.tagline,
    description: input.description,
    category: input.category,
    founder_id: profile.id,
    glyph: input.glyph,
    tone: input.tone,
    votes: 0,
    comments: 0,
    created_at: createdAt,
  };
  return toApiProduct(row, profile);
}
