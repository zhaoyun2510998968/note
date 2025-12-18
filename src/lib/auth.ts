// Authentication utilities for multi-user system
import { NextRequest } from 'next/server';
import { getDbBinding, getUserByToken, getUserByTokenMemory, type User } from './db';
import type { D1Database } from '@cloudflare/workers-types';

export async function getUserFromRequest(request: NextRequest): Promise<User | null> {
  // Check for Bearer token
  const authHeader = request.headers.get('authorization');
  let token: string | null = null;

  if (authHeader) {
    token = authHeader.replace('Bearer ', '').replace('Token ', '');
  }

  // Check for token in query string
  if (!token) {
    const url = new URL(request.url);
    token = url.searchParams.get('token');
  }

  if (!token) {
    return null;
  }

  const db = getDbBinding();

  const user = db
    ? await getUserByToken(db, token)
    : await getUserByTokenMemory(token);

  return user;
}

export async function requireAuth(request: NextRequest): Promise<{ user: User } | Response> {
  const user = await getUserFromRequest(request);
  
  if (!user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  return { user };
}
