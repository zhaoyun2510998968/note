// API route for creating and listing notes
import { NextRequest, NextResponse } from 'next/server';
import { createNote, createNoteMemory, getDbBinding, listNotes, listNotesMemory, listPublicNotes, listPublicNotesMemory } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import type { D1Database } from '@cloudflare/workers-types';

export async function POST(request: NextRequest) {
  // Require authentication to create notes
  const authResult = await requireAuth(request);
  if (authResult instanceof Response) {
    return authResult;
  }
  const { user } = authResult;

  try {
    const body = await request.json() as { title: string; content: string; is_public?: boolean };
    const { title, content, is_public } = body;

    // Validation
    if (!title || !content) {
      return NextResponse.json(
        { error: 'Title and content are required' },
        { status: 400 }
      );
    }

    // Get D1 database binding; fallback to memory store in next dev
    const db = getDbBinding();
    console.log('[edge-notes] POST /api/notes db binding resolved', {
      hasDb: !!db,
      hasMemory: !db,
    });

    const note = db
      ? await createNote(db, user.id, {
        title,
        content,
        is_public: is_public === true,
      })
      : await createNoteMemory(user.id, {
      title,
      content,
      is_public: is_public === true,
      });

    return NextResponse.json(note, { status: 201 });
  } catch (error) {
    console.error('Error creating note:', error);
    return NextResponse.json(
      { error: 'Failed to create note' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const keyword = searchParams.get('keyword') || undefined;
    const publicOnly = searchParams.get('public') === '1';

    let userId: number | undefined;

    // Private listing still requires auth; public-only listing can be anonymous
    if (!publicOnly) {
      const authResult = await requireAuth(request);
      if (authResult instanceof Response) {
        return authResult;
      }
      userId = authResult.user.id;
    }

    const db = getDbBinding();
    console.log('[edge-notes] GET /api/notes db binding resolved', {
      hasDb: !!db,
      hasMemory: !db,
      publicOnly,
      userId,
    });

    const notes = publicOnly
      ? db
        ? await listPublicNotes(db, keyword)
        : await listPublicNotesMemory(keyword)
      : db
        ? await listNotes(db, keyword, userId)
        : await listNotesMemory(keyword, userId);

    return NextResponse.json(notes);
  } catch (error) {
    console.error('Error listing notes:', error);
    return NextResponse.json(
      { error: 'Failed to list notes' },
      { status: 500 }
    );
  }
}
