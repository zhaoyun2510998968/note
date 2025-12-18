'use client';

import { useState, useEffect } from 'react';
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
}

export default function SharePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [note, setNote] = useState<Note | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchNote = async () => {
      try {
        const response = await fetch(`/api/share/${slug}`);
        if (!response.ok) {
          const errorData = await response.json() as { error?: string };
          throw new Error(errorData.error || 'Failed to fetch note');
        }
        const data = await response.json() as Note;
        setNote(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load note');
      } finally {
        setLoading(false);
      }
    };

    fetchNote();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">加载中...</div>
      </div>
    );
  }

  if (error || !note) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-3xl mx-auto px-4 py-8">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error || '笔记不存在'}
          </div>
          <Link href="/" className="text-blue-600 hover:underline">
            ← 返回首页
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="mb-6 text-center">
          <div className="inline-flex items-center space-x-2 bg-white px-4 py-2 rounded-full shadow-sm">
            <span className="text-sm text-gray-600">分享自</span>
            <Link href="/" className="text-sm font-semibold text-blue-600 hover:underline">
              Edge Notes
            </Link>
          </div>
        </div>

        <article className="bg-white rounded-xl shadow-lg p-8 md:p-12">
          <header className="mb-8 pb-6 border-b">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">{note.title}</h1>
            <div className="flex items-center text-sm text-gray-500 space-x-4">
              <span>📅 {new Date(note.created_at).toLocaleDateString('zh-CN')}</span>
              <span>🌐 公开分享</span>
            </div>
          </header>

          <div className="prose prose-lg max-w-none">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              className="prose prose-lg max-w-none"
              components={{
                pre: ({ children }) => (
                  <pre className="whitespace-pre-wrap bg-gray-50 p-6 rounded-lg text-sm leading-relaxed overflow-x-auto">{children}</pre>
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

        <div className="mt-8 text-center">
          <Link
            href="/"
            className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition shadow-sm"
          >
            创建你的笔记
          </Link>
        </div>
      </div>
    </div>
  );
}
