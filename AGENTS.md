# AGENTS.md — GoForum Agent Constraints & Development Rules

GoForum is a self-hosted modular community forum with a dual-frontend architecture:
- **Public Forum**: Go + Gin + GORM + Go `html/template` + Alpine.js 3 (CSP build) + Tailwind CSS (SEO-first SSR).
- **Admin Panel**: **Inertia.js v3 + React 18 + TypeScript + shadcn/ui + Tailwind CSS + Vite** (SPA experience backed by Go controllers via `internal/platform/view/inertia.go`).

Before making non-trivial changes, read:
- Chinese guide: `docs/product/zh-CN/AI-DEVELOPMENT.md`
- English guide: `docs/product/en-US/AI-DEVELOPMENT.md`
- Product overview: `docs/product/zh-CN/README.md` / `docs/product/en-US/README.md`

---

## 1. Non-Negotiable Constraints

### Backend, Data & Security
1. **No `AutoMigrate` in production**: Production startup must never run `AutoMigrate`; schema changes are applied via `./goforum migrate`.
2. **Append-only, idempotent migrations**: Add new migrations strictly at the end of `schemaMigrations` in `internal/app/schema.go` (current latest: `Version: 4` `page_show_sidebar`). Never edit an already-applied migration. Always guard with `HasTable` / `HasColumn`. Update `internal/app/schema_test.go` accordingly.
3. **Encrypted secrets**: Secret settings (`Secret: true`) are AES-256-GCM encrypted via `APP_KEY`. Never store credentials, API keys, or tokens in plaintext or commit `.env` / `data/` / `configs/*.yaml`.
4. **Server-side authorization & policy**: Every write/admin endpoint must enforce server-side RBAC, CSRF, rate limits, and feature toggles (e.g., `media.upload.enabled` returns `403 upload.disabled` when off). Hiding UI controls is never authorization.
5. **XSS & CSP discipline**: Never render unsanitized user HTML. Keep strict CSP compatibility (`script-src 'self' 'nonce-...'`, `style-src 'self' 'nonce-...'`): do not inject inline `<style>` or `onclick` handlers; Inertia progress bar must keep `progress: { includeCSS: false }` with styles in `web/admin/styles/admin.css`.
6. **Preserve audit & safety nets**: Preserve audit logging, rate limits, email quotas, and security headers on all admin mutations.

### Admin Panel (Inertia.js + React + shadcn/ui)
7. **Zero native browser dialogs**: Never use `window.confirm()`, `window.alert()`, or `window.prompt()` in `web/admin/`. Always use `useConfirm()` from `@/components/shared/ConfirmProvider` (shadcn `Dialog`).
8. **Sheet / Drawer form layout rule**: Inside `<SheetContent>` (`web/admin/components/ui/sheet.tsx`), always wrap scrollable forms with `-mx-6 px-6 py-1 min-h-0 flex-1 overflow-y-auto admin-scroll` and keep `SheetHeader` / `SheetFooter` as `shrink-0`. Never clip input focus rings or let scrollbars overlap form controls.
9. **Inertia v3 & JSON casing**:
   - `web/admin/main.tsx` must pass `page: initialPage` parsed from `#app`'s `data-page` attribute.
   - Respect Go struct JSON serialization: `contracts.UserView` and `contracts.GroupView` use `snake_case` JSON keys; most other Go structs use `PascalCase`. Always verify the Go struct tags before writing TypeScript interfaces.
10. **Modern semantic URLs**: Keep admin routes clean and human-readable (e.g., `/admin/pages`, `/admin/pages/:slug/edit`, `/admin/nav/header`, `/admin/nav/footer`, `/admin/sidebar`). Avoid exposing raw ULIDs in URLs when a semantic `slug` exists, while keeping legacy routes/IDs backward-compatible.
11. **Media & external image hosts**: Respect `media.upload.enabled` in both UI and backend. External image URLs (`[img]...[/img]` and standalone image URL lines outside code fences) are normalized in `internal/platform/markdown/markdown.go` with `referrerpolicy="no-referrer"`.

### Internationalization (i18n)
12. **Strict `zh-CN` / `en-US` parity**: Chinese (`zh-CN`) is the source language in Go templates and React `t('...')` calls. Every user-facing string added or changed MUST have a matching entry in `web/locales/en-US/*.json` (`admin.json`, `common.json`, etc.). Zero untranslated Chinese text may leak in English mode.

---

## 2. Build, Test & Verification Commands

```bash
# Frontend (Public Tailwind/esbuild + Admin React/Vite)
npm install
npm run typecheck
npm run build

# Backend (Go format, vet, full test suite, binary)
gofmt -w <changed .go files>
go vet ./...
go test ./...
go build -o bin/goforum ./cmd/goforum

# Database migration & local run
./bin/goforum migrate
./bin/goforum
```

> **Windows note**: Build binary as `bin/goforum.exe`. In restricted sandboxes where default `GOCACHE` is outside the workspace, set `$env:GOCACHE = "$env:TEMP\gocache"`.

---

## 3. Repository Map (Where to Change)

| Goal | File / Directory |
|---|---|
| Boot & module wiring | `internal/app/app.go` |
| Routes & middleware | `internal/app/router.go`, `internal/platform/middleware/` |
| Module contract | `internal/app/registry.go` |
| Schema & migrations | `internal/app/schema.go`, `internal/platform/db/migrate.go` |
| Inertia adapter | `internal/platform/view/inertia.go`, `web/templates/layouts/admin_inertia.html` |
| Admin React app | `web/admin/pages/`, `web/admin/components/ui/`, `web/admin/components/layout/` |
| Admin asset upload | `internal/modules/admin/upload.go` |
| Site pages / nav / sidebar | `internal/modules/site/` |
| Media & upload toggle | `internal/modules/media/module.go` |
| Markdown & image-host parsing | `internal/platform/markdown/markdown.go` |
| Settings registry & encryption | `internal/platform/settings/` |
| Public templates & modals | `web/templates/` |
| English translations | `web/locales/en-US/` |
| Deployment | `scripts/deploy.sh`, `scripts/docker-deploy.sh`, `Dockerfile`, `docker-compose.yml` |

---

## 4. Agent Workflow

1. **Search first**: Inspect existing patterns before introducing new abstractions or components.
2. **Minimal coherent diff**: Keep edits focused on the request; avoid unrelated refactors.
3. **Sync i18n & docs**: Update `web/locales/en-US/*.json` for every UI copy change, and update docs when behavior, routes, or settings change.
4. **Verify before claiming done**: Run `npm run typecheck`, `npm run build`, `go vet ./...`, and `go test ./...`. For UI/route changes, verify live rendering and 0 console errors.
5. **Report honestly**: Always state any unverified items or failures explicitly.
