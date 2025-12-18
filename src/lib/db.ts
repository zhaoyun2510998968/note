// Database utilities for Edge Notes
import type { D1Database } from '@cloudflare/workers-types';
import { getCloudflareContext } from '@opennextjs/cloudflare';
// Resolve Cloudflare D1 binding in dev/prod (handles OpenNext + wrangler dev)
export function getDbBinding(): D1Database | undefined {
  const ctx = getCloudflareContext?.();
  const ctxDb = ctx?.env ? (ctx.env as unknown as { DB?: D1Database }).DB : undefined;
  const procDb = (process.env as unknown as { DB?: D1Database })?.DB;
  const globalAny = globalThis as unknown as { DB?: D1Database; env?: { DB?: D1Database }; __ENV?: { DB?: D1Database }; __env__?: { DB?: D1Database } };
  const gDb = globalAny.DB;
  const gEnvDb = globalAny.env?.DB;
  const gLowerDb = globalAny.__env__?.DB;
  const gUpperDb = globalAny.__ENV?.DB;

  return ctxDb ?? procDb ?? gDb ?? gEnvDb ?? gLowerDb ?? gUpperDb;
}

export interface Note {
  id: number;
  user_id: number;
  title: string;
  content: string;
  slug: string;
  is_public: number;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: number;
  username: string;
  password_hash: string;
  token: string;
  created_at: string;
}

export interface CreateNoteInput {
  title: string;
  content: string;
  is_public?: boolean;
}

// Simple in-memory store used when D1 binding is unavailable (e.g. next dev)
const memoryStore: { notes: Note[]; users: User[]; nextNoteId: number; nextUserId: number } = {
  notes: [],
  users: [],
  nextNoteId: 1,
  nextUserId: 1,
};

