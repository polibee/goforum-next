import React, { useState } from 'react';
import { Link } from '@inertiajs/react';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { useAdmin } from '@/lib/admin-context';
import { useConfirm } from '@/components/shared/ConfirmProvider';
import { adminPost, formatDate } from '@/lib/utils';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';

interface GroupOption {
  ID: string;
  Name: string;
  Color: string;
  Selected: boolean;
}

interface UserDetailProps {
  User: {
    id: string;
    username: string;
    email: string;
    avatar_url?: string;
    super_admin: boolean;
    status: string;
    status_until?: string | null;
    trust_level: number;
    email_verified_at?: string | null;
    created_at: string;
    last_seen_at?: string | null;
  };
  Groups: { id: string; name: string; color: string }[];
  Options: GroupOption[];
  Error: string;
}

export default function UserDetailPage() {
  const { page, csrf, t } = useAdmin<UserDetailProps>();
  const confirm = useConfirm();
  const u = page.User;
  const options = page.Options || [];

  const [selectedGroups, setSelectedGroups] = useState<string[]>(
    options.filter((o) => o.Selected).map((o) => o.ID),
  );
  const [trustLevel, setTrustLevel] = useState(String(u?.trust_level ?? 0));

  if (!u) return null;
  const uname = u.username || '?';

  return (
    <div className="space-y-5">
      <Link href="/admin/users" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-3.5 w-3.5" />
        {t('返回用户列表')}
      </Link>

      {page.Error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200">
          {t(page.Error)}
        </div>
      )}

      {/* User Header Card */}
      <Card>
        <CardContent className="flex flex-wrap items-center gap-4 p-5">
          <Avatar className="h-12 w-12">
            {u.avatar_url && <AvatarImage src={u.avatar_url} alt={uname} />}
            <AvatarFallback className="text-base">{uname.slice(0, 1)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-semibold text-foreground">{uname}</h1>
              {u.super_admin && <Badge variant="info">{t('超管')}</Badge>}
              <Badge variant={u.status === 'active' ? 'success' : u.status === 'banned' ? 'destructive' : 'warning'} dot>
                {t(
                  u.status === 'active'
                    ? '正常'
                    : u.status === 'banned'
                      ? '封禁'
                      : u.status === 'suspended'
                        ? '禁言'
                        : u.status === 'rejected'
                          ? '拒绝'
                          : u.status === 'pending_review'
                            ? '待审核'
                            : u.status === 'pending_email'
                              ? '待验证'
                              : u.status,
                )}
              </Badge>
              <Badge variant="outline" className="font-mono">TL{u.trust_level}</Badge>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
              <span>{u.email}</span>
              <span>{u.email_verified_at ? `✓ ${t('已验证')}` : t('未验证')}</span>
              <span>· {t('注册于')} {formatDate(u.created_at)}</span>
              {u.last_seen_at && <span>· {t('最近活跃')} {formatDate(u.last_seen_at)}</span>}
            </div>
            {page.Groups && page.Groups.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {page.Groups.map((g) => (
                  <span
                    key={g.id}
                    className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium text-white"
                    style={{ backgroundColor: g.color || '#2563eb' }}
                  >
                    {g.name}
                  </span>
                ))}
              </div>
            )}
          </div>
          <Button variant="outline" size="sm" asChild>
            <a href={`/u/${uname}`} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-3.5 w-3.5" />
              {t('查看主页')}
            </a>
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Groups Card */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle>{t('用户组')}</CardTitle>
            <CardDescription>{t('权限取并集；未加入任何组时使用默认组权限。')}</CardDescription>
          </CardHeader>
          <CardContent>
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                adminPost(`/admin/users/${u.id}/groups`, { groups: selectedGroups }, csrf);
              }}
            >
              <div className="grid gap-2 sm:grid-cols-2 rounded-lg border border-border p-3">
                {options.map((opt) => {
                  const checked = selectedGroups.includes(opt.ID);
                  return (
                    <label key={opt.ID} className="flex items-center gap-2 text-xs cursor-pointer py-1">
                      <Checkbox
                        checked={checked}
                        onCheckedChange={(v) =>
                          setSelectedGroups((prev) => (v ? [...prev, opt.ID] : prev.filter((x) => x !== opt.ID)))
                        }
                      />
                      <span
                        className="h-2 w-2 rounded-full shrink-0"
                        style={{ backgroundColor: opt.Color || '#94a3b8' }}
                      />
                      <span className="truncate">{opt.Name}</span>
                    </label>
                  );
                })}
              </div>
              <Button type="submit" size="sm" className="w-full">{t('保存分组')}</Button>
            </form>
          </CardContent>
        </Card>

        {/* Trust Level & Status Card */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle>{t('信任等级与账号状态')}</CardTitle>
            <CardDescription>{t('TL4 仅手动授予；TL0–TL3 由定时任务根据活跃度计算。')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <form
              className="flex items-end gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                adminPost(`/admin/users/${u.id}/trust`, { trust_level: trustLevel }, csrf);
              }}
            >
              <div className="flex-1 space-y-1.5">
                <Label>{t('当前等级')}</Label>
                <NativeSelect value={trustLevel} onChange={(e) => setTrustLevel(e.target.value)}>
                  <option value="0">{t('TL0 新用户')}</option>
                  <option value="1">{t('TL1 基础')}</option>
                  <option value="2">{t('TL2 成员')}</option>
                  <option value="3">{t('TL3 常驻')}</option>
                  <option value="4">{t('TL4 领袖（手动）')}</option>
                </NativeSelect>
              </div>
              <Button type="submit" size="sm">{t('保存等级')}</Button>
            </form>

            <div className="rounded-lg border border-border p-3.5 space-y-2.5">
              <div className="text-xs font-medium text-muted-foreground">{t('账号状态操作')}</div>
              <div className="flex flex-wrap gap-2">
                {u.status !== 'active' && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => adminPost(`/admin/users/${u.id}/status`, { status: 'active' }, csrf)}
                  >
                    {t('通过/启用')}
                  </Button>
                )}
                {u.status === 'active' && (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={async () => {
                        if (await confirm(t('确认禁言该用户？'))) {
                          adminPost(`/admin/users/${u.id}/status`, { status: 'suspended' }, csrf);
                        }
                      }}
                    >
                      {t('禁言')}
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={async () => {
                        if (await confirm(t('确认封禁该用户？'))) {
                          adminPost(`/admin/users/${u.id}/status`, { status: 'banned' }, csrf);
                        }
                      }}
                    >
                      {t('封禁')}
                    </Button>
                  </>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
