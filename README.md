# GoForum

<p align="center">
  <strong>现代化的单二进制模块化社区论坛引擎</strong><br />
  Go + Gin + GORM · 前台 Go SSR (Alpine.js CSP + Tailwind) · 后台 Inertia.js + React + TypeScript + shadcn/ui
</p>

<p align="center">
  <strong>简体中文</strong> · <a href="./README.en.md">English</a>
</p>

---

## 项目简介

**GoForum** 是一款面向自托管社区的高性能模块化论坛系统：

- **双前端最优架构**：
  - **前台社区**：采用 Go `html/template` + Alpine.js 3（严格 CSP 构建）+ Tailwind CSS，零 SPA 首屏开销，极致 SEO 与 Core Web Vitals。
  - **后台管理面板**：采用 **Inertia.js v3 + React 18 + TypeScript + shadcn/ui + Tailwind CSS + Vite**，28 个管理页面全部现代化重构，提供 ⌘K 命令面板、侧边抽屉表单、数据图表、实时预览与统一交互规范。
- **单二进制部署 & 多数据库**：内置静态资源打包，支持 **SQLite / MySQL / PostgreSQL** 三方言自由切换，开箱即用。
- **Discourse 治理 + NodeSeek 运营**：完整覆盖板块/标签、嵌套回复、多表态、举报与审核队列、敏感词、用户组 RBAC、信任等级、积分签到、邀请抽奖、悬赏托管、广告位与商业化支付。

## 界面预览

### 前台社区（Go SSR · 支持用户自选主题配色）

<p align="center">
  <img src="./docs/product/images/zh-CN/home.png" alt="GoForum 前台首页与主题配色切换" width="840" />
</p>
<p align="center"><em>前台首页：支持用户自选 8 套主题配色、风格预设与亮/暗黑模式切换，兼顾极致首屏速度与 SEO。</em></p>

### 管理后台（Inertia.js + React + TypeScript + shadcn/ui）

<p align="center">
  <img src="./docs/product/images/zh-CN/admin-dashboard.png" alt="GoForum 后台仪表盘" width="840" />
</p>
<p align="center"><em>后台仪表盘：现代 SaaS 风格数据概览、活动趋势、待处理队列与 ⌘K 全局命令面板。</em></p>

<p align="center">
  <img src="./docs/product/images/zh-CN/admin-settings.png" alt="GoForum 站点设置与品牌上传" width="840" />
</p>
<p align="center"><em>站点设置：支持浏览器 Favicon、亮/暗色站点 Logo 可视化上传预览，以及本地图片上传启停控制。</em></p>

<p align="center">
  <img src="./docs/product/images/zh-CN/admin-page-edit.png" alt="GoForum 静态页面发布台" width="840" />
</p>
<p align="center"><em>静态页面发布台：语义化路由（<code>/admin/pages/:slug/edit</code>）、双栏 Markdown 编辑器、独立侧边栏开关与 SEO 实时预览。</em></p>

