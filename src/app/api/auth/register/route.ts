// API route for user registration
import { NextRequest, NextResponse } from 'next/server';
import { createUser, createUserMemory, getDbBinding, getUserByUsername, getUserByUsernameMemory } from '@/lib/db';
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

    if (username.length < 3 || username.length > 20) {
      return NextResponse.json(
        { error: 'Username must be between 3 and 20 characters' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters' },
        { status: 400 }
      );
    }

    const db = getDbBinding();

    // Check if username already exists
    const existingUser = db
      ? await getUserByUsername(db, username)
      : await getUserByUsernameMemory(username);

    if (existingUser) {
      return NextResponse.json(
        { error: 'Username already exists' },
        { status: 409 }
      );
    }

    // Simple password hashing (in production, use bcrypt or similar)
    const passwordHash = Buffer.from(password).toString('base64');

    const user = db
      ? await createUser(db, username, passwordHash)
      : await createUserMemory(username, passwordHash);

    return NextResponse.json({
      id: user.id,
      username: user.username,
      token: user.token,
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating user:', error);
    return NextResponse.json(
      { error: 'Failed to create user' },
      { status: 500 }
    );
  }
}
