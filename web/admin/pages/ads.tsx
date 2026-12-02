import React, { useState } from 'react';
import { Edit3, Megaphone, Plus, Trash2 } from 'lucide-react';
import { useAdmin } from '@/lib/admin-context';
import { adminPost, adminVisit, cn, formatDate, formatMoney } from '@/lib/utils';
import { EmptyState, PageHeader, Pagination } from '@/components/shared/AdminPrimitives';
import { useConfirm } from '@/components/shared/ConfirmProvider';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet';

interface AdItem {
  ID: string;
  Title: string;
  Status: string;
  StatusLabel: string;
  UserID?: string;
  Slot: string;
  SlotLabel: string;
  Format: string;
  FormatLabel: string;
  Text: string;
  ImageURL: string;
  HTML: string;
  URL: string;
  Height: number;
  Priority: number;
  Months: number;
  Price: number;
  ClickCount: number;
  ReviewNote: string;
  StartAt?: string | null;
  EndAt?: string | null;
}

interface SlotItem {
  Key: string;
  Name: string;
}

interface AdsProps {
  Ads: AdItem[];
  Slots: SlotItem[];
  Status: string;
  Slot: string;
  Page: number;
  TotalPages: number;
  Editing?: AdItem | null;
  Error: string;
}

const STATUS_TABS = [
  { key: '', label: '全部' },
  { key: 'pending_payment', label: '支付中' },
  { key: 'pending_review', label: '待审核' },
  { key: 'active', label: '投放中' },
  { key: 'paused', label: '已下架' },
  { key: 'banned', label: '已封禁' },
  { key: 'rejected', label: '已拒绝' },
];

