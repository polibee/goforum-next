import React, { useState } from 'react';
import { Edit3, Plus, Shield, Trash2 } from 'lucide-react';
import { useAdmin } from '@/lib/admin-context';
import { adminPost } from '@/lib/utils';
import { EmptyState, PageHeader } from '@/components/shared/AdminPrimitives';
import { useConfirm } from '@/components/shared/ConfirmProvider';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet';

interface GroupItem {
  id: string;
  name: string;
  slug: string;
  color: string;
  priority: number;
  is_default: boolean;
  permissions: string[];
}

interface PermItem {
  Key: string;
  Label: string;
}

interface GroupsProps {
  Groups: GroupItem[];
  Perms: PermItem[];
  Error: string;
}

export default function GroupsPage() {
  const { page, csrf, t } = useAdmin<GroupsProps>();
  const confirm = useConfirm();
  const groups = page.Groups || [];
  const perms = page.Perms || [];

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<GroupItem | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [color, setColor] = useState('#2563eb');
  const [priority, setPriority] = useState('0');
  const [selectedPerms, setSelectedPerms] = useState<string[]>([]);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setSlug('');
    setColor('#2563eb');
    setPriority('0');
    setSelectedPerms([]);
    setSheetOpen(true);
  };

  const openEdit = (g: GroupItem) => {
    setEditing(g);
    setName(g.name);
    setSlug(g.slug);
    setColor(g.color || '#2563eb');
    setPriority(String(g.priority || 0));
    setSelectedPerms(g.permissions || []);
    setSheetOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const url = editing ? `/admin/groups/${editing.id}` : '/admin/groups';
    adminPost(
      url,
      {
        name,
        slug: editing ? undefined : slug,
        color,
        priority,
        perms: selectedPerms,
      },
      csrf,
      { onSuccess: () => setSheetOpen(false) },
    );
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('用户组与权限')}
        description={t('用户组权限取并集；未加入任何组的用户使用默认权限。')}
        actions={
          <Button size="sm" onClick={openCreate}>
            <Plus className="h-4 w-4" />
            {t('新建用户组')}
          </Button>
        }
      />

      {page.Error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200">
          {t(page.Error)}
        </div>
      )}

      {groups.length === 0 ? (
        <Card>
          <EmptyState icon={<Shield className="h-5 w-5" />} title={t('还没有用户组')} />
        </Card>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {groups.map((g) => (
            <Card key={g.id}>
              <CardContent className="flex items-center justify-between gap-3 p-4">
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="h-3 w-3 rounded-full shrink-0"
                    style={{ backgroundColor: g.color || '#2563eb' }}
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-sm font-semibold text-foreground">{g.name}</span>
                      {g.is_default && <Badge variant="info">{t('默认组')}</Badge>}
                      <Badge variant="outline" className="font-mono">{g.slug}</Badge>
                    </div>
                    <div className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                      {(g.permissions || []).length} {t('个权限')} · {t('优先级')} {g.priority}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => openEdit(g)}>
                    <Edit3 className="h-3.5 w-3.5" />
                    {t('编辑')}
                  </Button>
                  {!g.is_default && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-destructive hover:text-destructive"
                      onClick={async () => {
                        if (await confirm(t('确认删除该用户组？'))) {
                          adminPost(`/admin/groups/${g.id}/delete`, {}, csrf);
                        }
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="sm:max-w-[580px]">
          <SheetHeader>
            <SheetTitle>{editing ? t('编辑用户组') : t('新建用户组')}</SheetTitle>
            <SheetDescription>{t('配置用户组名称、优先级与权限集合。')}</SheetDescription>
          </SheetHeader>
          <form id="group-form" onSubmit={handleSubmit} className="-mx-6 px-6 py-1 min-h-0 flex-1 overflow-y-auto admin-scroll space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>{t('名称')}</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              {!editing && (
                <div className="space-y-1.5">
                  <Label>Slug</Label>
                  <Input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="moderators" />
                </div>
              )}
              <div className="space-y-1.5">
                <Label>{t('颜色')}</Label>
                <Input value={color} onChange={(e) => setColor(e.target.value)} placeholder="#2563eb" />
              </div>
              <div className="space-y-1.5">
                <Label>{t('优先级')}</Label>
                <Input type="number" value={priority} onChange={(e) => setPriority(e.target.value)} />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>{t('权限')} ({selectedPerms.length}/{perms.length})</Label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="text-xs text-muted-foreground hover:text-foreground"
                    onClick={() => setSelectedPerms(perms.map((p) => p.Key))}
                  >
                    {t('全选')}
                  </button>
                  <button
                    type="button"
                    className="text-xs text-muted-foreground hover:text-foreground"
                    onClick={() => setSelectedPerms([])}
                  >
                    {t('清空')}
                  </button>
                </div>
              </div>
              <div className="grid gap-2 rounded-lg border border-border p-3 sm:grid-cols-2 max-h-80 overflow-y-auto">
                {perms.map((p) => {
                  const checked = selectedPerms.includes(p.Key);
                  return (
                    <label key={p.Key} className="flex items-center gap-2 text-xs cursor-pointer py-0.5" title={p.Key}>
                      <Checkbox
                        checked={checked}
                        onCheckedChange={(v) =>
                          setSelectedPerms((prev) => (v ? [...prev, p.Key] : prev.filter((x) => x !== p.Key)))
                        }
                      />
                      <span className="truncate">{t(p.Label)}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </form>
          <SheetFooter>
            <Button variant="outline" type="button" onClick={() => setSheetOpen(false)}>{t('取消')}</Button>
            <Button type="submit" form="group-form">{editing ? t('保存') : t('新建用户组')}</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
