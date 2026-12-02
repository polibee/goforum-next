import React, { useState } from 'react';
import { Plus, Tag as TagIcon, Trash2 } from 'lucide-react';
import { useAdmin } from '@/lib/admin-context';
import { adminPost, adminVisit } from '@/lib/utils';
import { EmptyState, PageHeader, Pagination } from '@/components/shared/AdminPrimitives';
import { useConfirm } from '@/components/shared/ConfirmProvider';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet';

interface TagRow {
  ID: string;
  Name: string;
  Slug: string;
  Color: string;
  TopicCount: number;
}

interface TagsProps {
  Rows: TagRow[];
  Total: number;
  Page: number;
  TotalPages: number;
  Error: string;
}

export default function TagsPage() {
  const { page, csrf, t } = useAdmin<TagsProps>();
  const confirm = useConfirm();
  const rows = page.Rows || [];

  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [color, setColor] = useState('#0ea5e9');
  const [description, setDescription] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    adminPost('/admin/tags', { name, slug, color, description }, csrf, {
      onSuccess: () => {
        setOpen(false);
        setName('');
        setSlug('');
        setDescription('');
      },
    });
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('标签管理')}
        description={t('标签用于跨板块组织内容。')}
        actions={
          <>
            <Badge variant="secondary" className="h-7 px-2.5 text-xs tabular-nums">
              {page.Total} {t('个标签')}
            </Badge>
            <Button size="sm" onClick={() => setOpen(true)}>
              <Plus className="h-4 w-4" />
              {t('新建标签')}
            </Button>
          </>
        }
      />

      {page.Error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200">
          {t(page.Error)}
        </div>
      )}

      {rows.length === 0 ? (
        <Card>
          <EmptyState icon={<TagIcon className="h-5 w-5" />} title={t('还没有标签')} />
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((tag) => (
            <Card key={tag.ID} className="flex items-center justify-between gap-3 p-3.5">
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-semibold text-white"
                  style={{ backgroundColor: tag.Color || '#0ea5e9' }}
                >
                  #
                </span>
                <div className="min-w-0">
                  <div className="text-[13px] font-medium text-foreground truncate">#{tag.Name}</div>
                  <div className="text-xs text-muted-foreground truncate">
                    <span className="font-mono">{tag.Slug}</span> · {tag.TopicCount} {t('主题')}
                  </div>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-muted-foreground hover:text-destructive shrink-0"
                onClick={async () => {
                  if (await confirm(t('确认删除该标签？'))) {
                    adminPost(`/admin/tags/${tag.ID}/delete`, {}, csrf);
                  }
                }}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </Card>
          ))}
        </div>
      )}

      {page.TotalPages > 1 && (
        <Card className="overflow-hidden">
          <Pagination
            page={page.Page}
            totalPages={page.TotalPages}
            total={page.Total}
            onPageChange={(p) => adminVisit('/admin/tags', { page: p })}
          />
        </Card>
      )}

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>{t('新建标签')}</SheetTitle>
            <SheetDescription>{t('创建跨板块主题标签。')}</SheetDescription>
          </SheetHeader>
          <form id="tag-form" onSubmit={handleCreate} className="-mx-6 px-6 py-1 min-h-0 flex-1 overflow-y-auto admin-scroll space-y-4">
            <div className="space-y-1.5">
              <Label>{t('名称')}</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label>Slug</Label>
              <Input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="golang" />
            </div>
            <div className="space-y-1.5">
              <Label>{t('颜色')}</Label>
              <Input value={color} onChange={(e) => setColor(e.target.value)} placeholder="#0ea5e9" />
            </div>
            <div className="space-y-1.5">
              <Label>{t('描述')}</Label>
              <Input value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
          </form>
          <SheetFooter>
            <Button variant="outline" type="button" onClick={() => setOpen(false)}>{t('取消')}</Button>
            <Button type="submit" form="tag-form">{t('新建标签')}</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
