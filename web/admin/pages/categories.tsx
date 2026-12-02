import React, { useState } from 'react';
import { Edit3, FolderKanban, Plus, Trash2 } from 'lucide-react';
import { useAdmin } from '@/lib/admin-context';
import { adminPost } from '@/lib/utils';
import { EmptyState, PageHeader } from '@/components/shared/AdminPrimitives';
import { useConfirm } from '@/components/shared/ConfirmProvider';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { NativeSelect } from '@/components/ui/native-select';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet';

interface CategoryRow {
  ID: string;
  Name: string;
  Slug: string;
  Color: string;
  Description: string;
  Position: number;
  Visibility: string;
  RequireApproval: boolean;
  TopicCount: number;
}

interface CategoriesProps {
  Rows: CategoryRow[];
  Error: string;
}

export default function CategoriesPage() {
  const { page, csrf, t } = useAdmin<CategoriesProps>();
  const confirm = useConfirm();
  const rows = page.Rows || [];

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<CategoryRow | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [color, setColor] = useState('#2563eb');
  const [position, setPosition] = useState('0');
  const [visibility, setVisibility] = useState('public');
  const [description, setDescription] = useState('');
  const [requireApproval, setRequireApproval] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setSlug('');
    setColor('#2563eb');
    setPosition('0');
    setVisibility('public');
    setDescription('');
    setRequireApproval(false);
    setSheetOpen(true);
  };

  const openEdit = (c: CategoryRow) => {
    setEditing(c);
    setName(c.Name);
    setSlug(c.Slug);
    setColor(c.Color || '#2563eb');
    setPosition(String(c.Position || 0));
    setVisibility(c.Visibility || 'public');
    setDescription(c.Description || '');
    setRequireApproval(Boolean(c.RequireApproval));
    setSheetOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const url = editing ? `/admin/categories/${editing.ID}` : '/admin/categories';
    adminPost(
      url,
      {
        name,
        slug: editing ? undefined : slug,
        color,
        position,
        visibility,
        description,
        require_approval: requireApproval ? '1' : '',
      },
      csrf,
      { onSuccess: () => setSheetOpen(false) },
    );
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('板块管理')}
        description={t('板块决定内容归属与发帖规则。')}
        actions={
          <Button size="sm" onClick={openCreate}>
            <Plus className="h-4 w-4" />
            {t('新建板块')}
          </Button>
        }
      />

      {page.Error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200">
          {t(page.Error)}
        </div>
      )}

      <Card className="overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('名称')}</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>{t('可见性')}</TableHead>
              <TableHead>{t('主题数')}</TableHead>
              <TableHead>{t('排序')}</TableHead>
              <TableHead className="text-right">{t('操作')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6}>
                  <EmptyState icon={<FolderKanban className="h-5 w-5" />} title={t('还没有板块')} />
                </TableCell>
              </TableRow>
            ) : (
              rows.map((c) => (
                <TableRow key={c.ID}>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <span
                        className="h-3 w-3 rounded-full shrink-0"
                        style={{ backgroundColor: c.Color || '#2563eb' }}
                      />
                      <div>
                        <div className="flex items-center gap-1.5 font-medium text-foreground">
                          <span>{c.Name}</span>
                          {c.RequireApproval && <Badge variant="warning">{t('发帖需审核')}</Badge>}
                        </div>
                        {c.Description && <p className="text-xs text-muted-foreground">{c.Description}</p>}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">/c/{c.Slug}</TableCell>
                  <TableCell>
                    <Badge variant={c.Visibility === 'public' ? 'success' : 'secondary'}>
                      {c.Visibility === 'public' ? t('公开') : t('不列出')}
                    </Badge>
                  </TableCell>
                  <TableCell className="tabular-nums">{c.TopicCount}</TableCell>
                  <TableCell className="tabular-nums text-xs text-muted-foreground">{c.Position}</TableCell>
                  <TableCell className="text-right whitespace-nowrap space-x-1">
                    <Button variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={() => openEdit(c)}>
                      <Edit3 className="h-3.5 w-3.5" /> {t('编辑')}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-destructive hover:text-destructive"
                      onClick={async () => {
                        if (await confirm(t('确认删除该板块？'))) {
                          adminPost(`/admin/categories/${c.ID}/delete`, {}, csrf);
                        }
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>{editing ? t('编辑板块') : t('新建板块')}</SheetTitle>
            <SheetDescription>{t('配置板块名称、颜色、排序与可见性规则。')}</SheetDescription>
          </SheetHeader>
          <form id="cat-form" onSubmit={handleSubmit} className="-mx-6 px-6 py-1 min-h-0 flex-1 overflow-y-auto admin-scroll space-y-4">
            <div className="space-y-1.5">
              <Label>{t('名称')}</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            {!editing && (
              <div className="space-y-1.5">
                <Label>Slug</Label>
                <Input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="tech" />
              </div>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>{t('颜色')}</Label>
                <Input value={color} onChange={(e) => setColor(e.target.value)} placeholder="#2563eb" />
              </div>
              <div className="space-y-1.5">
                <Label>{t('排序')}</Label>
                <Input type="number" value={position} onChange={(e) => setPosition(e.target.value)} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>{t('可见性')}</Label>
              <NativeSelect value={visibility} onChange={(e) => setVisibility(e.target.value)}>
                <option value="public">{t('公开')}</option>
                <option value="unlisted">{t('不列出')}</option>
              </NativeSelect>
            </div>
            <div className="space-y-1.5">
              <Label>{t('描述')}</Label>
              <Input value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <Label>{t('发帖需审核')}</Label>
              <Switch checked={requireApproval} onCheckedChange={setRequireApproval} />
            </div>
          </form>
          <SheetFooter>
            <Button variant="outline" type="button" onClick={() => setSheetOpen(false)}>{t('取消')}</Button>
            <Button type="submit" form="cat-form">{editing ? t('保存') : t('新建板块')}</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
