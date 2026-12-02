import React, { useState } from 'react';
import { Link } from '@inertiajs/react';
import { Ban, Check, Eye, MoreHorizontal, Search, UserX, Users as UsersIcon } from 'lucide-react';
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface UserItem {
  id: string;
  username: string;
  email: string;
  status: string;
  super_admin: boolean;
  avatar_url?: string;
  trust_level: number;
  email_verified_at?: string | null;
  created_at: string;
}

interface UsersProps {
  Users: UserItem[];
  Total: number;
  Query: string;
  Status: string;
  Page: number;
  TotalPages: number;
  Error: string;
}

const STATUS_TABS = [
  { key: '', label: '全部' },
  { key: 'active', label: '正常' },
  { key: 'pending_review', label: '待审核' },
  { key: 'pending_email', label: '待验证' },
  { key: 'suspended', label: '禁言' },
  { key: 'banned', label: '封禁' },
  { key: 'rejected', label: '拒绝' },
];

export default function UsersPage() {
  const { page, csrf, t } = useAdmin<UsersProps>();
  const confirm = useConfirm();
  const [query, setQuery] = useState(page.Query || '');
  const [selected, setSelected] = useState<string[]>([]);

  const users = page.Users || [];
  const allChecked = users.length > 0 && selected.length === users.length;

  const toggleAll = (checked: boolean) => {
    setSelected(checked ? users.map((u) => u.id) : []);
  };

  const toggleOne = (id: string, checked: boolean) => {
    setSelected((prev) => (checked ? [...prev, id] : prev.filter((x) => x !== id)));
  };

  const applyFilter = (nextStatus = page.Status, nextQuery = query, nextPage = 1) => {
    setSelected([]);
    adminVisit('/admin/users', { q: nextQuery, status: nextStatus, page: nextPage > 1 ? nextPage : undefined });
  };

  const runBulk = (status: string) => {
    adminPost('/admin/users/bulk', { ids: selected, status }, csrf, {
      onSuccess: () => setSelected([]),
    });
  };

  const renderStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge variant="success" dot>{t('正常')}</Badge>;
      case 'pending_review':
        return <Badge variant="warning" dot>{t('待审核')}</Badge>;
      case 'pending_email':
        return <Badge variant="warning" dot>{t('待验证')}</Badge>;
      case 'banned':
        return <Badge variant="destructive" dot>{t('封禁')}</Badge>;
      case 'suspended':
        return <Badge variant="destructive" dot>{t('禁言')}</Badge>;
      case 'rejected':
        return <Badge variant="secondary">{t('拒绝')}</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-5 pb-16">
      <PageHeader
        title={t('用户管理')}
        description={t('审核、封禁、禁言与账号状态管理。')}
        actions={
          <Badge variant="secondary" className="h-7 px-2.5 text-xs tabular-nums">
            {page.Total} {t('个账号')}
          </Badge>
        }
      />

      {page.Error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200">
          {t(page.Error)}
        </div>
      )}

      {/* Unified Toolbar + Table Card */}
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-border p-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => applyFilter(tab.key, query, 1)}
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
            className="flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              applyFilter(page.Status, query, 1);
            }}
          >
            <div className="relative w-full sm:w-60">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('搜索用户名或邮箱…')}
                className="h-8 pl-8 text-xs"
              />
            </div>
            <Button type="submit" size="sm" variant="secondary" className="h-8">
              {t('筛选')}
            </Button>
          </form>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10">
                <Checkbox
                  checked={allChecked}
                  onCheckedChange={(v) => toggleAll(Boolean(v))}
                  aria-label={t('全选')}
                />
              </TableHead>
              <TableHead>{t('用户')}</TableHead>
              <TableHead>{t('状态')}</TableHead>
              <TableHead>{t('验证')}</TableHead>
              <TableHead>{t('信任等级')}</TableHead>
              <TableHead>{t('注册时间')}</TableHead>
              <TableHead className="text-right">{t('操作')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7}>
                  <EmptyState icon={<UsersIcon className="h-5 w-5" />} title={t('暂无用户')} />
                </TableCell>
              </TableRow>
            ) : (
              users.map((u) => {
                const checked = selected.includes(u.id);
                const uname = u.username || '?';
                return (
                  <TableRow key={u.id} data-state={checked ? 'selected' : undefined}>
                    <TableCell>
                      <Checkbox
                        checked={checked}
                        onCheckedChange={(v) => toggleOne(u.id, Boolean(v))}
                        aria-label={uname}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Avatar className="h-7 w-7 shrink-0">
                          {u.avatar_url && <AvatarImage src={u.avatar_url} alt={uname} />}
                          <AvatarFallback>{uname.slice(0, 1)}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <Link
                              href={`/admin/users/${u.id}`}
                              className="font-medium text-foreground hover:underline truncate"
                            >
                              {uname}
                            </Link>
                            {u.super_admin && <Badge variant="info">{t('超管')}</Badge>}
                          </div>
                          <div className="text-xs text-muted-foreground truncate">{u.email}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{renderStatusBadge(u.status)}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {u.email_verified_at ? t('已验证') : t('未验证')}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-mono">TL{u.trust_level}</Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground tabular-nums whitespace-nowrap">
                      {formatDate(u.created_at)}
                    </TableCell>
                    <TableCell className="text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <Button variant="ghost" size="sm" className="h-7 px-2 text-xs" asChild>
                          <Link href={`/admin/users/${u.id}`}>{t('详情')}</Link>
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-7 w-7">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                              <Link href={`/admin/users/${u.id}`}>
                                <Eye className="h-4 w-4" />
                                {t('查看详情')}
                              </Link>
                            </DropdownMenuItem>
                            {u.status !== 'active' && (
                              <DropdownMenuItem
                                onClick={() =>
                                  adminPost(`/admin/users/${u.id}/status`, { status: 'active' }, csrf)
                                }
                              >
                                <Check className="h-4 w-4 text-emerald-600" />
                                {t('通过/启用')}
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuSeparator />
                            {u.status === 'active' && (
                              <DropdownMenuItem
                                className="text-destructive focus:text-destructive"
                                onClick={async () => {
                                  if (await confirm(t('确认封禁该用户？'))) {
                                    adminPost(`/admin/users/${u.id}/status`, { status: 'banned' }, csrf);
                                  }
                                }}
                              >
                                <Ban className="h-4 w-4" />
                                {t('封禁')}
                              </DropdownMenuItem>
                            )}
                            {u.status !== 'rejected' && (
                              <DropdownMenuItem
                                className="text-destructive focus:text-destructive"
                                onClick={async () => {
                                  if (await confirm(t('确认拒绝该用户？'))) {
                                    adminPost(`/admin/users/${u.id}/status`, { status: 'rejected' }, csrf);
                                  }
                                }}
                              >
                                <UserX className="h-4 w-4" />
                                {t('拒绝')}
                              </DropdownMenuItem>
                            )}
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
          onPageChange={(p) => applyFilter(page.Status, query, p)}
        />
      </Card>

      {/* Floating Bulk Action Bar */}
      <FloatingBulkBar count={selected.length} onClear={() => setSelected([])}>
        <Button size="sm" variant="secondary" className="h-7 text-xs" onClick={() => runBulk('active')}>
          {t('通过/启用')}
        </Button>
        <Button size="sm" variant="secondary" className="h-7 text-xs" onClick={() => runBulk('suspended')}>
          {t('禁言')}
        </Button>
        <Button size="sm" variant="destructive" className="h-7 text-xs" onClick={() => runBulk('banned')}>
          {t('封禁')}
        </Button>
        <Button size="sm" variant="destructive" className="h-7 text-xs" onClick={() => runBulk('rejected')}>
          {t('拒绝')}
        </Button>
      </FloatingBulkBar>
    </div>
  );
}
