import React, { useState } from 'react';
import { Edit3, Layers, Trash2 } from 'lucide-react';
import { useAdmin } from '@/lib/admin-context';
import { adminPost, formatMoney } from '@/lib/utils';
import { EmptyState, PageHeader } from '@/components/shared/AdminPrimitives';
import { useConfirm } from '@/components/shared/ConfirmProvider';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet';

interface AdSlot {
  ID: string;
  Key: string;
  Name: string;
  Description: string;
  Size: string;
  Height: number;
  Sort: number;
  MaxText: number;
  MaxImage: number;
  PriceText: number;
  PriceImage: number;
  Enabled: boolean;
  SellEnabled: boolean;
}

interface AdsSlotsProps {
  Slots: AdSlot[];
  Editing?: AdSlot | null;
  Saved: boolean;
  Error: string;
}

export default function AdsSlotsPage() {
  const { page, csrf, t } = useAdmin<AdsSlotsProps>();
  const confirm = useConfirm();
  const slots = page.Slots || [];

  const [editing, setEditing] = useState<AdSlot | null>(page.Editing || null);
  const [open, setOpen] = useState(Boolean(page.Editing));
  const [name, setName] = useState(editing?.Name || '');
  const [desc, setDesc] = useState(editing?.Description || '');
  const [height, setHeight] = useState(String(editing?.Height || 0));
  const [sort, setSort] = useState(String(editing?.Sort || 0));
  const [maxText, setMaxText] = useState(String(editing?.MaxText || 0));
  const [maxImage, setMaxImage] = useState(String(editing?.MaxImage || 0));
  const [priceText, setPriceText] = useState(editing ? (editing.PriceText / 100).toFixed(2) : '0.00');
  const [priceImage, setPriceImage] = useState(editing ? (editing.PriceImage / 100).toFixed(2) : '0.00');
  const [enabled, setEnabled] = useState(Boolean(editing?.Enabled));
  const [sellEnabled, setSellEnabled] = useState(Boolean(editing?.SellEnabled));

  const openEdit = (s: AdSlot) => {
    setEditing(s);
    setName(s.Name);
    setDesc(s.Description || '');
    setHeight(String(s.Height || 0));
    setSort(String(s.Sort || 0));
    setMaxText(String(s.MaxText || 0));
    setMaxImage(String(s.MaxImage || 0));
    setPriceText((s.PriceText / 100).toFixed(2));
    setPriceImage((s.PriceImage / 100).toFixed(2));
    setEnabled(s.Enabled);
    setSellEnabled(s.SellEnabled);
    setOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    adminPost(
      '/admin/ads/slots/save',
      {
        key: editing.Key,
        name,
        description: desc,
        height,
        sort,
        max_text: maxText,
        max_image: maxImage,
        price_text: priceText,
        price_image: priceImage,
        enabled: enabled ? '1' : '',
        sell_enabled: sellEnabled ? '1' : '',
      },
      csrf,
      { onSuccess: () => setOpen(false) },
    );
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('广告位管理')}
        description={t('管理广告位是否展示、是否开放销售、文字/图片广告数量与 USD 月价。')}
      />

      {page.Saved && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-200">
          {t('广告位设置已保存。')}
        </div>
      )}
      {page.Error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200">
          {t(page.Error)}
        </div>
      )}

      {slots.length === 0 ? (
        <Card><EmptyState icon={<Layers className="h-5 w-5" />} title={t('还没有广告位。')} /></Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {slots.map((s) => (
            <Card key={s.ID}>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-foreground">{s.Name}</h3>
                      <Badge variant="outline" className="font-mono">{s.Key}</Badge>
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground tabular-nums">
                      {s.Size} · {t('文字')} {s.MaxText} ({formatMoney(s.PriceText, 'USD')}) · {t('图片')} {s.MaxImage} ({formatMoney(s.PriceImage, 'USD')})
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(s)}>
                      <Edit3 className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-destructive hover:text-destructive"
                      onClick={async () => {
                        if (await confirm(t('确认删除该广告位？已有广告的广告位不能删除。'))) {
                          adminPost('/admin/ads/slots/action', { key: s.Key, action: 'delete' }, csrf);
                        }
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-border pt-3 text-xs">
                  <div className="flex items-center gap-2">
                    <Badge variant={s.Enabled ? 'success' : 'secondary'} dot>{s.Enabled ? t('展示中') : t('已隐藏')}</Badge>
                    <Badge variant={s.SellEnabled ? 'info' : 'secondary'}>{s.SellEnabled ? t('销售中') : t('已下架')}</Badge>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7 text-xs"
                      onClick={() => adminPost('/admin/ads/slots/action', { key: s.Key, action: 'toggle_visible' }, csrf)}
                    >
                      {s.Enabled ? t('隐藏') : t('显示')}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7 text-xs"
                      onClick={() => adminPost('/admin/ads/slots/action', { key: s.Key, action: 'toggle_sell' }, csrf)}
                    >
                      {s.SellEnabled ? t('下架销售') : t('开放销售')}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>{t('编辑广告位')}</SheetTitle>
            <SheetDescription>{t('广告位 Key 与前端渲染位置绑定，不可修改。')}</SheetDescription>
          </SheetHeader>
          <form id="slot-form" onSubmit={handleSave} className="-mx-6 px-6 py-1 min-h-0 flex-1 overflow-y-auto admin-scroll space-y-3.5">
            <div className="space-y-1.5"><Label>{t('名称')}</Label><Input value={name} onChange={(e) => setName(e.target.value)} required /></div>
            <div className="space-y-1.5"><Label>{t('描述')}</Label><Input value={desc} onChange={(e) => setDesc(e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label>{t('高度')}</Label><Input type="number" min="0" value={height} onChange={(e) => setHeight(e.target.value)} /></div>
              <div className="space-y-1.5"><Label>{t('排序')}</Label><Input type="number" value={sort} onChange={(e) => setSort(e.target.value)} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label>{t('文字广告数量')}</Label><Input type="number" min="0" max="10" value={maxText} onChange={(e) => setMaxText(e.target.value)} /></div>
              <div className="space-y-1.5"><Label>{t('图片广告数量')}</Label><Input type="number" min="0" max="10" value={maxImage} onChange={(e) => setMaxImage(e.target.value)} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label>{t('文字月价（USD）')}</Label><Input type="number" min="0" step="0.01" value={priceText} onChange={(e) => setPriceText(e.target.value)} /></div>
              <div className="space-y-1.5"><Label>{t('图片月价（USD）')}</Label><Input type="number" min="0" step="0.01" value={priceImage} onChange={(e) => setPriceImage(e.target.value)} /></div>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <Label>{t('在前台展示该广告位')}</Label>
              <Switch checked={enabled} onCheckedChange={setEnabled} />
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <Label>{t('开放自助购买')}</Label>
              <Switch checked={sellEnabled} onCheckedChange={setSellEnabled} />
            </div>
          </form>
          <SheetFooter>
            <Button variant="outline" type="button" onClick={() => setOpen(false)}>{t('取消')}</Button>
            <Button type="submit" form="slot-form">{t('保存修改')}</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
