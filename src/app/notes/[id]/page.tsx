'use client';

import { useState, useEffect, useCallback } from 'react';
import type { ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Link from 'next/link';
import { use } from 'react';

interface Note {
  id: number;
  title: string;
  content: string;
  slug: string;
  is_public: number;
  created_at: string;
  updated_at: string;
}

export default function NoteDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [note, setNote] = useState<Note | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [token, setToken] = useState('');
  const [showTokenInput, setShowTokenInput] = useState(false);

  useEffect(() => {
    const storedToken = localStorage.getItem('auth_token') || '';
    if (storedToken) {
      setToken(storedToken);
    }
  }, []);

  const fetchNote = useCallback(async (authToken?: string) => {
    try {
      setLoading(true);
      const url = new URL(`/api/notes/${id}`, window.location.origin);
      if (authToken) {
        url.searchParams.append('token', authToken);
      }

      const response = await fetch(url.toString());
      if (response.status === 401) {
        setShowTokenInput(true);
        throw new Error('需要认证才能访问此笔记');
      }
      if (!response.ok) {
        throw new Error('Failed to fetch note');
      }
      const data = await response.json() as Note;
      setNote(data);
      setError('');
      setShowTokenInput(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load note');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchNote();
  }, [fetchNote]);

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchNote(token);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">加载中...</div>
      </div>
    );
  }

  if (error && !showTokenInput) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-3xl mx-auto px-4 py-8">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
          <Link href="/notes" className="text-blue-600 hover:underline mt-4 inline-block">
            ← 返回列表
          </Link>
        </div>
      </div>
    );
  }

  if (showTokenInput) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-md mx-auto px-4 py-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold mb-4">需要认证</h2>
            <p className="text-gray-600 mb-4">此笔记为私密笔记，需要提供认证 token</p>
            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 text-sm">
                {error}
              </div>
            )}
            <form onSubmit={handleAuthSubmit} className="space-y-4">
              <input
                type="text"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="输入认证 Token"
                className="w-full px-3 py-2 border rounded"
              />
              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 transition"
              >
                验证访问
              </button>
            </form>
            <Link href="/notes" className="text-blue-600 hover:underline mt-4 inline-block text-sm">
              ← 返回列表
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!note) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/notes" className="text-sm text-blue-600 hover:underline">
            ← 返回列表
          </Link>
        </div>

        <article className="bg-white rounded-lg shadow p-8">
          <header className="mb-6 pb-4 border-b">
            <div className="flex justify-between items-start mb-2">
              <h1 className="text-3xl font-bold text-gray-900">{note.title}</h1>
              {note.is_public === 1 && (
                <span className="bg-green-100 text-green-800 text-sm px-3 py-1 rounded">
                  公开
                </span>
              )}
            </div>
            <div className="text-sm text-gray-500 space-y-1">
              <p>创建时间: {new Date(note.created_at).toLocaleString('zh-CN')}</p>
              <p>ID: {note.id} | Slug: {note.slug}</p>
              {note.is_public === 1 && (
                <p>
                  分享链接:{' '}
                  <Link href={`/share/${note.slug}`} className="text-blue-600 hover:underline">
                    /share/{note.slug}
                  </Link>
                </p>
              )}
            </div>
          </header>

          <div className="prose max-w-none">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              className="prose max-w-none"
              components={{
                pre: ({ children }) => (
                  <pre className="whitespace-pre-wrap bg-gray-50 p-4 rounded text-sm overflow-x-auto">{children}</pre>
                ),
                code: ({ inline, className, children, ...props }: { inline?: boolean; className?: string; children?: ReactNode }) => (
                  inline ? (
                    <code className="px-1 py-0.5 rounded bg-gray-100" {...props}>{children}</code>
                  ) : (
                    <code className={className} {...props}>{children}</code>
                  )
                ),
              }}
            >
              {note.content}
            </ReactMarkdown>
          </div>
        </article>
      </div>
    </div>
  );
}
