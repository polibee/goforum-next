import React, { useState } from 'react';
import { Columns3, Edit3, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useAdmin } from '@/lib/admin-context';
import { adminPost, adminVisit, cn } from '@/lib/utils';
import { EmptyState, PageHeader } from '@/components/shared/AdminPrimitives';
import { useConfirm } from '@/components/shared/ConfirmProvider';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { NativeSelect } from '@/components/ui/native-select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet';

interface WidgetRow {
  ID: string;
  Key: string;
  Title: string;
  Type: string;
  Body: string;
  Sort: number;
  Location: string;
  Enabled: boolean;
}

interface PresetItem {
  Key: string;
  Title: string;
  Description: string;
  Icon: string;
  Exists: boolean;
}

interface SiteSidebarProps {
  Widgets: WidgetRow[];
  Presets: PresetItem[];
  Location: string;
  HomeCount: number;
  TopicCount: number;
  AllCount: number;
  SelectedCount: number;
  Editing?: WidgetRow | null;
  EditingLinks?: { label: string; url: string }[];
  Error: string;
}

export default function SiteSidebarPage() {
  const { page, csrf, t } = useAdmin<SiteSidebarProps>();
  const confirm = useConfirm();
  const widgets = page.Widgets || [];
  const presets = page.Presets || [];

  const [presetOpen, setPresetOpen] = useState(false);
  const [editing, setEditing] = useState<WidgetRow | null>(page.Editing || null);
  const [editOpen, setEditOpen] = useState(Boolean(page.Editing));

  const [title, setTitle] = useState(editing?.Title || '');
  const [type, setType] = useState(editing?.Type || 'links');
  const [sort, setSort] = useState(String(editing?.Sort ?? 0));
  const [location, setLocation] = useState(editing?.Location || 'all');
  const [enabled, setEnabled] = useState(editing ? editing.Enabled : true);
  const [bodyText, setBodyText] = useState(editing?.Body || '');
  const [links, setLinks] = useState<{ label: string; url: string }[]>(page.EditingLinks || [{ label: '', url: '' }]);

  const openEdit = (w: WidgetRow) => {
    setEditing(w);
    setTitle(w.Title);
    setType(w.Type || 'links');
    setSort(String(w.Sort || 0));
    setLocation(w.Location || 'all');
    setEnabled(w.Enabled);
    setBodyText(w.Body || '');
    if (w.Type === 'links' && w.Body) {
      const parsed = w.Body.split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [l, u] = line.split('|');
          return { label: l || '', url: u || '' };
        });
      setLinks(parsed.length > 0 ? parsed : [{ label: '', url: '' }]);
    } else {
      setLinks([{ label: '', url: '' }]);
    }
    setEditOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (editing.Key) {
      adminPost(
        '/admin/sidebar/action',
        { action: 'update', id: editing.ID, title, sort, location, enabled: enabled ? '1' : '' },
        csrf,
        { onSuccess: () => setEditOpen(false) },
      );
      return;
    }
    adminPost(
      '/admin/sidebar/action',
      {
        action: 'update',
        id: editing.ID,
        title,
        type,
        sort,
        location,
        enabled: enabled ? '1' : '',
        body_text: type === 'text' ? bodyText : undefined,
        link_label: type === 'links' ? links.map((l) => l.label) : undefined,
        link_url: type === 'links' ? links.map((l) => l.url) : undefined,
      },
      csrf,
      { onSuccess: () => setEditOpen(false) },
    );
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('侧边栏卡片')}
        description={t('分别管理首页与内容页右侧的卡片；内置卡片可调整标题、排序与显示位置。')}
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => adminPost('/admin/sidebar/action', { action: 'restore' }, csrf)}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t('恢复内置卡片')}
            </Button>
            <Button size="sm" onClick={() => setPresetOpen(true)}>
              <Plus className="h-4 w-4" />
              {t('新增卡片')}
            </Button>
          </>
        }
      />

      {page.Error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200">
          {t(page.Error)}
        </div>
      )}

      <div className="inline-flex rounded-lg bg-muted p-0.5 text-xs">
        {[
          { key: '', label: t('全部卡片') },
          { key: 'home', label: t('首页侧边栏') },
          { key: 'topic', label: t('内容页侧边栏') },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
              onClick={() => adminVisit('/admin/sidebar', { location: tab.key })}
            className={cn(
              'rounded-md px-3 py-1.5 text-xs font-medium transition-all',
              (page.Location || '') === tab.key
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {widgets.length === 0 ? (
        <Card>
          <EmptyState icon={<Columns3 className="h-5 w-5" />} title={t('还没有侧边栏卡片。')} />
        </Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {widgets.map((w) => (
            <Card key={w.ID}>
              <CardContent className="flex items-center justify-between gap-3 p-4">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-sm font-semibold text-foreground">{w.Title}</span>
                    <Badge variant={w.Key ? 'info' : 'secondary'}>{w.Key ? t('内置') : t('自定义')}</Badge>
                    <Badge variant="outline">
                      {w.Location === 'home' ? t('仅首页') : w.Location === 'topic' ? t('仅内容页') : t('全部页面')}
                    </Badge>
                  </div>
                  <div className="text-xs text-muted-foreground tabular-nums">
                    {w.Type} · #{w.Sort}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <Switch
                    checked={w.Enabled}
                    onCheckedChange={() => adminPost('/admin/sidebar/action', { action: 'toggle', id: w.ID }, csrf)}
                  />
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(w)}>
                    <Edit3 className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-destructive hover:text-destructive"
                    onClick={async () => {
                      if (await confirm(t('确认删除这张卡片？'))) {
                        adminPost('/admin/sidebar/action', { action: 'delete', id: w.ID }, csrf);
                      }
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Preset Library Dialog */}
      <Dialog open={presetOpen} onOpenChange={setPresetOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{t('卡片库')}</DialogTitle>
            <DialogDescription>{t('选择内置卡片或自定义卡片，添加后可调整标题、排序与显示状态。')}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-2.5 sm:grid-cols-2 pt-2">
            {presets.map((pr) => (
              <button
                key={pr.Key}
                type="button"
                disabled={pr.Exists}
                onClick={() =>
                  adminPost('/admin/sidebar/action', { action: 'preset', preset: pr.Key }, csrf, {
                    onSuccess: () => setPresetOpen(false),
                  })
                }
                className={cn(
                  'flex items-start gap-3 rounded-lg border border-border p-3 text-left transition-colors',
                  pr.Exists ? 'opacity-50 cursor-not-allowed' : 'hover:bg-muted/50 hover:border-foreground/20',
                )}
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted text-sm">{pr.Icon}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-foreground">{t(pr.Title)}</span>
                    {pr.Exists && <Badge variant="secondary">{t('已添加')}</Badge>}
                  </div>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">{t(pr.Description)}</p>
                </div>
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Widget Sheet */}
      <Sheet open={editOpen} onOpenChange={setEditOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>{t('编辑卡片')}</SheetTitle>
            <SheetDescription>{t('调整标题、排序、显示位置与启用状态。')}</SheetDescription>
          </SheetHeader>
          <form id="widget-edit-form" onSubmit={handleSave} className="-mx-6 px-6 py-1 min-h-0 flex-1 overflow-y-auto admin-scroll space-y-4">
            <div className="space-y-1.5">
              <Label>{t('卡片标题')}</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>{t('排序')}</Label>
                <Input type="number" value={sort} onChange={(e) => setSort(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>{t('显示位置')}</Label>
                <NativeSelect value={location} onChange={(e) => setLocation(e.target.value)}>
                  <option value="all">{t('全部页面')}</option>
                  <option value="home">{t('仅首页')}</option>
                  <option value="topic">{t('仅内容页')}</option>
                </NativeSelect>
              </div>
            </div>

            {editing && !editing.Key && (
              <>
                <div className="space-y-1.5">
                  <Label>{t('卡片类型')}</Label>
                  <NativeSelect value={type} onChange={(e) => setType(e.target.value)}>
                    <option value="links">{t('链接列表')}</option>
                    <option value="text">{t('文本')}</option>
                  </NativeSelect>
                </div>
                {type === 'links' ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label>{t('链接')}</Label>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs"
                        onClick={() => setLinks((prev) => [...prev, { label: '', url: '' }])}
                      >
                        + {t('添加一行')}
                      </Button>
                    </div>
                    {links.map((row, idx) => (
                      <div key={idx} className="flex items-center gap-1.5">
                        <Input
                          value={row.label}
                          onChange={(e) =>
                            setLinks((prev) => prev.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x)))
                          }
                          placeholder={t('名称')}
                          className="h-8 text-xs"
                        />
                        <Input
                          value={row.url}
                          onChange={(e) =>
                            setLinks((prev) => prev.map((x, i) => (i === idx ? { ...x, url: e.target.value } : x)))
                          }
                          placeholder="/path"
                          className="h-8 font-mono text-xs"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 shrink-0"
                          onClick={() => setLinks((prev) => prev.filter((_, i) => i !== idx))}
                        >
                          ×
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <Label>{t('文本内容')}</Label>
                    <Textarea rows={4} value={bodyText} onChange={(e) => setBodyText(e.target.value)} />
                  </div>
                )}
              </>
            )}

            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <Label>{t('显示这张卡片')}</Label>
              <Switch checked={enabled} onCheckedChange={setEnabled} />
            </div>
          </form>
          <SheetFooter>
            <Button variant="outline" type="button" onClick={() => setEditOpen(false)}>{t('取消')}</Button>
            <Button type="submit" form="widget-edit-form">{t('保存修改')}</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
