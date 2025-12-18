# Edge Notes - 快速参考

## 🚀 快速启动

```bash
npm install
npx wrangler d1 execute DB --local --file=./schema.sql
npm run dev
```

访问: http://localhost:3000

## 🔑 默认认证

```
Token: edge-notes-secret-token
```

## 📡 API 端点

| 方法 | 路径 | 认证 | 说明 |
|------|------|------|------|
| POST | `/api/notes` | ✅ | 创建笔记 |
| GET | `/api/notes` | ✅ | 列出笔记 |
| GET | `/api/notes?keyword=x` | ✅ | 搜索笔记 |
| GET | `/api/notes/:id` | 🔒 | 获取详情 |
| GET | `/api/share/:slug` | ❌ | 公开分享 |

## 🌐 页面路由

| 路径 | 说明 |
|------|------|
| `/` | 首页 |
| `/notes` | 列表页 |
| `/notes/create` | 创建页 |
| `/notes/:id` | 详情页 |
| `/share/:slug` | 分享页 |

## 💻 使用示例

### 创建笔记
```bash
curl -X POST http://localhost:3000/api/notes \
  -H "Authorization: Bearer edge-notes-secret-token" \
  -H "Content-Type: application/json" \
  -d '{"title":"测试","content":"内容","is_public":true}'
```

### 列出笔记
```bash
curl "http://localhost:3000/api/notes?token=edge-notes-secret-token"
```

### 搜索笔记
```bash
curl "http://localhost:3000/api/notes?keyword=测试&token=edge-notes-secret-token"
```

## 🧪 测试

```powershell
.\test-api.ps1
```

## 📦 部署

```bash
npx wrangler d1 create edge-notes-db
# 更新 wrangler.jsonc 中的 database_id
npx wrangler d1 execute edge-notes-db --remote --file=./schema.sql
npx wrangler secret put AUTH_TOKEN
npm run deploy
```

## 📚 文档

- [README.md](README.md) - 完整文档
- [QUICKSTART.md](QUICKSTART.md) - 快速开始
- [DEPLOYMENT.md](DEPLOYMENT.md) - 部署指南
- [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) - 项目总结
- [CHECKLIST.md](CHECKLIST.md) - 检查清单