export default function AdsPage() {
  const { page, csrf, t } = useAdmin<AdsProps>();
  const confirm = useConfirm();
  const ads = page.Ads || [];
  const slots = page.Slots || [];

  const [sheetOpen, setSheetOpen] = useState(Boolean(page.Editing));
  const [editing, setEditing] = useState<AdItem | null>(page.Editing || null);
  const [slot, setSlot] = useState(editing?.Slot || slots[0]?.Key || '');
  const [format, setFormat] = useState(editing?.Format || 'text');
  const [title, setTitle] = useState(editing?.Title || '');
  const [text, setText] = useState(editing?.Text || '');
  const [imageUrl, setImageUrl] = useState(editing?.ImageURL || '');
  const [html, setHtml] = useState(editing?.HTML || '');
  const [url, setUrl] = useState(editing?.URL || '');
  const [height, setHeight] = useState(String(editing?.Height || 90));
  const [priority, setPriority] = useState(String(editing?.Priority || 0));
  const [months, setMonths] = useState(String(editing?.Months || 1));
  const [startAt, setStartAt] = useState(editing?.StartAt ? editing.StartAt.slice(0, 10) : '');
  const [endAt, setEndAt] = useState(editing?.EndAt ? editing.EndAt.slice(0, 10) : '');
  const [status, setStatus] = useState(editing?.Status || 'active');
  const [note, setNote] = useState(editing?.ReviewNote || '');

  const openCreate = () => {
    setEditing(null);
    setSlot(slots[0]?.Key || '');
    setFormat('text');
    setTitle('');
    setText('');
    setImageUrl('');
    setHtml('');
    setUrl('');
    setHeight('90');
    setPriority('0');
    setMonths('1');
    setStartAt('');
    setEndAt('');
    setStatus('active');
    setNote('');
    setSheetOpen(true);
  };

  const openEdit = (a: AdItem) => {
    setEditing(a);
    setSlot(a.Slot);
    setFormat(a.Format || 'text');
    setTitle(a.Title);
    setText(a.Text || '');
    setImageUrl(a.ImageURL || '');
    setHtml(a.HTML || '');
    setUrl(a.URL || '');
    setHeight(String(a.Height || 90));
    setPriority(String(a.Priority || 0));
    setMonths(String(a.Months || 1));
    setStartAt(a.StartAt ? a.StartAt.slice(0, 10) : '');
    setEndAt(a.EndAt ? a.EndAt.slice(0, 10) : '');
    setStatus(a.Status || 'active');
    setNote(a.ReviewNote || '');
    setSheetOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    adminPost(
      '/admin/ads/save',
      {
        id: editing?.ID,
        slot,
        format,
        title,
        text,
        image_url: imageUrl,
        html,
        url,
        height,
        priority,
        months,
        start_at: startAt,
        end_at: endAt,
        status,
        note,
      },
      csrf,
      { onSuccess: () => setSheetOpen(false) },
    );
  };

  const runAction = (id: string, action: string) => {
    adminPost('/admin/ads/action', { id, action }, csrf);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('广告管理')}
        description={t('创建文字、图片或 HTML/JS 广告（兼容 AdSense），并按位置投放。')}
        actions={
          <Button size="sm" onClick={openCreate}>
            <Plus className="h-4 w-4" />
            {t('新建广告')}
          </Button>
        }
      />

      {page.Error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200">
          {t(page.Error)}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 overflow-x-auto">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => adminVisit('/admin/ads', { status: tab.key, slot: page.Slot })}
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

        <NativeSelect
          value={page.Slot || ''}
          onChange={(e) => adminVisit('/admin/ads', { status: page.Status, slot: e.target.value })}
          className="h-8 w-44 text-xs"
        >
          <option value="">{t('全部广告位')}</option>
          {slots.map((s) => (
            <option key={s.Key} value={s.Key}>{t(s.Name)}</option>
          ))}
        </NativeSelect>
      </div>

      <div className="space-y-3">
        {ads.length === 0 ? (
          <Card>
            <EmptyState
              icon={<Megaphone className="h-5 w-5" />}
              title={t('还没有广告。')}
              description={t('点击右上角新建广告，或等待用户自助购买。')}
            />
          </Card>
        ) : (
          ads.map((a) => (
            <Card key={a.ID}>
              <CardContent className="flex flex-wrap items-start justify-between gap-4 p-4">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-foreground">{a.Title}</h3>
                    <Badge
                      variant={
                        a.Status === 'active'
                          ? 'success'
                          : a.Status === 'pending_review'
                            ? 'warning'
                            : a.Status === 'banned'
                              ? 'destructive'
                              : 'secondary'
                      }
                      dot
                    >
                      {t(a.StatusLabel || a.Status)}
                    </Badge>
                    {a.UserID && <Badge variant="info">{t('自助')}</Badge>}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {t(a.SlotLabel)} · {t(a.FormatLabel)} · {formatDate(a.StartAt, false)} → {formatDate(a.EndAt, false)}
                  </div>
                  <div className="text-xs text-muted-foreground tabular-nums">
                    {a.ClickCount} {t('点击')} {a.Price ? `· ${formatMoney(a.Price, 'USD')}` : ''} · {t('优先级')} #{a.Priority}
                  </div>
                  {a.ReviewNote && <p className="text-xs text-amber-600 dark:text-amber-400">{a.ReviewNote}</p>}
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {a.Status === 'pending_review' && (
                    <>
                      <Button size="sm" className="h-7 text-xs" onClick={() => runAction(a.ID, 'approve')}>{t('通过')}</Button>
                      <Button size="sm" variant="outline" className="h-7 text-xs text-destructive" onClick={() => runAction(a.ID, 'reject')}>{t('拒绝')}</Button>
                    </>
                  )}
                  {a.Status === 'active' && (
                    <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => runAction(a.ID, 'pause')}>{t('下架')}</Button>
                  )}
                  {a.Status === 'paused' && (
                    <Button size="sm" className="h-7 text-xs" onClick={() => runAction(a.ID, 'activate')}>{t('恢复')}</Button>
                  )}
                  {a.Status !== 'banned' && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-7 text-xs text-destructive"
                      onClick={async () => {
                        if (await confirm(t('确认封禁该广告？'))) runAction(a.ID, 'ban');
                      }}
                    >
                      {t('封禁')}
                    </Button>
                  )}
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(a)}>
                    <Edit3 className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-destructive hover:text-destructive"
                    onClick={async () => {
                      if (await confirm(t('确认删除该广告？'))) runAction(a.ID, 'delete');
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {page.TotalPages > 1 && (
        <Card className="overflow-hidden">
          <Pagination
            page={page.Page}
            totalPages={page.TotalPages}
            onPageChange={(p) => adminVisit('/admin/ads', { status: page.Status, slot: page.Slot, page: p })}
          />
        </Card>
      )}

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="sm:max-w-[540px]">
          <SheetHeader>
            <SheetTitle>{editing ? t('编辑广告') : t('新建广告')}</SheetTitle>
            <SheetDescription>{t('HTML/JS 广告仅管理员可创建，通过独立 iframe 隔离运行。')}</SheetDescription>
          </SheetHeader>
          <form id="ad-form" onSubmit={handleSave} className="-mx-6 px-6 py-1 min-h-0 flex-1 overflow-y-auto admin-scroll space-y-3.5">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>{t('广告位')}</Label>
                <NativeSelect value={slot} onChange={(e) => setSlot(e.target.value)}>
                  {slots.map((s) => (
                    <option key={s.Key} value={s.Key}>{t(s.Name)}</option>
                  ))}
                </NativeSelect>
              </div>
              <div className="space-y-1.5">
                <Label>{t('格式')}</Label>
                <NativeSelect value={format} onChange={(e) => setFormat(e.target.value)}>
                  <option value="text">{t('文字')}</option>
                  <option value="image">{t('图片')}</option>
                  <option value="html">HTML / JS</option>
                </NativeSelect>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>{t('标题')}</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
            {format === 'text' && (
              <div className="space-y-1.5">
                <Label>{t('文案')}</Label>
                <Textarea rows={2} value={text} onChange={(e) => setText(e.target.value)} />
              </div>
            )}
            {format === 'image' && (
              <div className="space-y-1.5">
                <Label>{t('图片地址')}</Label>
                <Input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className="font-mono text-xs" placeholder="https://..." />
              </div>
            )}
            {format === 'html' && (
              <div className="space-y-1.5">
                <Label>{t('HTML / JS 代码')}</Label>
                <Textarea rows={5} value={html} onChange={(e) => setHtml(e.target.value)} className="font-mono text-xs" />
              </div>
            )}
            {format !== 'html' && (
              <div className="space-y-1.5">
                <Label>{t('跳转链接')}</Label>
                <Input value={url} onChange={(e) => setUrl(e.target.value)} className="font-mono text-xs" placeholder="https://..." />
              </div>
            )}
            <div className="grid gap-3 grid-cols-3">
              <div className="space-y-1.5"><Label>{t('高度')}</Label><Input type="number" value={height} onChange={(e) => setHeight(e.target.value)} /></div>
              <div className="space-y-1.5"><Label>{t('优先级')}</Label><Input type="number" value={priority} onChange={(e) => setPriority(e.target.value)} /></div>
              <div className="space-y-1.5"><Label>{t('月数')}</Label><Input type="number" value={months} onChange={(e) => setMonths(e.target.value)} /></div>
            </div>
            <div className="grid gap-3 grid-cols-2">
              <div className="space-y-1.5"><Label>{t('开始日期')}</Label><Input type="date" value={startAt} onChange={(e) => setStartAt(e.target.value)} /></div>
              <div className="space-y-1.5"><Label>{t('结束日期')}</Label><Input type="date" value={endAt} onChange={(e) => setEndAt(e.target.value)} /></div>
            </div>
            <div className="grid gap-3 grid-cols-2">
              <div className="space-y-1.5">
                <Label>{t('状态')}</Label>
                <NativeSelect value={status} onChange={(e) => setStatus(e.target.value)}>
                  <option value="active">{t('投放中')}</option>
                  <option value="pending_review">{t('待审核')}</option>
                  <option value="paused">{t('已下架')}</option>
                  <option value="banned">{t('已封禁')}</option>
                </NativeSelect>
              </div>
              <div className="space-y-1.5">
                <Label>{t('审核备注')}</Label>
                <Input value={note} onChange={(e) => setNote(e.target.value)} />
              </div>
            </div>
          </form>
          <SheetFooter>
            <Button variant="outline" type="button" onClick={() => setSheetOpen(false)}>{t('取消')}</Button>
            <Button type="submit" form="ad-form">{editing ? t('保存修改') : t('创建广告')}</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
