import React, { useState } from 'react';
import { Link } from '@inertiajs/react';
import {
  Edit3,
  ExternalLink,
  FileText,
  Lock,
  MoreHorizontal,
  Pin,
  RotateCcw,
  Search,
  Star,
  Trash2,
  Unlock,
} from 'lucide-react';
import { useAdmin } from '@/lib/admin-context';
import { adminPost, adminVisit, cn, formatDate } from '@/lib/utils';
import { EmptyState, FloatingBulkBar, PageHeader, Pagination } from '@/components/shared/AdminPrimitives';
import { useConfirm } from '@/components/shared/ConfirmProvider';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { NativeSelect } from '@/components/ui/native-select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface TopicRow {
  ID: string;
  Number: number;
  Title: string;
  Status: string;
  CategoryName: string;
  AuthorName: string;
  ReplyCount: number;
  IsPinned: boolean;
  IsFeatured: boolean;
  IsLocked: boolean;
  DeletedAt?: string | null;
  CreatedAt: string;
}

interface TopicsProps {
  Rows: TopicRow[];
  Categories: { ID: string; Name: string }[];
  Total: number;
  Status: string;
  CategoryID: string;
  Query: string;
  Page: number;
  TotalPages: number;
  Back: string;
  Error: string;
}

const STATUS_TABS = [
  { key: '', label: '全部' },
  { key: 'open', label: '开放' },
  { key: 'pending', label: '待审核' },
  { key: 'closed', label: '已关闭' },
  { key: 'archived', label: '已归档' },
  { key: 'deleted', label: '已删除' },
];

