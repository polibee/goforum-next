import React from 'react';
import { Link } from '@inertiajs/react';
import { Columns3, Edit3, ExternalLink, FileText, Plus } from 'lucide-react';
import { useAdmin } from '@/lib/admin-context';
import { adminVisit, formatDate } from '@/lib/utils';
import { EmptyState, PageHeader, Pagination } from '@/components/shared/AdminPrimitives';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface SitePageItem {
  ID: string;
  Title: string;
  Slug: string;
  Status: string;
  ShowSidebar?: boolean;
  UpdatedAt: string;
}

interface SitePagesProps {
  Pages: SitePageItem[];
  Page: number;
  TotalPages: number;
  Error: string;
}

export default function SitePagesPage() {
  const { page, t } = useAdmin<SitePagesProps>();
  const pages = page.Pages || [];

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('页面管理')}
        description={t('管理关于、隐私、条款等静态页面；支持 Markdown、SEO 与侧边栏布局开关。')}
        actions={
          <Button size="sm" asChild>
            <Link href="/admin/pages/new">
              <Plus className="h-4 w-4" />
              {t('新建页面')}
            </Link>
          </Button>
        }
      />

      {page.Error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200">
          {t(page.Error)}
        </div>
      )}

      {pages.length === 0 ? (
        <Card>
          <EmptyState
            icon={<FileText className="h-5 w-5" />}
            title={t('还没有静态页面。')}
            action={
              <Button size="sm" asChild>
                <Link href="/admin/pages/new">{t('创建第一个页面')}</Link>
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {pages.map((p) => (
            <Card key={p.ID} className="flex flex-col transition-all hover:border-foreground/20 hover:shadow-sm">
              <CardContent className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h3 className="text-sm font-semibold text-foreground truncate">{p.Title}</h3>
                      <Badge variant={p.Status === 'published' ? 'success' : 'secondary'} dot>
                        {p.Status === 'published' ? t('已发布') : t('草稿')}
                      </Badge>
                      {p.ShowSidebar && (
                        <Badge variant="outline" className="gap-1 text-[10px]">
                          <Columns3 className="h-3 w-3" />
                          {t('侧边栏')}
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px]">/{p.Slug}</code>
                      <span>·</span>
                      <span className="tabular-nums">{formatDate(p.UpdatedAt, false)}</span>
                    </div>
                  </div>
                </div>
                <div className="mt-auto flex items-center justify-end gap-2 border-t border-border/60 pt-4 mt-4">
                  {p.Status === 'published' && (
                    <Button variant="ghost" size="sm" className="h-7 text-xs" asChild>
                      <a href={`/${p.Slug}`} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="h-3.5 w-3.5" /> {t('查看')}
                      </a>
                    </Button>
                  )}
                  <Button size="sm" variant="outline" className="h-7 text-xs" asChild>
                    <Link href={`/admin/pages/${p.Slug}/edit`}>
                      <Edit3 className="h-3.5 w-3.5" /> {t('编辑')}
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {page.TotalPages > 1 && (
        <Card className="overflow-hidden">
          <Pagination
            page={page.Page}
            totalPages={page.TotalPages}
            onPageChange={(p) => adminVisit('/admin/pages', { page: p })}
          />
        </Card>
      )}
    </div>
  );
}
