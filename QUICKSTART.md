# 🚀 快速启动指南

## 立即开始使用 Edge Notes

### ⚡ 第一次运行

1. **安装依赖**
   ```bash
   npm install
   ```

2. **初始化数据库**
   ```bash
   npx wrangler d1 execute DB --local --file=./schema.sql
   ```

3. **启动开发服务器**
   ```bash
   npm run dev
   ```
   
   或者双击 `start-dev.bat`（Windows）

4. **打开浏览器**
   
   访问 http://localhost:3000

---

## 📝 使用说明

### 创建笔记

1. 访问 http://localhost:3000/notes/create
2. 输入认证 Token: `edge-notes-secret-token`
3. 填写标题和内容
4. 选择是否公开
5. 点击创建

### 查看笔记列表

访问 http://localhost:3000/notes

### 搜索笔记

在列表页输入关键词搜索

### 分享公开笔记

公开笔记会显示分享链接，格式为：
```
http://localhost:3000/share/abc12345
```

---

## 🔑 认证方式

**默认 Token**: `edge-notes-secret-token`

支持三种认证方式：

1. **Bearer Token**
   ```bash
   Authorization: Bearer edge-notes-secret-token
   ```

2. **HTTP Basic Auth**
   - Username: `admin`
   - Password: `edge-notes-secret-token`

3. **Query String**
   ```
   ?token=edge-notes-secret-token
   ```

---

## 🧪 测试 API

运行测试脚本：

```powershell
.\test-api.ps1
```

或手动测试：

```bash
# 创建笔记
curl -X POST http://localhost:3000/api/notes \
  -H "Authorization: Bearer edge-notes-secret-token" \
  -H "Content-Type: application/json" \
  -d '{"title":"我的笔记","content":"笔记内容","is_public":true}'

# 列出笔记
curl "http://localhost:3000/api/notes?token=edge-notes-secret-token"

# 搜索笔记
curl "http://localhost:3000/api/notes?keyword=我的&token=edge-notes-secret-token"

# 获取笔记详情
curl "http://localhost:3000/api/notes/1?token=edge-notes-secret-token"

# 访问公开分享（无需认证）
curl http://localhost:3000/api/share/abc12345
```

---

## 📚 API 端点

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| POST | `/api/notes` | 创建笔记 | ✅ 需要 |
| GET | `/api/notes` | 列出笔记 | ✅ 需要 |
| GET | `/api/notes?keyword=xxx` | 搜索笔记 | ✅ 需要 |
| GET | `/api/notes/:id` | 获取笔记详情 | 🔒 私密笔记需要 |
| GET | `/api/share/:slug` | 获取公开笔记 | ❌ 不需要 |

---

## 🌐 页面路由

| 路径 | 说明 |
|------|------|
| `/` | 首页（文档） |
| `/notes` | 笔记列表 |
| `/notes/create` | 创建笔记 |
| `/notes/:id` | 笔记详情 |
| `/share/:slug` | 公开分享页 |

---

## 🔧 配置文件

### `.dev.vars`
本地开发环境变量
```env
AUTH_TOKEN=edge-notes-secret-token
```

### `wrangler.jsonc`
Cloudflare 配置
- Worker 名称
- D1 数据库绑定
- 资源配置

### `schema.sql`
数据库结构定义
- notes 表
- 全文搜索索引
- 触发器

---

## 📦 项目结构

```
edge-notes/
├── src/
│   ├── app/              # Next.js 页面和 API
│   └── lib/              # 工具函数（db, auth）
├── schema.sql            # 数据库 schema
├── wrangler.jsonc        # Cloudflare 配置
├── .dev.vars             # 本地环境变量
├── start-dev.bat         # Windows 启动脚本
├── test-api.ps1          # API 测试脚本
├── README.md             # 完整文档
└── DEPLOYMENT.md         # 部署指南
```

---

## 🚀 部署到 Cloudflare

详细步骤请参考 [DEPLOYMENT.md](./DEPLOYMENT.md)

简要步骤：
1. 创建生产数据库
2. 更新 `wrangler.jsonc` 中的 `database_id`
3. 初始化生产数据库
4. 配置 `AUTH_TOKEN` 环境变量
5. 运行 `npm run deploy`

---

## 🐛 常见问题

**Q: 无法启动开发服务器？**

A: 确保已安装 Node.js 并运行 `npm install`

**Q: 数据库连接失败？**

A: 运行初始化命令：
```bash
npx wrangler d1 execute DB --local --file=./schema.sql
```

**Q: 认证失败？**

A: 检查 token 是否正确，默认为 `edge-notes-secret-token`

**Q: 搜索功能不工作？**

A: 确保数据库已正确初始化，包含 FTS5 表

---

## 📖 更多文档

- [README.md](./README.md) - 完整项目文档
- [DEPLOYMENT.md](./DEPLOYMENT.md) - 详细部署指南
- [Next.js 文档](https://nextjs.org/docs)
- [Cloudflare D1 文档](https://developers.cloudflare.com/d1/)
- [OpenNext 文档](https://opennext.js.org/cloudflare)

---

## 💡 提示

- 修改代码后会自动热重载
- 本地数据存储在 `.wrangler/state/v3/d1` 目录
- 使用 `Ctrl+C` 停止开发服务器
- 查看终端输出了解请求日志

---

**享受你的笔记应用吧！** ✨
