package admin

import (
	"bytes"
	"encoding/json"
	"io"
	"log/slog"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"

	"goforum/internal/platform/storage"
)

func TestSettingsUpload(t *testing.T) {
	gin.SetMode(gin.TestMode)
	stg, err := storage.NewLocal(t.TempDir(), "/uploads")
	if err != nil {
		t.Fatalf("new local storage: %v", err)
	}
	m := New(Deps{Storage: stg, Log: slog.Default()})

	makeUpload := func(filename string, content []byte) *httptest.ResponseRecorder {
		var buf bytes.Buffer
		w := multipart.NewWriter(&buf)
		fw, err := w.CreateFormFile("file", filename)
		if err != nil {
			t.Fatalf("create form file: %v", err)
		}
		_, _ = io.Copy(fw, bytes.NewReader(content))
		_ = w.Close()

		rec := httptest.NewRecorder()
		c, _ := gin.CreateTestContext(rec)
		c.Request = httptest.NewRequest(http.MethodPost, "/admin/settings/upload", &buf)
		c.Request.Header.Set("Content-Type", w.FormDataContentType())
		m.settingsUpload(c)
		return rec
	}

	t.Run("accepts safe SVG", func(t *testing.T) {
		rec := makeUpload("logo.svg", []byte(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><circle cx="8" cy="8" r="7"/></svg>`))
		if rec.Code != http.StatusCreated {
			t.Fatalf("expected 201, got %d: %s", rec.Code, rec.Body.String())
		}
		var out map[string]string
		if err := json.Unmarshal(rec.Body.Bytes(), &out); err != nil {
			t.Fatalf("unmarshal: %v", err)
		}
		if out["url"] == "" {
			t.Fatalf("expected non-empty url")
		}
	})

	t.Run("rejects SVG with script", func(t *testing.T) {
		rec := makeUpload("evil.svg", []byte(`<svg><script>alert(1)</script></svg>`))
		if rec.Code != http.StatusUnprocessableEntity {
			t.Fatalf("expected 422, got %d", rec.Code)
		}
	})

	t.Run("rejects unsupported extension", func(t *testing.T) {
		rec := makeUpload("shell.exe", []byte("MZ"))
		if rec.Code != http.StatusUnprocessableEntity {
			t.Fatalf("expected 422, got %d", rec.Code)
		}
	})
}
