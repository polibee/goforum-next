# GoForum

<p align="center">
  <strong>A Modern Single-Binary Modular Community Forum Engine</strong><br />
  Go + Gin + GORM · SSR Public Forum (Alpine.js CSP + Tailwind) · Modern Admin Panel (Inertia.js + React + TypeScript + shadcn/ui)
</p>

<p align="center">
  <a href="./README.md">简体中文</a> · <strong>English</strong>
</p>

---

## Overview

**GoForum** is a high-performance, self-hosted modular community forum built for speed, SEO, and effortless operations:

- **Best-of-Both-Worlds Dual Frontend**:
  - **Public Forum**: Server-rendered with Go `html/template`, Alpine.js 3 (strict CSP build), and Tailwind CSS for instant first paint, clean SEO, and top Core Web Vitals.
  - **Admin Panel**: Powered by **Inertia.js v3 + React 18 + TypeScript + shadcn/ui + Tailwind CSS + Vite**, modernizing all 28 admin screens with a `⌘K` command palette, slide-over drawers, rich dashboards, live previews, and zero native browser alerts.
- **Single-Binary Deployment & Multi-DB**: Embeds compiled assets and supports **SQLite, MySQL, and PostgreSQL** out of the box.
- **Discourse-Grade Governance + Community Engagement**: Categories, tags, nested replies, reactions, moderation queue, word filters, RBAC groups, trust levels, points, daily check-in, invites, raffles, bounties, ad slots, and pluggable billing.

## Screenshots

### Public Forum (Go SSR · User-Selectable Theme Colors)

<p align="center">
  <img src="./docs/product/images/en-US/home.png" alt="GoForum Public Forum Home & Accent Color Picker" width="840" />
</p>
<p align="center"><em>Public Forum Home: instant SSR rendering with an interactive 8-color accent palette picker, theme presets, and light/dark mode toggle.</em></p>

### Admin Panel (Inertia.js + React + TypeScript + shadcn/ui)

<p align="center">
  <img src="./docs/product/images/en-US/admin-dashboard.png" alt="GoForum Admin Dashboard" width="840" />
</p>
<p align="center"><em>Admin Dashboard: modern SaaS layout with live KPIs, activity charts, moderation queue, and global ⌘K command palette.</em></p>

<p align="center">
  <img src="./docs/product/images/en-US/admin-settings.png" alt="GoForum Admin Site Settings" width="840" />
</p>
<p align="center"><em>Site Settings: visual upload & preview for Favicon and Light/Dark Logos, plus server-enforced media upload toggles.</em></p>

<p align="center">
  <img src="./docs/product/images/en-US/admin-page-edit.png" alt="GoForum Static Page Publishing Studio" width="840" />
</p>
<p align="center"><em>Static Page Studio: clean semantic routes (<code>/admin/pages/:slug/edit</code>), two-column Markdown editor, per-page sidebar toggle, and live SEO preview.</em></p>

> For Chinese screenshots, see [简体中文 README](./README.md#界面预览).

## Key Features

### 1. Modern Admin Panel (Inertia.js + React + shadcn/ui)
- **Refined Design System**: Consistent light/dark surface tokens, global `⌘K` command palette, accessible shadcn `Dialog` & `Sheet` drawers, and zero `window.confirm()` popups.
- **Branding & User-Selectable Theme Colors**: Upload and preview custom **Favicon** and **Light/Dark Site Logos** directly from Admin Settings; public forum users can freely choose from **8 accent color palettes** and theme presets persisted locally without FOUC.
- **Clean Semantic Admin URLs**: Human-friendly routes (`/admin/pages`, `/admin/pages/:slug/edit`, `/admin/nav/header`, `/admin/nav/footer`, `/admin/sidebar`) without noisy prefixes or raw ULIDs.
- **Static Page Publishing Studio**: Two-column Markdown editor with formatting toolbar, live character counter, Google SERP SEO preview, and a per-page **Show Sidebar** toggle.
- **Database-Driven Navigation & Sidebar**: Header navigation, footer links, and sidebar widgets are pre-seeded into the database for immediate editing, reordering, toggling, and one-click restore to defaults.

### 2. Media Controls & External Image Host Support
- **Local Upload Toggle**: Admins can enable or disable user local image uploads in **Site Settings → Media** (enforced server-side with `403 upload.disabled`) to prevent disk abuse.
- **External Image Host Parsing**: Users can paste external image-host URLs anytime. GoForum automatically parses Markdown images, BBCode `[img]url[/img]`, and standalone image URLs (safely ignoring fenced code blocks), adding `referrerpolicy="no-referrer"` for hotlink-protected hosts.

### 3. Security, i18n & Production Operations
- **Security by Default**: RBAC groups + trust levels, mandatory/optional admin TOTP 2FA with 10 recovery codes, AES-256-GCM encrypted secret settings, strict CSP, CSRF protection, rate limiting, and audit logs.
- **Full Bilingual i18n**: Complete `zh-CN` and `en-US` support across both public forum and admin panel with `hreflang` SEO metadata.
- **Payments & Email**: Built-in adapters for NOWPayments, XCash, Deipay, Creem, and Lemon Squeezy, plus SMTP / Resend email delivery and configurable account verification switches.
- **Versioned Production Migrations**: Production never runs `AutoMigrate`; upgrades follow an explicit, idempotent `schema_migrations` ledger via `./goforum migrate`.

## Tech Stack

| Layer | Technologies |
|---|---|
| Backend | Go 1.27+ · Gin · GORM v2 |
| Public Forum | Go `html/template` · Alpine.js 3 (CSP) · Tailwind CSS · esbuild |
| Admin Panel | Inertia.js v3 · React 18 · TypeScript · shadcn/ui · Radix UI · Lucide · Vite 6 |
| Databases | SQLite / MySQL / PostgreSQL |
| Security | AES-256-GCM · TOTP 2FA · Strict CSP · CSRF · RBAC |

## Quick Start

### Local Development

```bash
# 1. Install frontend dependencies and build both public & admin assets
npm install
npm run build

# 2. Run GoForum (visit /install on first boot)
go run ./cmd/goforum
```

Open in your browser:
- Installer: `http://127.0.0.1:8080/install`
- Public Forum: `http://127.0.0.1:8080/`
- Admin Panel: `http://127.0.0.1:8080/admin`

SQLite (`data/goforum.db`) is used by default, and `/install` automatically locks once setup completes.

### Build & Test

```bash
# Frontend typecheck & production bundle
npm run typecheck
npm run build

# Backend vet, unit tests, and binary build
go vet ./...
go test ./...
go build -o bin/goforum ./cmd/goforum
```

### Production Deployment & Upgrades

```bash
# Bare-metal systemd one-click deploy
sudo ./scripts/deploy.sh --url https://forum.example.com

# Docker Compose one-click deploy
./scripts/docker-deploy.sh --url https://forum.example.com
```

Production upgrade sequence:

```bash
./bin/goforum backup
./bin/goforum migrate
./bin/goforum
```

## Documentation & AI Agent Guidelines

- **Agent Constraints & Rules**: [AGENTS.md](./AGENTS.md) · [CLAUDE.md](./CLAUDE.md)
- **AI Development Guides**: [English Guide](./docs/product/en-US/AI-DEVELOPMENT.md) · [中文开发指南](./docs/product/zh-CN/AI-DEVELOPMENT.md)
- **Product & Architecture Docs**: [English Product Docs](./docs/product/en-US/README.md) · [中文产品文档](./docs/product/zh-CN/README.md) · [Full Docs Index](./docs/README.md)

## License

See repository license details for terms.
