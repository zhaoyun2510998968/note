// API route for user login
import { NextRequest, NextResponse } from 'next/server';
import { getDbBinding, getUserByUsername, getUserByUsernameMemory } from '@/lib/db';
import type { D1Database } from '@cloudflare/workers-types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as { username: string; password: string };
    const { username, password } = body;

    // Validation
    if (!username || !password) {
      return NextResponse.json(
        { error: 'Username and password are required' },
        { status: 400 }
      );
    }

    const db = getDbBinding();

    const user = db
      ? await getUserByUsername(db, username)
      : await getUserByUsernameMemory(username);

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid username or password' },
        { status: 401 }
      );
    }

    // Verify password (simple base64 check, use bcrypt in production)
    const passwordHash = Buffer.from(password).toString('base64');
    if (user.password_hash !== passwordHash) {
      return NextResponse.json(
        { error: 'Invalid username or password' },
        { status: 401 }
      );
    }

    return NextResponse.json({
      id: user.id,
      username: user.username,
      token: user.token,
    });
  } catch (error) {
    console.error('Error logging in:', error);
    return NextResponse.json(
      { error: 'Failed to log in' },
      { status: 500 }
    );
  }
}
