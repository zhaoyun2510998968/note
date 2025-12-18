'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface Note {
  id: number;
  title: string;
  content: string;
  slug: string;
  is_public: number;
  created_at: string;
}

export default function NotesPage() {
  const router = useRouter();
  const [notes, setNotes] = useState<Note[]>([]);
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [token, setToken] = useState('');
  const [username, setUsername] = useState('');
  const [showPublicOnly, setShowPublicOnly] = useState(true);

  useEffect(() => {
    // Load token and username from localStorage
    const storedToken = localStorage.getItem('auth_token') || '';
    const storedUsername = localStorage.getItem('username') || '';
    setToken(storedToken);
    setUsername(storedUsername);
  }, []);

  const fetchNotes = useCallback(async (search?: string) => {
    try {
      setLoading(true);
      if (!showPublicOnly && !token) {
        setError('登录后才能查看私密笔记');
        setShowPublicOnly(true);
        setLoading(false);
        return;
      }
      const url = new URL('/api/notes', window.location.origin);
      if (token) {
        url.searchParams.append('token', token);
      }
      if (showPublicOnly) {
        url.searchParams.append('public', '1');
      }
      if (search) {
        url.searchParams.append('keyword', search);
      }

      const response = await fetch(url.toString());
      if (response.status === 401) {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('username');
        setNotes([]);
        setError('登录失效，请重新登录');
        setShowPublicOnly(true);
        router.push('/login');
        return;
      }
      if (!response.ok) {
        throw new Error('Failed to fetch notes');
      }
      const data = await response.json() as Note[];
      setNotes(data);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load notes');
    } finally {
      setLoading(false);
    }
  }, [token, showPublicOnly, router]);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchNotes(keyword);
  };

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('username');
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">笔记列表</h1>
            <Link href="/" className="text-sm text-blue-600 hover:underline">
              ← 返回首页
            </Link>
          </div>
          <div className="flex gap-3 items-center">
            {username && (
              <span className="text-sm text-gray-600">欢迎, {username}</span>
            )}
            {token ? (
              <>
                <Link
                  href="/notes/create"
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
                >
                  + 创建笔记
                </Link>
                <button
                  onClick={handleLogout}
                  className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 transition"
                >
                  退出登录
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
              >
                登录
              </Link>
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <form onSubmit={handleSearch} className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="flex-1 flex gap-2">
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="搜索笔记..."
                className="flex-1 px-3 py-2 border rounded"
              />
            </div>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={showPublicOnly}
                  onChange={(e) => {
                    if (!token && !e.target.checked) {
                      setError('登录后才能查看私密笔记');
                      return;
                    }
                    setShowPublicOnly(e.target.checked);
                  }}
                  className="w-4 h-4"
                />
                仅显示公开笔记{!token ? '（未登录，仅可查看公开）' : ''}
              </label>
              <button
                type="submit"
                className="bg-gray-800 text-white px-6 py-2 rounded hover:bg-gray-900 transition"
              >
                搜索
              </button>
            </div>
          </form>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-12 text-gray-500">加载中...</div>
        ) : notes.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            暂无笔记，<Link href="/notes/create" className="text-blue-600 hover:underline">创建第一条笔记</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {notes.map((note) => (
              <div key={note.id} className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition">
                <div className="flex justify-between items-start mb-2">
                  <h2 className="text-xl font-semibold text-gray-900">{note.title}</h2>
                  {note.is_public === 1 ? (
                    <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                      公开
                    </span>
                  ) : (
                    <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded">
                      私密
                    </span>
                  )}
                </div>
                {note.is_public === 1 ? (
                  <p className="text-gray-600 mb-4 line-clamp-3">{note.content}</p>
                ) : (
                  <p className="text-gray-500 mb-4 italic">🔒 私密内容，需要认证查看</p>
                )}
                <div className="flex justify-between items-center text-sm text-gray-500">
                  <span>{new Date(note.created_at).toLocaleString('zh-CN')}</span>
                  <div className="space-x-2">
                    <Link
                      href={`/notes/${note.id}`}
                      className="text-blue-600 hover:underline"
                    >
                      查看详情
                    </Link>
                    {note.is_public === 1 && (
                      <Link
                        href={`/share/${note.slug}`}
                        className="text-green-600 hover:underline"
                      >
                        分享链接
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
