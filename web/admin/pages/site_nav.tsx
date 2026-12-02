import React, { useState } from 'react';
import { Edit3, Navigation, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useAdmin } from '@/lib/admin-context';
import { adminPost, cn } from '@/lib/utils';
import { EmptyState, PageHeader } from '@/components/shared/AdminPrimitives';
import { useConfirm } from '@/components/shared/ConfirmProvider';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet';

interface NavRow {
  ID: string;
  Location: string;
  Label: string;
  URL: string;
  Section: string;
  Permission: string;
  Sort: number;
  Enabled: boolean;
  External?: boolean;
}

interface NavGroup {
  Name: string;
  Items: NavRow[];
}

interface SiteNavProps {
  Location: string;
  Items: NavRow[];
  Groups?: NavGroup[];
  Sections?: string[];
  Editing?: NavRow | null;
  Error: string;
}

export default function SiteNavPage() {
  const { page, csrf, t } = useAdmin<SiteNavProps>();
  const confirm = useConfirm();
  const isFooter = page.Location === 'footer';

  const [sheetOpen, setSheetOpen] = useState(Boolean(page.Editing));
  const [editing, setEditing] = useState<NavRow | null>(page.Editing || null);
  const [label, setLabel] = useState(editing?.Label || '');
  const [url, setUrl] = useState(editing?.URL || '');
  const [section, setSection] = useState(editing?.Section || '');
  const [permission, setPermission] = useState(editing?.Permission || '');
  const [sort, setSort] = useState(String(editing?.Sort ?? 0));
  const [enabled, setEnabled] = useState(editing ? editing.Enabled : true);

  const openCreate = () => {
    setEditing(null);
    setLabel('');
    setUrl('');
    setSection('');
    setPermission('');
    setSort('0');
    setEnabled(true);
    setSheetOpen(true);
  };

  const openEdit = (item: NavRow) => {
    setEditing(item);
    setLabel(item.Label);
    setUrl(item.URL);
    setSection(item.Section || '');
    setPermission(item.Permission || '');
    setSort(String(item.Sort || 0));
    setEnabled(item.Enabled);
    setSheetOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    adminPost(
      '/admin/nav/action',
      {
        action: editing ? 'update' : 'create',
        id: editing?.ID,
        location: page.Location || 'header',
        label,
        url,
        section: isFooter ? section : undefined,
        permission,
        sort,
        enabled: enabled ? '1' : '',
      },
      csrf,
      { onSuccess: () => setSheetOpen(false) },
    );
  };

  const renderRow = (item: NavRow) => (
    <div key={item.ID} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className={cn('text-[13px] font-medium', !item.Enabled && 'line-through text-muted-foreground')}>
            {item.Label}
          </span>
          {item.Permission && <Badge variant="outline" className="font-mono">{item.Permission}</Badge>}
          {!item.Enabled && <Badge variant="secondary">{t('已停用')}</Badge>}
        </div>
        <div className="mt-0.5 font-mono text-xs text-muted-foreground truncate">{item.URL}</div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <span className="text-xs text-muted-foreground tabular-nums">#{item.Sort}</span>
        <Switch
          checked={item.Enabled}
          onCheckedChange={() => adminPost('/admin/nav/action', { action: 'toggle', id: item.ID }, csrf)}
        />
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(item)}>
          <Edit3 className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-destructive hover:text-destructive"
          onClick={async () => {
            if (await confirm(t('确认删除？'))) {
              adminPost('/admin/nav/action', { action: 'delete', id: item.ID }, csrf);
            }
          }}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title={isFooter ? t('页脚导航') : t('页眉导航')}
        description={
          isFooter
            ? t('按分组显示在网站页脚；同一分组的链接会显示在同一列。')
            : t('显示在网站顶部，顺序按排序数字从小到大。')
        }
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => adminPost('/admin/nav/action', { action: 'restore', location: page.Location || 'header' }, csrf)}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t('恢复默认导航')}
            </Button>
            <Button size="sm" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              {t('添加导航项')}
            </Button>
          </>
        }
      />

      {page.Error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200">
          {t(page.Error)}
        </div>
      )}

      {isFooter ? (
        (page.Groups || []).length === 0 ? (
          <Card><EmptyState icon={<Navigation className="h-5 w-5" />} title={t('还没有页脚导航。')} /></Card>
        ) : (
          <div className="space-y-4">
            {(page.Groups || []).map((g) => (
              <Card key={g.Name} className="overflow-hidden">
                <CardHeader className="border-b border-border py-3 flex flex-row items-center justify-between">
                  <CardTitle>{g.Name}</CardTitle>
                  <Badge variant="secondary">{g.Items.length} {t('个链接')}</Badge>
                </CardHeader>
                <div className="divide-y divide-border">{g.Items.map(renderRow)}</div>
              </Card>
            ))}
          </div>
        )
      ) : (
        <Card className="overflow-hidden">
          {(page.Items || []).length === 0 ? (
            <EmptyState icon={<Navigation className="h-5 w-5" />} title={t('还没有页眉导航。')} description={t('添加后会替换前台内置导航。')} />
          ) : (
            <div className="divide-y divide-border">{(page.Items || []).map(renderRow)}</div>
          )}
        </Card>
      )}

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>{editing ? t('编辑导航项') : t('添加导航项')}</SheetTitle>
            <SheetDescription>{t('填写名称与链接即可，权限与分组属于可选高级设置。')}</SheetDescription>
          </SheetHeader>
          <form id="nav-form" onSubmit={handleSubmit} className="-mx-6 px-6 py-1 min-h-0 flex-1 overflow-y-auto admin-scroll space-y-4">
            <div className="space-y-1.5">
              <Label>{t('名称')}</Label>
              <Input value={label} onChange={(e) => setLabel(e.target.value)} placeholder={t('例如：关于我们')} required />
            </div>
            <div className="space-y-1.5">
              <Label>{t('链接')}</Label>
              <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="/about" className="font-mono text-xs" required />
            </div>
            {isFooter && (
              <div className="space-y-1.5">
                <Label>{t('页脚分组')}</Label>
                <Input value={section} onChange={(e) => setSection(e.target.value)} placeholder={t('例如：社区、资源')} />
              </div>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>{t('排序')}</Label>
                <Input type="number" value={sort} onChange={(e) => setSort(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>{t('需要权限（可选）')}</Label>
                <Input value={permission} onChange={(e) => setPermission(e.target.value)} placeholder="topic.create" className="font-mono text-xs" />
              </div>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <Label>{t('启用该项')}</Label>
              <Switch checked={enabled} onCheckedChange={setEnabled} />
            </div>
          </form>
          <SheetFooter>
            <Button variant="outline" type="button" onClick={() => setSheetOpen(false)}>{t('取消')}</Button>
            <Button type="submit" form="nav-form">{editing ? t('保存修改') : t('添加')}</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
