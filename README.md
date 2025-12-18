# Edge Notes

基于 Next.js 15 + Cloudflare Workers + D1 的轻量笔记与分享应用，支持公开/私密笔记、分享链接、全文搜索、用户注册/登录（生成 token）。

## 功能

- 创建/编辑：标题、内容（Markdown 友好）、是否公开，自动生成分享 slug
- 列表与搜索：最近 20 条、关键词搜索（FTS5），登录用户可看自己的私密 + 全部公开
- 详情与分享：私密需登录，公开可匿名，通过 `/share/:slug` 分享
- 认证：注册后获取 token，支持 `Authorization: Bearer <token>` 或 `?token=<token>`

## 技术栈

- Next.js 15 (App Router) · TypeScript · Tailwind CSS 4
- Cloudflare Workers + D1 · OpenNext Cloudflare 适配

## 本地开发（Cloudflare 模式，使用 D1 持久化）

```bash
npm install
npx wrangler d1 execute edge-notes-db --local --persist-to=.wrangler/state/v3 --file=./schema.sql
npm run dev:cf   # 构建 worker 并以 wrangler dev 运行（端口 8787）
```

- UI 热更新但 API 需重启命中最新构建；如只想快看 UI 而不依赖 D1，可用 `npm run dev`（内存数据库）。
- 本地数据位于 `.wrangler/state/v3/d1`，如清空需重新执行 schema。

## 账户与认证

- 注册：`POST /api/auth/register`，返回用户 token。
- 登录：`POST /api/auth/login`，返回 token。
- 认证方式：`Authorization: Bearer <token>` 或查询参数 `?token=<token>`。

## API 速览

- `POST /api/notes` 创建（需 token）
- `GET /api/notes` 列表/搜索（登录用户看自己的私密+全部公开；未登录仅公共）
- `GET /api/notes/:id` 详情（私密需 token）
- `GET /api/share/:slug` 公开分享（无需 token）

## 部署到 Cloudflare

```bash
npx wrangler login
npx wrangler d1 create edge-notes-db            # 首次创建，记录 database_id
# 更新 wrangler.jsonc 中 d1_databases.database_id 为上一步返回值
npx wrangler d1 execute edge-notes-db --remote --file=./schema.sql
npx wrangler secret put AUTH_TOKEN  # 如需额外环境变量在此添加
npm run deploy
```

## 常用命令

- `npm run dev:cf` 本地 Cloudflare + D1（端口 8787）
- `npm run dev` 仅 Next.js（内存数据库，端口 3000）
- `npm run preview` 预览 Worker 包
- `npm run deploy` 部署到 Cloudflare

## 项目结构

```
edge-notes/
├── src/app/              # Next.js 页面与 API
├── src/lib/              # auth、db 工具
├── schema.sql            # D1 表结构与 FTS 触发器
├── wrangler.jsonc        # Worker/D1 绑定配置
├── open-next.config.ts   # OpenNext Cloudflare 构建配置
├── package.json          # 脚本与依赖
└── README.md
```

## 许可证

MIT
