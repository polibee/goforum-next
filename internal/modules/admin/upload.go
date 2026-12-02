package admin

import (
	"bytes"
	"io"
	"net/http"
	"path/filepath"
	"strings"

	"github.com/gin-gonic/gin"

	"goforum/internal/platform/httpx"
	"goforum/internal/platform/id"
)

const maxBrandingUploadBytes = 5 << 20 // 5 MiB

var allowedBrandingExts = map[string]string{
	".png":  "image/png",
	".jpg":  "image/jpeg",
	".jpeg": "image/jpeg",
	".webp": "image/webp",
	".gif":  "image/gif",
	".ico":  "image/x-icon",
	".svg":  "image/svg+xml",
}

func (m *Module) settingsUpload(c *gin.Context) {
	if m.deps.Storage == nil {
		httpx.Fail(c, httpx.NewError("storage.unavailable", http.StatusServiceUnavailable, "存储服务未配置"))
		return
	}
	file, header, err := c.Request.FormFile("file")
	if err != nil {
		httpx.Fail(c, httpx.Invalid(map[string]string{"file": "请选择要上传的图片"}))
		return
	}
	defer file.Close()

	ext := strings.ToLower(filepath.Ext(header.Filename))
	expectedMIME, ok := allowedBrandingExts[ext]
	if !ok {
		httpx.Fail(c, httpx.Invalid(map[string]string{"file": "仅支持 PNG、JPG、WebP、GIF、ICO 或 SVG 图片"}))
		return
	}

	data, err := io.ReadAll(io.LimitReader(file, maxBrandingUploadBytes+1))
	if err != nil {
		httpx.Fail(c, httpx.NewError("upload.read_failed", http.StatusBadRequest, "读取文件失败"))
		return
	}
	if len(data) == 0 {
		httpx.Fail(c, httpx.Invalid(map[string]string{"file": "文件不能为空"}))
		return
	}
	if len(data) > maxBrandingUploadBytes {
		httpx.Fail(c, httpx.Invalid(map[string]string{"file": "图片大小不能超过 5 MB"}))
		return
	}

	// Verify content type / safety.
	if ext == ".svg" {
		lower := strings.ToLower(string(data))
		if !strings.Contains(lower, "<svg") ||
			strings.Contains(lower, "<script") ||
			strings.Contains(lower, "javascript:") ||
			strings.Contains(lower, "onload=") ||
			strings.Contains(lower, "onerror=") {
			httpx.Fail(c, httpx.Invalid(map[string]string{"file": "SVG 文件格式无效或包含不安全内容"}))
			return
		}
	} else if ext != ".ico" {
		detected := http.DetectContentType(data)
		if !strings.HasPrefix(detected, "image/") {
			httpx.Fail(c, httpx.Invalid(map[string]string{"file": "文件内容不是有效的图片"}))
			return
		}
	}

	key := "branding/" + id.New() + ext
	if err := m.deps.Storage.Put(c.Request.Context(), key, bytes.NewReader(data), int64(len(data)), expectedMIME); err != nil {
		m.deps.Log.Error("branding upload failed", "error", err)
		httpx.Fail(c, httpx.NewError("upload.failed", http.StatusInternalServerError, "保存图片失败"))
		return
	}

	url := m.deps.Storage.URL(key)
	m.writeAudit(c, "settings.upload", "branding", key, header.Filename, nil, url)
	c.JSON(http.StatusCreated, gin.H{"url": url, "key": key})
}