> 英文界面预览请查看 [English README](./README.en.md#screenshots)。

## 核心特性

### 1. 现代化管理后台（Inertia.js + React + shadcn/ui）
- **设计系统升级**：统一 Canvas / Surface 表面层级、暗黑模式切换、⌘K 全局命令面板、全站 shadcn `Dialog` / `Sheet` 弹窗与抽屉（零原生 `window.confirm`）。
- **品牌与用户自选配色**：后台可视化上传与预览 **浏览器图标（Favicon）**、**亮色/暗色站点 Logo**；前台顶部提供 **8 套用户自选主题配色** 与多种风格预设，本地持久化且无闪烁生效。
- **语义化扁平路由**：静态页与导航全面采用现代路径（`/admin/pages`、`/admin/pages/:slug/edit`、`/admin/nav/header`、`/admin/nav/footer`、`/admin/sidebar`），告别冗长前缀与无意义 ULID。
- **静态页面发布台**：双栏 Markdown 编辑体验（快捷格式化工具栏、字数统计、SEO 实时搜索预览），支持按页面独立控制 **是否显示前台侧边栏**。
- **全量导航与侧边栏管理**：页眉导航、页脚导航与侧边栏卡片全部数据库驱动，开箱预置默认导航并支持一键恢复默认。

### 2. 媒体存储与外部图床兼容
- **本地上传后台启停**：管理员可在「站点设置 → 媒体」中一键开启或关闭用户本地图片上传（服务端同步拦截 `403`），避免恶意上传占满磁盘。
- **第三方图床自动解析**：关闭本地上传后用户仍可自由粘贴主流图床链接，自动识别并渲染 Markdown 图片、BBCode `[img]url[/img]` 以及独立图片直链（代码块内自动跳过），并附带 `referrerpolicy="no-referrer"` 兼容常见防盗链图床。

### 3. 安全、国际化与生产运维
- **安全与权限**：RBAC 权限组 + 信任等级、管理员 TOTP 两步验证（含 10 组一次性恢复码）、敏感配置 AES-256-GCM 加密落库、严格 CSP / CSRF / 限流 / 审计日志。
- **双语国际化（i18n）**：前后台完整支持 `zh-CN` / `en-US` 一键切换，带 `hreflang` SEO 标记。
- **支付与邮件**：内置 NOWPayments、XCash、Deipay、Creem、Lemon Squeezy 支付渠道，支持 SMTP 与 Resend 邮件服务及账号验证开关。
- **可追溯数据库迁移**：生产环境严格禁止自动 `AutoMigrate`，通过 `schema_migrations` 版本台账与 `./goforum migrate` 实现安全幂等升级。

## 技术栈

| 层级 | 技术选型 |
|---|---|
| 后端核心 | Go 1.27+ · Gin · GORM v2 |
| 前台社区 | Go `html/template` · Alpine.js 3 (CSP) · Tailwind CSS · esbuild |
| 管理后台 | Inertia.js v3 · React 18 · TypeScript · shadcn/ui · Radix UI · Lucide · Vite 6 |
| 数据库 | SQLite / MySQL / PostgreSQL |
| 安全与加密 | AES-256-GCM · TOTP 2FA · Argon2/Bcrypt · Strict CSP · CSRF |

## 快速开始

### 本地开发

```bash
# 1. 安装前端依赖并构建前台 + 后台资源
npm install
npm run build

# 2. 启动 GoForum（首次访问 /install 完成初始化安装）
go run ./cmd/goforum
```

启动后在浏览器访问：
- 安装向导：`http://127.0.0.1:8080/install`
- 前台首页：`http://127.0.0.1:8080/`
- 管理后台：`http://127.0.0.1:8080/admin`

默认使用 SQLite（`data/goforum.db`），安装完成后 `/install` 将自动锁定。

### 构建与测试

```bash
# 前端类型检查与构建
npm run typecheck
npm run build

# 后端静态检查、单元测试与二进制编译
go vet ./...
go test ./...
go build -o bin/goforum ./cmd/goforum
```

### 生产部署与升级

```bash
# 裸机 systemd 一键部署
sudo ./scripts/deploy.sh --url https://forum.example.com

# Docker Compose 一键部署
./scripts/docker-deploy.sh --url https://forum.example.com
```

生产版本升级流程：

```bash
./bin/goforum backup
./bin/goforum migrate
./bin/goforum
```

## 文档与 AI 协作规范

- **AI 编码代理约束**：[AGENTS.md](./AGENTS.md) · [CLAUDE.md](./CLAUDE.md)
- **AI 快速开发指南**：[中文开发指南](./docs/product/zh-CN/AI-DEVELOPMENT.md) · [English Development Guide](./docs/product/en-US/AI-DEVELOPMENT.md)
- **产品与架构文档**：[中文产品文档](./docs/product/zh-CN/README.md) · [English Product Docs](./docs/product/en-US/README.md) · [完整设计文档索引](./docs/README.md)

## 开源许可

本项目的开源许可证请参见仓库配置或后续发布说明。
