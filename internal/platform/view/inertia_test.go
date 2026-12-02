package view

import (
	"encoding/json"
	"io/fs"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/gin-gonic/gin"

	webfs "goforum/web"
)

func TestRenderAdminInertia(t *testing.T) {
	gin.SetMode(gin.TestMode)
	tplFS, err := fs.Sub(webfs.FS, "templates")
	if err != nil {
		t.Fatalf("sub templates: %v", err)
	}
	r, err := New(tplFS, false, slog.Default())
	if err != nil {
		t.Fatalf("new renderer: %v", err)
	}
	r.SetAssetVersion("v12345")
	r.SetCatalogProvider(func(locale string) map[string]string {
		if locale == "en-US" {
			return map[string]string{"仪表盘": "Dashboard"}
		}
		return nil
	})

	t.Run("initial HTML shell", func(t *testing.T) {
		w := httptest.NewRecorder()
		c, _ := gin.CreateTestContext(w)
		c.Request = httptest.NewRequest(http.MethodGet, "/admin", nil)

		r.Render(c, http.StatusOK, "admin_dashboard", Data{
			Lang:  "en-US",
			Title: "仪表盘",
			CSRF:  "tok123",
			Nonce: "nonce123",
			Path:  "/admin",
			Data:  map[string]any{"UserCount": 42},
		})

		if w.Code != http.StatusOK {
			t.Fatalf("expected 200, got %d", w.Code)
		}
		if got := w.Header().Get("Vary"); got != "X-Inertia" {
			t.Fatalf("expected Vary: X-Inertia, got %q", got)
		}
		body := w.Body.String()
		if !strings.Contains(body, `id="app"`) || !strings.Contains(body, `data-page=`) {
			t.Fatalf("expected inertia root mount, got: %s", body)
		}
		if !strings.Contains(body, `admin.js?v=v12345`) {
			t.Fatalf("expected versioned admin.js asset")
		}
	})

	t.Run("XHR inertia JSON", func(t *testing.T) {
		w := httptest.NewRecorder()
		c, _ := gin.CreateTestContext(w)
		c.Request = httptest.NewRequest(http.MethodGet, "/admin/users?page=2", nil)
		c.Request.Header.Set("X-Inertia", "true")
		c.Request.Header.Set("X-Inertia-Version", "v12345")

		r.Render(c, http.StatusOK, "admin_users", Data{
			Lang:  "zh-CN",
			Title: "用户管理",
			Path:  "/admin/users",
			Data:  map[string]any{"Total": 9},
		})

		if w.Code != http.StatusOK {
			t.Fatalf("expected 200, got %d", w.Code)
		}
		if w.Header().Get("X-Inertia") != "true" {
			t.Fatalf("expected X-Inertia: true header")
		}
		var page InertiaPage
		if err := json.Unmarshal(w.Body.Bytes(), &page); err != nil {
			t.Fatalf("unmarshal inertia json: %v", err)
		}
		if page.Component != "admin/users" {
			t.Fatalf("expected component admin/users, got %q", page.Component)
		}
		if page.URL != "/admin/users?page=2" {
			t.Fatalf("expected url /admin/users?page=2, got %q", page.URL)
		}
		if page.Version != "v12345" {
			t.Fatalf("expected version v12345, got %q", page.Version)
		}
	})

	t.Run("version mismatch returns 409", func(t *testing.T) {
		w := httptest.NewRecorder()
		c, _ := gin.CreateTestContext(w)
		c.Request = httptest.NewRequest(http.MethodGet, "/admin/settings", nil)
		c.Request.Header.Set("X-Inertia", "true")
		c.Request.Header.Set("X-Inertia-Version", "old-ver")

		r.Render(c, http.StatusOK, "admin_settings", Data{Path: "/admin/settings"})

		if w.Code != http.StatusConflict {
			t.Fatalf("expected 409, got %d", w.Code)
		}
		if w.Header().Get("X-Inertia-Location") != "/admin/settings" {
			t.Fatalf("expected X-Inertia-Location /admin/settings, got %q", w.Header().Get("X-Inertia-Location"))
		}
	})
}