export default function TopicsPage() {
  const { page, csrf, t } = useAdmin<TopicsProps>();
  const confirm = useConfirm();
  const [query, setQuery] = useState(page.Query || '');
  const [catId, setCatId] = useState(page.CategoryID || '');
  const [selected, setSelected] = useState<string[]>([]);

  const rows = page.Rows || [];
  const allChecked = rows.length > 0 && selected.length === rows.length;

  const applyFilter = (nextStatus = page.Status, nextCat = catId, nextQ = query, nextPage = 1) => {
    setSelected([]);
    adminVisit('/admin/topics', {
      status: nextStatus,
      category_id: nextCat,
      q: nextQ,
      page: nextPage > 1 ? nextPage : undefined,
    });
  };

  const runBulk = (action: string) => {
    adminPost('/admin/topics/bulk', { ids: selected, action, back: page.Back || '/admin/topics' }, csrf, {
      onSuccess: () => setSelected([]),
    });
  };

  const runAction = (id: string, action: string) => {
    adminPost(`/admin/topics/${id}/action`, { action, back: page.Back || '/admin/topics' }, csrf);
  };

  const statusBadge = (s: string) => {
    switch (s) {
      case 'open': return <Badge variant="success" dot>{t('开放')}</Badge>;
      case 'pending': return <Badge variant="warning" dot>{t('待审核')}</Badge>;
      case 'deleted': return <Badge variant="destructive" dot>{t('已删除')}</Badge>;
      case 'closed': return <Badge variant="secondary">{t('已关闭')}</Badge>;
      case 'archived': return <Badge variant="secondary">{t('已归档')}</Badge>;
      default: return <Badge variant="secondary">{s}</Badge>;
    }
  };

  return (
    <div className="space-y-5 pb-16">
      <PageHeader
        title={t('主题管理')}
        description={t('置顶、精华、锁定、删除与恢复。')}
        actions={
          <Badge variant="secondary" className="h-7 px-2.5 text-xs tabular-nums">
            {page.Total} {t('个主题')}
          </Badge>
        }
      />

      {page.Error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200">
          {t(page.Error)}
        </div>
      )}

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-border p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => applyFilter(tab.key, catId, query, 1)}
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

          <form
            className="flex flex-wrap items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              applyFilter(page.Status, catId, query, 1);
            }}
          >
            <NativeSelect
              value={catId}
              onChange={(e) => {
                setCatId(e.target.value);
                applyFilter(page.Status, e.target.value, query, 1);
              }}
              className="h-8 w-36 text-xs"
            >
              <option value="">{t('全部板块')}</option>
              {(page.Categories || []).map((c) => (
                <option key={c.ID} value={c.ID}>{c.Name}</option>
              ))}
            </NativeSelect>
            <div className="relative w-48 sm:w-56">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('搜索标题…')}
                className="h-8 pl-8 text-xs"
              />
            </div>
            <Button type="submit" size="sm" variant="secondary" className="h-8">{t('筛选')}</Button>
          </form>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10">
                <Checkbox
                  checked={allChecked}
                  onCheckedChange={(v) => setSelected(v ? rows.map((r) => r.ID) : [])}
                  aria-label={t('全选')}
                />
              </TableHead>
              <TableHead>{t('主题')}</TableHead>
              <TableHead>{t('状态')}</TableHead>
              <TableHead>{t('回复数')}</TableHead>
              <TableHead>{t('创建时间')}</TableHead>
              <TableHead className="text-right">{t('操作')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6}>
                  <EmptyState icon={<FileText className="h-5 w-5" />} title={t('没有匹配的主题')} />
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
                    <TableCell className="max-w-md">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {r.IsPinned && <Badge variant="warning">{t('置顶')}</Badge>}
                        {r.IsFeatured && <Badge variant="info">{t('精华')}</Badge>}
                        {r.IsLocked && <Badge variant="secondary">{t('锁定')}</Badge>}
                        <a
                          href={`/t/${r.Number}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-foreground hover:underline inline-flex items-center gap-1"
                        >
                          <span>{r.Title}</span>
                          <ExternalLink className="h-3 w-3 opacity-40" />
                        </a>
                      </div>
                      <div className="mt-0.5 text-xs text-muted-foreground">
                        {r.CategoryName} · {r.AuthorName}
                      </div>
                    </TableCell>
                    <TableCell>{statusBadge(r.Status)}</TableCell>
                    <TableCell className="tabular-nums">{r.ReplyCount}</TableCell>
                    <TableCell className="text-xs text-muted-foreground tabular-nums whitespace-nowrap">
                      {formatDate(r.CreatedAt)}
                    </TableCell>
                    <TableCell className="text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <Button variant="ghost" size="sm" className="h-7 px-2 text-xs" asChild>
                          <Link href={`/admin/topics/${r.ID}/edit`}>{t('编辑')}</Link>
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-7 w-7">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                              <Link href={`/admin/topics/${r.ID}/edit`}>
                                <Edit3 className="h-4 w-4" /> {t('编辑')}
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => runAction(r.ID, r.IsPinned ? 'unpin' : 'pin')}>
                              <Pin className="h-4 w-4" /> {r.IsPinned ? t('取消置顶') : t('置顶')}
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => runAction(r.ID, r.IsFeatured ? 'unfeature' : 'feature')}>
                              <Star className="h-4 w-4" /> {r.IsFeatured ? t('取消精华') : t('精华')}
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => runAction(r.ID, r.IsLocked ? 'unlock' : 'lock')}>
                              {r.IsLocked ? <Unlock className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                              {r.IsLocked ? t('解锁') : t('锁定')}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className={r.DeletedAt ? '' : 'text-destructive focus:text-destructive'}
                              onClick={async () => {
                                if (await confirm(t('确认删除/恢复该主题？'))) {
                                  runAction(r.ID, r.DeletedAt ? 'restore' : 'delete');
                                }
                              }}
                            >
                              {r.DeletedAt ? <RotateCcw className="h-4 w-4" /> : <Trash2 className="h-4 w-4" />}
                              {r.DeletedAt ? t('恢复') : t('删除')}
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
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
          onPageChange={(p) => applyFilter(page.Status, catId, query, p)}
        />
      </Card>

      <FloatingBulkBar count={selected.length} onClear={() => setSelected([])}>
        <Button size="sm" variant="secondary" className="h-7 text-xs" onClick={() => runBulk('pin')}>{t('置顶')}</Button>
        <Button size="sm" variant="secondary" className="h-7 text-xs" onClick={() => runBulk('feature')}>{t('精华')}</Button>
        <Button size="sm" variant="secondary" className="h-7 text-xs" onClick={() => runBulk('lock')}>{t('锁定')}</Button>
        <Button size="sm" variant="secondary" className="h-7 text-xs" onClick={() => runBulk('restore')}>{t('恢复')}</Button>
        <Button size="sm" variant="destructive" className="h-7 text-xs" onClick={() => runBulk('delete')}>{t('删除')}</Button>
      </FloatingBulkBar>
    </div>
  );
}
