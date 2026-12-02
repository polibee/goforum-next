package view

import (
	"encoding/json"
	"html/template"
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"

	"goforum/internal/platform/adminui"
	"goforum/internal/platform/authn"
	"goforum/internal/platform/settings"
)

// InertiaPage is the wire format specified by the Inertia.js protocol.
type InertiaPage struct {
	Component string         `json:"component"`
	Props     map[string]any `json:"props"`
	URL       string         `json:"url"`
	Version   string         `json:"version"`
}

type inertiaUser struct {
	ID          string   `json:"id"`
	Username    string   `json:"username"`
	Email       string   `json:"email"`
	Avatar      string   `json:"avatar"`
	Status      string   `json:"status"`
	SuperAdmin  bool     `json:"superAdmin"`
	IsAdmin     bool     `json:"isAdmin"`
	TOTPEnabled bool     `json:"totpEnabled"`
	Permissions []string `json:"permissions"`
}

type inertiaSite struct {
	Name      string `json:"name"`
	Tagline   string `json:"tagline"`
	URL       string `json:"url"`
	Favicon   string `json:"favicon"`
	LogoLight string `json:"logoLight"`
	LogoDark  string `json:"logoDark"`
	ColorMode string `json:"colorMode"`
	Locale    string `json:"locale"`
}

type inertiaRootData struct {
	Title        string
	Lang         string
	Dark         bool
	CSRF         string
	Nonce        string
	AssetVersion string
	Site         settings.Site
	PageJSON     string
}

// SetCatalogProvider installs a lookup returning the full translation map for
// a locale so Inertia admin pages can translate UI strings client-side.
func (r *Renderer) SetCatalogProvider(fn func(locale string) map[string]string) {
	r.catalog = fn
}

func inertiaUserFromPrincipal(p *authn.Principal) *inertiaUser {
	if p == nil {
		return nil
	}
	perms := make([]string, 0, len(p.Permissions))
	for k := range p.Permissions {
		perms = append(perms, k)
	}
	return &inertiaUser{
		ID:          p.ID,
		Username:    p.Username,
		Email:       p.Email,
		Avatar:      p.AvatarURL,
		Status:      p.Status,
		SuperAdmin:  p.SuperAdmin,
		IsAdmin:     p.Can("admin.access"),
		TOTPEnabled: p.TOTPEnabled,
		Permissions: perms,
	}
}

func (r *Renderer) renderAdminInertia(c *gin.Context, status int, name string, data Data) {
	c.Header("Vary", "X-Inertia")

	isInertia := c.GetHeader("X-Inertia") == "true"
	if isInertia && c.Request.Method == http.MethodGet {
		clientVer := c.GetHeader("X-Inertia-Version")
		if clientVer != "" && r.assetVersion != "" && clientVer != r.assetVersion {
			c.Header("X-Inertia-Location", c.Request.URL.RequestURI())
			c.AbortWithStatus(http.StatusConflict)
			return
		}
	}

	component := strings.Replace(name, "admin_", "admin/", 1)
	var catalog map[string]string
	if r.catalog != nil {
		catalog = r.catalog(data.Lang)
	}

	groups := data.AdminGroups
	if groups == nil {
		groups = []adminui.NavGroup{}
	}
	flashes := data.Flash
	if flashes == nil {
		flashes = []Flash{}
	}

	title := data.Title
	if r.translate != nil && title != "" {
		if got := r.translate(data.Lang, title); got != title {
			title = got
		} else if i := strings.Index(title, " - "); i > 0 {
			title = r.translate(data.Lang, title[:i]) + title[i:]
		}
	}

	page := InertiaPage{
		Component: component,
		URL:       c.Request.URL.RequestURI(),
		Version:   r.assetVersion,
		Props: map[string]any{
			"lang":        data.Lang,
			"dark":        data.Dark,
			"themePreset": data.ThemePreset,
			"title":       title,
			"pageTitle":   data.PageTitle,
			"site": inertiaSite{
				Name:      data.Site.Name,
				Tagline:   data.Site.Tagline,
				URL:       data.Site.URL,
				Favicon:   data.Site.Favicon,
				LogoLight: data.Site.LogoLight,
				LogoDark:  data.Site.LogoDark,
				ColorMode: data.Site.ColorMode,
				Locale:    data.Site.Locale,
			},
			"user":        inertiaUserFromPrincipal(data.User),
			"csrf":        data.CSRF,
			"path":        data.Path,
			"flash":       flashes,
			"unread":      data.Unread,
			"msgUnread":   data.MsgUnread,
			"adminGroups": groups,
			"version":     data.Version,
			"i18n":        catalog,
			"page":        data.Data,
		},
	}

	raw, err := json.Marshal(page)
	if err != nil {
		r.log.Error("inertia marshal failed", "page", name, "error", err)
		c.String(http.StatusInternalServerError, "render error")
		return
	}

	if isInertia {
		c.Header("X-Inertia", "true")
		c.Header("Content-Type", "application/json; charset=utf-8")
		c.Status(status)
		_, _ = c.Writer.Write(raw)
		return
	}

	tpl, err := r.inertiaShell()
	if err != nil {
		r.log.Error("inertia shell parse failed", "page", name, "error", err)
		c.String(http.StatusInternalServerError, "template error")
		return
	}

	root := inertiaRootData{
		Title:        title,
		Lang:         data.Lang,
		Dark:         data.Dark,
		CSRF:         data.CSRF,
		Nonce:        data.Nonce,
		AssetVersion: r.assetVersion,
		Site:         data.Site,
		PageJSON:     string(raw),
	}
	c.Header("Content-Type", "text/html; charset=utf-8")
	c.Status(status)
	if err := tpl.ExecuteTemplate(c.Writer, "admin_inertia", root); err != nil {
		r.log.Error("inertia shell render failed", "page", name, "error", err)
	}
}

func (r *Renderer) inertiaShell() (*template.Template, error) {
	if !r.dev {
		r.cacheMu.RLock()
		tpl, ok := r.cache["__admin_inertia__"]
		r.cacheMu.RUnlock()
		if ok {
			return tpl, nil
		}
	}
	r.cacheMu.Lock()
	defer r.cacheMu.Unlock()
	if !r.dev {
		if tpl, ok := r.cache["__admin_inertia__"]; ok {
			return tpl, nil
		}
	}
	tpl, err := template.New("admin_inertia").Funcs(r.funcs).ParseFS(r.fsys, "layouts/admin_inertia.html")
	if err != nil {
		return nil, err
	}
	r.cache["__admin_inertia__"] = tpl
	return tpl, nil
}
