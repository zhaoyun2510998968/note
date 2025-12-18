// API route for getting a single note by ID
import { NextRequest, NextResponse } from 'next/server';
import { getDbBinding, getNoteById, getNoteByIdMemory } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';
import type { D1Database } from '@cloudflare/workers-types';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const noteId = parseInt(id, 10);

    if (isNaN(noteId)) {
      return NextResponse.json({ error: 'Invalid note ID' }, { status: 400 });
    }

    const db = getDbBinding();

    const note = db
      ? await getNoteById(db, noteId)
      : await getNoteByIdMemory(noteId);

    if (!note) {
      return NextResponse.json({ error: 'Note not found' }, { status: 404 });
    }

    // Check if note is private and require auth
    if (note.is_public === 0) {
      const user = await getUserFromRequest(request);
      if (!user || user.id !== note.user_id) {
        return NextResponse.json(
          { error: 'Unauthorized - This note is private' },
          { status: 401 }
        );
      }
    }

    return NextResponse.json(note);
  } catch (error) {
    console.error('Error getting note:', error);
    return NextResponse.json(
      { error: 'Failed to get note' },
      { status: 500 }
    );
  }
}
