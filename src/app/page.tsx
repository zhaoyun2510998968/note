'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function Home() {
	const [username, setUsername] = useState('');

	useEffect(() => {
		const storedUsername = localStorage.getItem('username') || '';
		setUsername(storedUsername);
	}, []);

	return (
		<div className="min-h-screen bg-gray-50">
			<div className="max-w-4xl mx-auto px-4 py-8">
				<header className="mb-8 flex items-start justify-between gap-4">
					<div>
						<h1 className="text-4xl font-bold text-gray-900">Edge Notes</h1>
					</div>
					<div className="text-sm text-gray-700 bg-white shadow px-3 py-2 rounded">
						{username ? `已登录：${username}` : '未登录'}
					</div>
				</header>

				<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
					<Link 
						href="/register" 
						className="bg-green-600 text-white p-6 rounded-lg hover:bg-green-700 transition"
					>
						<h3 className="text-xl font-semibold mb-2">✍️ 注册账号</h3>
						<p className="text-green-100">创建新账号开始记笔记</p>
					</Link>

					<Link 
						href="/login" 
						className="bg-blue-600 text-white p-6 rounded-lg hover:bg-blue-700 transition"
					>
						<h3 className="text-xl font-semibold mb-2">🔐 登录</h3>
						<p className="text-blue-100">已有账号？立即登录</p>
					</Link>

					<Link 
						href="/notes" 
						className="bg-purple-600 text-white p-6 rounded-lg hover:bg-purple-700 transition"
					>
						<h3 className="text-xl font-semibold mb-2">📝 笔记列表</h3>
						<p className="text-purple-100">查看所有公开笔记</p>
					</Link>
                    
					<Link 
						href="/notes/create" 
						className="bg-orange-600 text-white p-6 rounded-lg hover:bg-orange-700 transition"
					>
						<h3 className="text-xl font-semibold mb-2">➕ 创建笔记</h3>
						<p className="text-orange-100">记录新的想法</p>
					</Link>
				</div>
			</div>
		</div>
	);
}