// Generate a random slug
export function generateSlug(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let slug = '';
  for (let i = 0; i < 8; i++) {
    slug += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return slug;
}

export async function createNote(
  db: D1Database,
  userId: number,
  input: CreateNoteInput
): Promise<Note> {
  const is_public = input.is_public ? 1 : 0;
  // Retry on rare slug collision with UNIQUE constraint
  for (let attempt = 0; attempt < 5; attempt++) {
    const slug = generateSlug();
    try {
      const result = await db
        .prepare(
          'INSERT INTO notes (user_id, title, content, slug, is_public) VALUES (?, ?, ?, ?, ?) RETURNING *'
        )
        .bind(userId, input.title, input.content, slug, is_public)
        .first<Note>();

      if (!result) {
        throw new Error('Failed to create note');
      }

      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : '';
      if (message.includes('UNIQUE') || message.includes('constraint failed')) {
        continue;
      }
      throw err;
    }
  }

  throw new Error('Failed to generate unique slug');
}

export async function createNoteMemory(userId: number, input: CreateNoteInput): Promise<Note> {
  const is_public = input.is_public ? 1 : 0;
  let slug = generateSlug();
  for (let attempt = 0; attempt < 5; attempt++) {
    if (!memoryStore.notes.some((n) => n.slug === slug)) {
      break;
    }
    slug = generateSlug();
  }

  if (memoryStore.notes.some((n) => n.slug === slug)) {
    throw new Error('Failed to generate unique slug');
  }

  const note: Note = {
    id: memoryStore.nextNoteId++,
    user_id: userId,
    title: input.title,
    content: input.content,
    slug,
    is_public,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  memoryStore.notes.unshift(note);
  return note;
}

export async function getNoteById(
  db: D1Database,
  id: number
): Promise<Note | null> {
  return await db
    .prepare('SELECT * FROM notes WHERE id = ?')
    .bind(id)
    .first<Note>();
}

export async function getNoteByIdMemory(id: number): Promise<Note | null> {
  return memoryStore.notes.find((n) => n.id === id) ?? null;
}

export async function getNoteBySlug(
  db: D1Database,
  slug: string
): Promise<Note | null> {
  return await db
    .prepare('SELECT * FROM notes WHERE slug = ?')
    .bind(slug)
    .first<Note>();
}

export async function getNoteBySlugMemory(slug: string): Promise<Note | null> {
  return memoryStore.notes.find((n) => n.slug === slug) ?? null;
}

export async function listNotes(
  db: D1Database,
  keyword?: string,
  userId?: number
): Promise<Note[]> {
  const normalizedKeyword = keyword?.trim();
  if (normalizedKeyword) {
    try {
      const query = userId
        ? `SELECT notes.* FROM notes
           JOIN notes_fts ON notes.id = notes_fts.rowid
           WHERE (notes.user_id = ? OR notes.is_public = 1) AND notes_fts MATCH ?
           ORDER BY notes.created_at DESC
           LIMIT 20`
        : `SELECT notes.* FROM notes
           JOIN notes_fts ON notes.id = notes_fts.rowid
           WHERE notes_fts MATCH ?
           ORDER BY notes.created_at DESC
           LIMIT 20`;

      const results = await db
        .prepare(query)
        .bind(...(userId ? [userId, normalizedKeyword] : [normalizedKeyword]))
        .all<Note>();
      return results.results || [];
    } catch {
      // Fallback to LIKE when FTS syntax is invalid
      const likeTerm = `%${normalizedKeyword.replace(/[%_]/g, '\\$&')}%`;
      const query = userId
        ? `SELECT * FROM notes
           WHERE (is_public = 1 OR user_id = ?) AND (lower(title) LIKE lower(?) ESCAPE '\\' OR lower(content) LIKE lower(?) ESCAPE '\\')
           ORDER BY created_at DESC
           LIMIT 20`
        : `SELECT * FROM notes
           WHERE lower(title) LIKE lower(?) ESCAPE '\\' OR lower(content) LIKE lower(?) ESCAPE '\\'
           ORDER BY created_at DESC
           LIMIT 20`;

      const results = await db
        .prepare(query)
        .bind(...(userId ? [userId, likeTerm, likeTerm] : [likeTerm, likeTerm]))
        .all<Note>();
      return results.results || [];
    }
  }


  // List recent notes
  const query = userId
    ? 'SELECT * FROM notes WHERE (is_public = 1 OR user_id = ?) ORDER BY created_at DESC LIMIT 20'
    : 'SELECT * FROM notes ORDER BY created_at DESC LIMIT 20';

  const results = await db
    .prepare(query)
    .bind(...(userId ? [userId] : []))
    .all<Note>();

  return results.results || [];
}

export async function listPublicNotes(
  db: D1Database,
  keyword?: string
): Promise<Note[]> {
  const normalizedKeyword = keyword?.trim();
  if (normalizedKeyword) {
    try {
      const results = await db
        .prepare(
          `SELECT notes.* FROM notes
           JOIN notes_fts ON notes.id = notes_fts.rowid
           WHERE notes.is_public = 1 AND notes_fts MATCH ?
           ORDER BY notes.created_at DESC
           LIMIT 20`
        )
        .bind(normalizedKeyword)
        .all<Note>();
      return results.results || [];
    } catch {
      const likeTerm = `%${normalizedKeyword.replace(/[%_]/g, '\\$&')}%`;
      const results = await db
        .prepare(
          `SELECT * FROM notes
           WHERE is_public = 1 AND (
             lower(title) LIKE lower(?) ESCAPE '\\' OR
             lower(content) LIKE lower(?) ESCAPE '\\'
           )
           ORDER BY created_at DESC
           LIMIT 20`
        )
        .bind(likeTerm, likeTerm)
        .all<Note>();
      return results.results || [];
    }
  }


  const results = await db
    .prepare(
      'SELECT * FROM notes WHERE is_public = 1 ORDER BY created_at DESC LIMIT 20'
    )
    .all<Note>();

  return results.results || [];
}

export async function listNotesMemory(keyword?: string, userId?: number): Promise<Note[]> {
  const source = userId
    ? memoryStore.notes.filter((n) => n.is_public === 1 || n.user_id === userId)
    : memoryStore.notes;

  if (!keyword) {
    return [...source].slice(0, 20);
  }

  const lower = keyword.toLowerCase();
  return source
    .filter((n) =>
      n.title.toLowerCase().includes(lower) ||
      n.content.toLowerCase().includes(lower)
    )
    .slice(0, 20);
}

export async function listPublicNotesMemory(keyword?: string): Promise<Note[]> {
  const source = memoryStore.notes.filter((n) => n.is_public === 1);

  if (!keyword) {
    return [...source].slice(0, 20);
  }

  const lower = keyword.toLowerCase();
  return source
    .filter((n) =>
      n.title.toLowerCase().includes(lower) ||
      n.content.toLowerCase().includes(lower)
    )
    .slice(0, 20);
}

// ========== User Management Functions ==========

export function generateToken(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let token = '';
  for (let i = 0; i < 32; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
}

export async function createUser(
  db: D1Database,
  username: string,
  passwordHash: string
): Promise<User> {
  const token = generateToken();
  
  const result = await db
    .prepare(
      'INSERT INTO users (username, password_hash, token) VALUES (?, ?, ?) RETURNING *'
    )
    .bind(username, passwordHash, token)
    .first<User>();

  if (!result) {
    throw new Error('Failed to create user');
  }

  return result;
}

export async function createUserMemory(
  username: string,
  passwordHash: string
): Promise<User> {
  if (memoryStore.users.some((u) => u.username === username)) {
    throw new Error('Username already exists');
  }

  const token = generateToken();
  const user: User = {
    id: memoryStore.nextUserId++,
    username,
    password_hash: passwordHash,
    token,
    created_at: new Date().toISOString(),
  };

  memoryStore.users.push(user);
  return user;
}

export async function getUserByToken(
  db: D1Database,
  token: string
): Promise<User | null> {
  return await db
    .prepare('SELECT * FROM users WHERE token = ?')
    .bind(token)
    .first<User>();
}

export async function getUserByTokenMemory(token: string): Promise<User | null> {
  return memoryStore.users.find((u) => u.token === token) ?? null;
}

export async function getUserByUsername(
  db: D1Database,
  username: string
): Promise<User | null> {
  return await db
    .prepare('SELECT * FROM users WHERE username = ?')
    .bind(username)
    .first<User>();
}

export async function getUserByUsernameMemory(username: string): Promise<User | null> {
  return memoryStore.users.find((u) => u.username === username) ?? null;
}

