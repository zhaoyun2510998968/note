# Edge Notes 部署指南

## 本地开发

### 1. 安装依赖

确保已安装 Node.js (v18 或更高版本)，然后运行：

```bash
npm install
```

### 2. 初始化本地数据库

```bash
# 在本地创建并初始化数据库
npx wrangler d1 execute DB --local --file=./schema.sql
```

### 3. 配置环境变量

`.dev.vars` 文件已配置默认 token：

```env
AUTH_TOKEN=edge-notes-secret-token
```

你可以修改为自己的 token。

### 4. 启动开发服务器

**方式一：使用 npm**
```bash
npm run dev
```

**方式二：使用批处理文件（Windows）**
双击 `start-dev.bat`

访问 http://localhost:3000 查看应用。

### 5. 测试 API

**使用 PowerShell 脚本：**
```powershell
.\test-api.ps1
```

**使用 curl 手动测试：**

```bash
# 创建笔记
curl -X POST http://localhost:3000/api/notes \
  -H "Authorization: Bearer edge-notes-secret-token" \
  -H "Content-Type: application/json" \
  -d '{"title":"测试","content":"Hello World","is_public":true}'

# 列出笔记
curl "http://localhost:3000/api/notes?token=edge-notes-secret-token"
```

## 部署到 Cloudflare

### 前置要求

1. Cloudflare 账号
2. 已安装 Wrangler CLI
3. 已登录 Wrangler：`npx wrangler login`

### 步骤 1：创建生产数据库

```bash
# 创建 D1 数据库
npx wrangler d1 create edge-notes-db
```

命令会返回类似如下的信息：

```
✅ Successfully created DB 'edge-notes-db'!

[[d1_databases]]
binding = "DB"
database_name = "edge-notes-db"
database_id = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
```

**复制 `database_id` 的值！**

### 步骤 2：更新配置文件

编辑 `wrangler.jsonc`，将 `database_id` 替换为上一步获得的实际 ID：

```jsonc
"d1_databases": [
  {
    "binding": "DB",
    "database_name": "edge-notes-db",
    "database_id": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"  // 替换这里
  }
]
```

### 步骤 3：初始化生产数据库

```bash
# 在生产数据库中执行 schema
npx wrangler d1 execute edge-notes-db --remote --file=./schema.sql
```

### 步骤 4：配置环境变量

有两种方式配置生产环境的 `AUTH_TOKEN`：

**方式一：通过 Cloudflare Dashboard**

1. 访问 Cloudflare Dashboard
2. 进入 Workers & Pages
3. 选择你的项目
4. 进入 Settings > Environment Variables
5. 添加变量：
   - Name: `AUTH_TOKEN`
   - Value: 你的自定义 token

**方式二：通过命令行**

```bash
npx wrangler secret put AUTH_TOKEN
# 然后输入你的 token
```

### 步骤 5：部署应用

```bash
npm run deploy
```

部署完成后，Wrangler 会输出应用的 URL，例如：
```
https://edge-notes.your-subdomain.workers.dev
```

### 步骤 6：验证部署

访问你的应用 URL，测试以下功能：

1. 主页是否正常显示
2. 创建笔记功能
3. 列出笔记功能
4. 搜索功能
5. 公开分享功能

## 常见问题

### Q: 本地开发时数据库连接失败？

A: 确保已经初始化本地数据库：
```bash
npx wrangler d1 execute DB --local --file=./schema.sql
```

### Q: 部署后 401 错误？

A: 检查是否已正确配置 `AUTH_TOKEN` 环境变量。

### Q: 搜索功能不工作？

A: 确保数据库 schema 包含 FTS5 虚拟表，重新运行初始化脚本。

### Q: 如何查看生产数据库内容？

```bash
# 列出表
npx wrangler d1 execute edge-notes-db --remote --command "SELECT * FROM notes LIMIT 10"
```

### Q: 如何重置数据库？

**本地：**
```bash
# 删除本地数据库文件
rm -rf .wrangler/state/v3/d1
# 重新初始化
npx wrangler d1 execute DB --local --file=./schema.sql
```

**生产：**
```bash
# 删除所有数据
npx wrangler d1 execute edge-notes-db --remote --command "DELETE FROM notes"
```

## 自定义域名（可选）

1. 在 Cloudflare Dashboard 中进入你的 Worker
2. 进入 Settings > Triggers
3. 添加自定义域名
4. 按照提示配置 DNS

## 监控和日志

### 查看实时日志

```bash
npx wrangler tail
```

### 查看生产日志

在 Cloudflare Dashboard 中：
1. 进入 Workers & Pages
2. 选择你的项目
3. 查看 Logs 标签

## 性能优化建议

1. **启用缓存**: 为静态资源配置 CDN 缓存
2. **数据库索引**: schema.sql 已包含必要的索引
3. **全文搜索**: 使用 FTS5 提升搜索性能
4. **限流**: 考虑添加 rate limiting 中间件

## 安全建议

1. **修改默认 Token**: 务必在生产环境使用强密码
2. **HTTPS Only**: Cloudflare 自动提供 HTTPS
3. **定期备份**: 定期导出数据库数据

```bash
# 导出数据
npx wrangler d1 export edge-notes-db --output=backup.sql
```

## 下一步

- [ ] 添加用户注册和登录系统
- [ ] 实现 GitHub OAuth 认证
- [ ] 支持 Markdown 渲染
- [ ] 添加笔记编辑功能
- [ ] 实现笔记删除功能
- [ ] 添加标签和分类
- [ ] 实现批量操作
- [ ] 添加 API 文档（Swagger/OpenAPI）
