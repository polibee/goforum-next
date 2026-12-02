import React, { useRef, useState } from 'react';
import { Link } from '@inertiajs/react';
import {
  ArrowLeft,
  Bold,
  Code,
  Columns3,
  ExternalLink,
  Globe,
  Heading2,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  Quote,
  Save,
  Trash2,
} from 'lucide-react';
import { useAdmin } from '@/lib/admin-context';
import { adminPost } from '@/lib/utils';
import { PageHeader } from '@/components/shared/AdminPrimitives';
import { useConfirm } from '@/components/shared/ConfirmProvider';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { NativeSelect } from '@/components/ui/native-select';

interface SitePageEditProps {
  Page: {
    ID: string;
    Title: string;
    Slug: string;
    BodyRaw: string;
    Status: string;
    ShowSidebar?: boolean;
    SEOTitle: string;
    SEODescription: string;
  };
  Error: string;
}

export default function SitePageEditPage() {
  const { page, site, csrf, t } = useAdmin<SitePageEditProps>();
  const confirm = useConfirm();
  const p = page.Page || {
    ID: '',
    Title: '',
    Slug: '',
    BodyRaw: '',
    Status: 'published',
    ShowSidebar: false,
    SEOTitle: '',
    SEODescription: '',
  };

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [title, setTitle] = useState(p.Title || '');
  const [slug, setSlug] = useState(p.Slug || '');
  const [body, setBody] = useState(p.BodyRaw || '');
  const [status, setStatus] = useState(p.Status || 'published');
  const [showSidebar, setShowSidebar] = useState(Boolean(p.ShowSidebar));
  const [seoTitle, setSeoTitle] = useState(p.SEOTitle || '');
  const [seoDesc, setSeoDesc] = useState(p.SEODescription || '');

  const insertSnippet = (before: string, after = '', placeholder = '') => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = body.slice(start, end) || placeholder;
    const next = body.slice(0, start) + before + selected + after + body.slice(end);
    setBody(next);
    requestAnimationFrame(() => {
      el.focus();
      el.selectionStart = start + before.length;
      el.selectionEnd = start + before.length + selected.length;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    adminPost(
      '/admin/pages',
      {
        id: p.ID || undefined,
        title,
        slug,
        body,
        status,
        show_sidebar: showSidebar ? '1' : '',
        seo_title: seoTitle,
        seo_description: seoDesc,
      },
      csrf,
    );
  };

  const previewUrl = `${(site.url || '').replace(/\/$/, '')}/${slug || 'page'}`;

  return (
    <div className="space-y-5">
      <Link href="/admin/pages" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-3.5 w-3.5" />
        {t('返回页面列表')}
      </Link>

      <PageHeader
        title={p.ID ? `${t('编辑页面')} · ${p.Title}` : t('新建页面')}
        description={t('使用 Markdown 编写页面内容，可独立控制发布状态、侧边栏显示与 SEO 信息。')}
        actions={
          <div className="flex items-center gap-2">
            {p.ID && p.Status === 'published' && (
              <Button variant="outline" size="sm" asChild>
                <a href={`/${p.Slug}`} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-3.5 w-3.5" /> {t('查看页面')}
                </a>
              </Button>
            )}
            <Button size="sm" type="submit" form="static-page-form">
              <Save className="h-3.5 w-3.5" /> {p.ID ? t('保存修改') : t('创建页面')}
            </Button>
          </div>
        }
      />

      {page.Error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200">
          {t(page.Error)}
        </div>
      )}

      <form id="static-page-form" onSubmit={handleSubmit} className="grid gap-5 lg:grid-cols-12 items-start">
        {/* Main Editor Column (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          <Card>
            <CardContent className="p-5 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="page-title">{t('页面标题')}</Label>
                <Input
                  id="page-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={t('例如：关于我们')}
                  className="text-base font-medium h-10"
                  required
                />
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Label htmlFor="page-body">{t('页面内容')} (Markdown)</Label>
                  <div className="flex items-center gap-0.5 rounded-lg border border-border bg-muted/40 p-0.5">
                    <Button type="button" variant="ghost" size="icon" className="h-7 w-7" title="Bold" onClick={() => insertSnippet('**', '**', '粗体')}>
                      <Bold className="h-3.5 w-3.5" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" className="h-7 w-7" title="Italic" onClick={() => insertSnippet('*', '*', '斜体')}>
                      <Italic className="h-3.5 w-3.5" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" className="h-7 w-7" title="Heading" onClick={() => insertSnippet('\n## ', '\n', '小标题')}>
                      <Heading2 className="h-3.5 w-3.5" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" className="h-7 w-7" title="Quote" onClick={() => insertSnippet('\n> ', '\n', '引用内容')}>
                      <Quote className="h-3.5 w-3.5" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" className="h-7 w-7" title="Code" onClick={() => insertSnippet('`', '`', 'code')}>
                      <Code className="h-3.5 w-3.5" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" className="h-7 w-7" title="Link" onClick={() => insertSnippet('[', '](https://)', '链接文字')}>
                      <Link2 className="h-3.5 w-3.5" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" className="h-7 w-7" title="Image" onClick={() => insertSnippet('![', '](https://)', '图片描述')}>
                      <ImageIcon className="h-3.5 w-3.5" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" className="h-7 w-7" title="List" onClick={() => insertSnippet('\n- ', '', '列表项')}>
                      <List className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
                <Textarea
                  ref={textareaRef}
                  id="page-body"
                  rows={20}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className="font-mono text-[13px] leading-relaxed min-h-[26rem]"
                  placeholder={t('使用 Markdown 写点什么…')}
                  required
                />
                <div className="flex items-center justify-between text-[11px] text-muted-foreground tabular-nums">
                  <span>{t('支持标题、列表、引用、代码块、表格、链接与外部图床图片。')}</span>
                  <span>{body.length} {t('字符')}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sticky Sidebar Settings Column (4 cols) */}
        <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-20">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>{t('发布与布局')}</CardTitle>
              <CardDescription>{t('控制页面访问路径、发布状态与侧边栏展示。')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="page-slug">{t('访问路径')}</Label>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-mono text-muted-foreground">/</span>
                  <Input
                    id="page-slug"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="about"
                    className="font-mono text-xs"
                    required
                  />
                </div>
                <p className="text-[11px] text-muted-foreground">{t('只能使用小写字母、数字和连字符。')}</p>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="page-status">{t('状态')}</Label>
                <NativeSelect id="page-status" value={status} onChange={(e) => setStatus(e.target.value)}>
                  <option value="published">{t('已发布')}</option>
                  <option value="draft">{t('草稿')}</option>
                </NativeSelect>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-border p-3">
                <div className="space-y-0.5 pr-3">
                  <Label className="flex items-center gap-1.5">
                    <Columns3 className="h-3.5 w-3.5 text-muted-foreground" />
                    {t('显示侧边栏')}
                  </Label>
                  <p className="text-[11px] text-muted-foreground">{t('开启后页面右侧会展示已启用的侧边栏卡片。')}</p>
                </div>
                <Switch checked={showSidebar} onCheckedChange={setShowSidebar} />
              </div>

              <div className="flex items-center justify-between border-t border-border pt-3">
                {p.ID ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive"
                    onClick={async () => {
                      if (await confirm(t('确认删除该页面？'))) {
                        adminPost('/admin/pages', { action: 'delete', id: p.ID }, csrf);
                      }
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" /> {t('删除页面')}
                  </Button>
                ) : (
                  <span />
                )}
                <Button variant="outline" size="sm" asChild>
                  <Link href="/admin/pages">{t('取消')}</Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-1.5">
                <Globe className="h-4 w-4 text-muted-foreground" />
                {t('SEO 设置')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3.5">
              <div className="space-y-1.5">
                <Label>{t('SEO 标题')}</Label>
                <Input value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} placeholder={title || t('留空使用页面标题')} />
              </div>
              <div className="space-y-1.5">
                <Label>{t('SEO 描述')}</Label>
                <Textarea rows={3} value={seoDesc} onChange={(e) => setSeoDesc(e.target.value)} placeholder={t('留空自动截取正文摘要')} />
              </div>
              {/* Search Result Preview */}
              <div className="rounded-lg border border-border bg-muted/30 p-3 space-y-1">
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="text-[10px]">{t('搜索预览')}</Badge>
                </div>
                <div className="text-xs font-medium text-blue-600 dark:text-blue-400 truncate">
                  {(seoTitle || title || t('页面标题')) + ' - ' + (site.name || 'GoForum')}
                </div>
                <div className="font-mono text-[10px] text-emerald-700 dark:text-emerald-400 truncate">
                  {previewUrl}
                </div>
                <p className="text-[11px] text-muted-foreground line-clamp-2">
                  {seoDesc || body.slice(0, 120) || t('页面正文摘要将显示在这里。')}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  );
}
