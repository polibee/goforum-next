import React, { useState } from 'react';
import { Link } from '@inertiajs/react';
import { ExternalLink, FileText, FolderKanban, Globe, Rss, Save, Tag, Users } from 'lucide-react';
import { useAdmin } from '@/lib/admin-context';
import { adminPost } from '@/lib/utils';
import { MetricCard, PageHeader } from '@/components/shared/AdminPrimitives';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

interface SeoProps {
  TopicCount: number;
  CategoryCount: number;
  TagCount: number;
  UserCount: number;
  SitemapOn: boolean;
  RobotsCustom: string;
  RobotsExtra: string;
  Robots: string;
  Saved: boolean;
  Error: string;
}

export default function SeoPage() {
  const { page, csrf, t } = useAdmin<SeoProps>();
  const [custom, setCustom] = useState(page.RobotsCustom || '');
  const [extra, setExtra] = useState(page.RobotsExtra || '');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    adminPost('/admin/seo/robots', { robots_custom: custom, robots_extra: extra }, csrf);
  };

  const sitemaps = [
    { key: 'topics', label: '主题分片' },
    { key: 'categories', label: '板块分片' },
    { key: 'tags', label: '标签分片' },
    { key: 'users', label: '用户分片' },
    { key: 'pages', label: '静态页分片' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('SEO 诊断')}
        description={t('索引范围、Sitemap、robots.txt 与 Feed。详细设置请前往「站点设置 → SEO」。')}
        actions={
          <Button variant="outline" size="sm" asChild>
            <Link href="/admin/settings#group-seo">{t('SEO 设置')}</Link>
          </Button>
        }
      />

      {page.Saved && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-200">
          {t('robots.txt 已保存并立即生效。')}
        </div>
      )}
      {page.Error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200">
          {t(page.Error)}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard label={t('可索引主题')} value={page.TopicCount} icon={<FileText className="h-4 w-4" />} />
        <MetricCard label={t('公开板块')} value={page.CategoryCount} icon={<FolderKanban className="h-4 w-4" />} />
        <MetricCard label={t('有效标签')} value={page.TagCount} icon={<Tag className="h-4 w-4" />} />
        <MetricCard label={t('活跃用户')} value={page.UserCount} icon={<Users className="h-4 w-4" />} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="flex items-center gap-2"><Globe className="h-4 w-4" /> Sitemap</CardTitle>
            <Badge variant={page.SitemapOn ? 'success' : 'secondary'} dot>
              {page.SitemapOn ? t('已启用') : t('已关闭')}
            </Badge>
          </CardHeader>
          <CardContent className="space-y-1 text-xs">
            <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className="flex items-center justify-between rounded-md px-2 py-1.5 hover:bg-muted">
              <span>{t('站点地图索引')}</span>
              <span className="font-mono text-muted-foreground">/sitemap.xml</span>
            </a>
            {sitemaps.map((s) => (
              <a key={s.key} href={`/sitemap-${s.key}.xml`} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between rounded-md px-2 py-1.5 hover:bg-muted">
                <span>{t(s.label)}</span>
                <span className="font-mono text-muted-foreground">/sitemap-{s.key}.xml</span>
              </a>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2"><Rss className="h-4 w-4" /> Feed</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <a href="/feed.xml" target="_blank" rel="noopener noreferrer" className="flex items-center justify-between rounded-md px-2 py-1.5 hover:bg-muted">
              <span>{t('全站 RSS')}</span>
              <span className="font-mono text-muted-foreground">/feed.xml</span>
            </a>
            <p className="text-muted-foreground leading-relaxed">
              {t('板块、标签、用户 Feed 分别为 /c/:slug/feed.xml、/tags/:slug/feed.xml、/u/:username/feed.xml。')}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3"><CardTitle>{t('结构化数据')}</CardTitle></CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {t('首页输出 WebSite + SearchAction；主题页输出 DiscussionForumPosting + BreadcrumbList；用户页输出 Person；板块与标签页输出 BreadcrumbList。')}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle>{t('robots.txt 编辑')}</CardTitle>
            <a href="/robots.txt" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
              /robots.txt <ExternalLink className="h-3 w-3" />
            </a>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-1.5">
                <Label>{t('自定义 robots.txt（完全覆盖）')}</Label>
                <Textarea rows={8} value={custom} onChange={(e) => setCustom(e.target.value)} className="font-mono text-xs" placeholder={'User-agent: *\nAllow: /'} />
              </div>
              <div className="space-y-1.5">
                <Label>{t('追加规则')}</Label>
                <Textarea rows={4} value={extra} onChange={(e) => setExtra(e.target.value)} className="font-mono text-xs" placeholder={'User-agent: GPTBot\nDisallow: /'} />
              </div>
              <div className="flex justify-end">
                <Button type="submit" size="sm"><Save className="h-3.5 w-3.5" /> {t('保存 robots.txt')}</Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle>{t('当前生效内容')}</CardTitle>
            <Badge variant="outline">{t('只读预览')}</Badge>
          </CardHeader>
          <CardContent>
            <pre className="max-h-[24rem] overflow-auto rounded-lg border border-border bg-muted/40 p-4 font-mono text-xs text-muted-foreground leading-5">
              {page.Robots}
            </pre>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
