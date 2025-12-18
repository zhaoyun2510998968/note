// API route for public sharing by slug
import { NextRequest, NextResponse } from 'next/server';
import { getDbBinding, getNoteBySlug, getNoteBySlugMemory } from '@/lib/db';
import type { D1Database } from '@cloudflare/workers-types';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const db = getDbBinding();

    const note = db
      ? await getNoteBySlug(db, slug)
      : await getNoteBySlugMemory(slug);

    if (!note) {
      return NextResponse.json({ error: 'Note not found' }, { status: 404 });
    }

    // Only allow access to public notes
    if (note.is_public === 0) {
      return NextResponse.json(
        { error: 'This note is private' },
        { status: 403 }
      );
    }

    return NextResponse.json(note);
  } catch (error) {
    console.error('Error getting shared note:', error);
    return NextResponse.json(
      { error: 'Failed to get note' },
      { status: 500 }
    );
  }
}
