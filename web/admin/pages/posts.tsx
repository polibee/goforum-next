import React, { useState } from 'react';
import { Eye, EyeOff, MessageSquare, RotateCcw, Trash2 } from 'lucide-react';
import { useAdmin } from '@/lib/admin-context';
import { adminPost, adminVisit, cn, formatDate } from '@/lib/utils';
import { EmptyState, FloatingBulkBar, PageHeader, Pagination } from '@/components/shared/AdminPrimitives';
import { useConfirm } from '@/components/shared/ConfirmProvider';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';

interface PostRow {
  ID: string;
  PostNumber: number;
  Excerpt: string;
  TopicID: string;
  TopicTitle: string;
  AuthorName: string;
  Status: string;
  Deleted: boolean;
  CreatedAt: string;
}

interface PostsProps {
  Rows: PostRow[];
  Total: number;
  Status: string;
  Page: number;
  TotalPages: number;
  Back: string;
  Error: string;
}

const STATUS_TABS = [
  { key: '', label: '全部' },
  { key: 'visible', label: '可见' },
  { key: 'hidden', label: '已隐藏' },
  { key: 'deleted', label: '已删除' },
];

export default function PostsPage() {
  const { page, csrf, t } = useAdmin<PostsProps>();
  const confirm = useConfirm();
  const [selected, setSelected] = useState<string[]>([]);
  const rows = page.Rows || [];
  const allChecked = rows.length > 0 && selected.length === rows.length;

  const applyFilter = (nextStatus = page.Status, nextPage = 1) => {
    setSelected([]);
    adminVisit('/admin/posts', { status: nextStatus, page: nextPage > 1 ? nextPage : undefined });
  };

  const runAction = (id: string, action: string) => {
    adminPost(`/admin/posts/${id}/action`, { action, back: page.Back || '/admin/posts' }, csrf);
  };

  const runBulk = (action: string) => {
    adminPost('/admin/posts/bulk', { ids: selected, action, back: page.Back || '/admin/posts' }, csrf, {
      onSuccess: () => setSelected([]),
    });
  };

  return (
    <div className="space-y-5 pb-16">
      <PageHeader
        title={t('回复管理')}
        description={t('隐藏、删除与恢复回复。')}
        actions={
          <Badge variant="secondary" className="h-7 px-2.5 text-xs tabular-nums">
            {page.Total} {t('条回复')}
          </Badge>
        }
      />

      {page.Error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200">
          {t(page.Error)}
        </div>
      )}

      <Card className="overflow-hidden">
        <div className="flex items-center gap-1 border-b border-border p-4 overflow-x-auto">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => applyFilter(tab.key, 1)}
              className={cn(
                'whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                (page.Status || '') === tab.key
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              {t(tab.label)}
            </button>
          ))}
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10">
                <Checkbox
                  checked={allChecked}
                  onCheckedChange={(v) => setSelected(v ? rows.map((r) => r.ID) : [])}
                />
              </TableHead>
              <TableHead>{t('内容')}</TableHead>
              <TableHead>{t('主题')}</TableHead>
              <TableHead>{t('作者')}</TableHead>
              <TableHead>{t('状态')}</TableHead>
              <TableHead>{t('时间')}</TableHead>
              <TableHead className="text-right">{t('操作')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7}>
                  <EmptyState icon={<MessageSquare className="h-5 w-5" />} title={t('没有匹配的回复')} />
                </TableCell>
              </TableRow>
            ) : (
              rows.map((r) => {
                const checked = selected.includes(r.ID);
                return (
                  <TableRow key={r.ID} data-state={checked ? 'selected' : undefined}>
                    <TableCell>
                      <Checkbox
                        checked={checked}
                        onCheckedChange={(v) =>
                          setSelected((prev) => (v ? [...prev, r.ID] : prev.filter((x) => x !== r.ID)))
                        }
                      />
                    </TableCell>
                    <TableCell className="max-w-sm">
                      <p className="line-clamp-2 text-[13px] text-foreground">{r.Excerpt}</p>
                      <span className="font-mono text-[11px] text-muted-foreground">#{r.PostNumber}</span>
                    </TableCell>
                    <TableCell className="max-w-xs">
                      <a href={`/t/${r.TopicID}`} target="_blank" rel="noopener noreferrer" className="text-xs hover:underline">
                        {r.TopicTitle}
                      </a>
                    </TableCell>
                    <TableCell className="text-xs">{r.AuthorName}</TableCell>
                    <TableCell>
                      {r.Status === 'visible' ? (
                        <Badge variant="success" dot>{t('可见')}</Badge>
                      ) : r.Status === 'hidden' ? (
                        <Badge variant="warning" dot>{t('已隐藏')}</Badge>
                      ) : (
                        <Badge variant="destructive" dot>{t('已删除')}</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground tabular-nums whitespace-nowrap">
                      {formatDate(r.CreatedAt)}
                    </TableCell>
                    <TableCell className="text-right whitespace-nowrap space-x-1">
                      {!r.Deleted && (
                        <>
                          <Button variant="ghost" size="sm" className="h-7 px-2 text-xs" asChild>
                            <a href={`/posts/${r.ID}/edit`}>{t('编辑')}</a>
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            title={r.Status === 'hidden' ? t('显示') : t('隐藏')}
                            onClick={() => runAction(r.ID, r.Status === 'hidden' ? 'visible' : 'hide')}
                          >
                            {r.Status === 'hidden' ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                          </Button>
                        </>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        className={cn('h-7 w-7', !r.Deleted && 'text-destructive hover:text-destructive')}
                        title={r.Deleted ? t('恢复') : t('删除')}
                        onClick={async () => {
                          if (await confirm(t('确认删除/恢复该回复？'))) {
                            runAction(r.ID, r.Deleted ? 'restore' : 'delete');
                          }
                        }}
                      >
                        {r.Deleted ? <RotateCcw className="h-3.5 w-3.5" /> : <Trash2 className="h-3.5 w-3.5" />}
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>

        <Pagination
          page={page.Page}
          totalPages={page.TotalPages}
          total={page.Total}
          onPageChange={(p) => applyFilter(page.Status, p)}
        />
      </Card>

      <FloatingBulkBar count={selected.length} onClear={() => setSelected([])}>
        <Button size="sm" variant="secondary" className="h-7 text-xs" onClick={() => runBulk('visible')}>{t('显示')}</Button>
        <Button size="sm" variant="secondary" className="h-7 text-xs" onClick={() => runBulk('hide')}>{t('隐藏')}</Button>
        <Button size="sm" variant="secondary" className="h-7 text-xs" onClick={() => runBulk('restore')}>{t('恢复')}</Button>
        <Button size="sm" variant="destructive" className="h-7 text-xs" onClick={() => runBulk('delete')}>{t('删除')}</Button>
      </FloatingBulkBar>
    </div>
  );
}
