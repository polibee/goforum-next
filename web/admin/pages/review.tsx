import React, { useState } from 'react';
import { CheckCircle2, Clock, ShieldAlert, UserCheck } from 'lucide-react';
import { useAdmin } from '@/lib/admin-context';
import { adminPost, adminVisit, cn, formatDate } from '@/lib/utils';
import { EmptyState, MetricCard, PageHeader, Pagination } from '@/components/shared/AdminPrimitives';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';

interface ReviewRow {
  Item: {
    ID: string;
    ItemType: string;
    Status: string;
    Priority: number;
    Decision?: string;
    Note?: string;
    CreatedAt: string;
  };
  TargetTitle: string;
  TargetAuthor: string;
  FlagCount: number;
  Flags?: { ReasonCode: string; ReasonText: string }[];
}

interface ReviewProps {
  Rows: ReviewRow[];
  Total: number;
  Status: string;
  Page: number;
  TotalPages: number;
  Stats: { Pending: number; Claimed: number; DecidedToday: number };
  Error: string;
}

function ReviewDecisionForm({ itemId, csrf, t }: { itemId: string; csrf: string; t: (s: string) => string }) {
  const [action, setAction] = useState('dismiss');
  const [duration, setDuration] = useState('');
  const [note, setNote] = useState('');

  return (
    <form
      className="mt-4 flex flex-wrap items-end gap-2 border-t border-border pt-3.5"
      onSubmit={(e) => {
        e.preventDefault();
        adminPost(`/admin/review/${itemId}/decide`, { action, duration, note }, csrf);
      }}
    >
      <div className="w-36">
        <NativeSelect value={action} onChange={(e) => setAction(e.target.value)} className="h-8 text-xs">
          <option value="dismiss">{t('驳回举报')}</option>
          <option value="hide">{t('隐藏内容')}</option>
          <option value="delete">{t('删除内容')}</option>
          <option value="restore">{t('恢复/通过')}</option>
          <option value="suspend">{t('禁言作者')}</option>
          <option value="ban">{t('封禁作者')}</option>
        </NativeSelect>
      </div>
      <div className="w-28">
        <NativeSelect value={duration} onChange={(e) => setDuration(e.target.value)} className="h-8 text-xs">
          <option value="">{t('永久')}</option>
          <option value="1d">{t('1 天')}</option>
          <option value="7d">{t('7 天')}</option>
          <option value="30d">{t('30 天')}</option>
        </NativeSelect>
      </div>
      <Input
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder={t('处理原因（可选）')}
        className="h-8 flex-1 min-w-[180px] text-xs"
      />
      <Button type="submit" size="sm" className="h-8">{t('提交')}</Button>
    </form>
  );
}

export default function ReviewPage() {
  const { page, csrf, t } = useAdmin<ReviewProps>();
  const rows = page.Rows || [];
  const stats = page.Stats || { Pending: 0, Claimed: 0, DecidedToday: 0 };

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('审核队列')}
        description={t('举报与新用户内容会进入队列，按优先级逐项处理。')}
        actions={
          <div className="inline-flex rounded-lg bg-muted p-0.5 text-xs">
            {[
              { key: '', label: '待处理' },
              { key: 'pending', label: '未领取' },
              { key: 'claimed', label: '已领取' },
              { key: 'decided', label: '已处理' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => adminVisit('/admin/review', { status: tab.key })}
                className={cn(
                  'rounded-md px-2.5 py-1 text-xs font-medium transition-all',
                  (page.Status || '') === tab.key
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {t(tab.label)}
              </button>
            ))}
          </div>
        }
      />

      {page.Error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200">
          {t(page.Error)}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <MetricCard label={t('待领取')} value={stats.Pending} icon={<Clock className="h-4 w-4 text-amber-500" />} />
        <MetricCard label={t('处理中')} value={stats.Claimed} icon={<UserCheck className="h-4 w-4 text-blue-500" />} />
        <MetricCard label={t('今日已处理')} value={stats.DecidedToday} icon={<CheckCircle2 className="h-4 w-4 text-emerald-500" />} />
      </div>

      <div className="space-y-3">
        {rows.length === 0 ? (
          <Card>
            <EmptyState
              icon={<ShieldAlert className="h-5 w-5" />}
              title={t('队列为空')}
              description={t('当前筛选条件下没有待审核项目。')}
            />
          </Card>
        ) : (
          rows.map((r) => (
            <Card key={r.Item.ID}>
              <CardContent className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline">
                        {r.Item.ItemType === 'topic' ? t('主题') : r.Item.ItemType === 'post' ? t('回复') : r.Item.ItemType}
                      </Badge>
                      <Badge
                        variant={r.Item.Status === 'pending' ? 'warning' : r.Item.Status === 'decided' ? 'success' : 'info'}
                        dot
                      >
                        {r.Item.Status === 'pending' ? t('待领取') : r.Item.Status === 'claimed' ? t('处理中') : t('已处理')}
                      </Badge>
                      <span className="text-sm font-medium text-foreground">{r.TargetTitle}</span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {t('作者')} {r.TargetAuthor} · {r.FlagCount} {t('次举报')} · {t('优先级')} {r.Item.Priority} · {formatDate(r.Item.CreatedAt)}
                    </div>
                    {r.Flags && r.Flags.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        {r.Flags.map((fl, i) => (
                          <span key={i} className="inline-flex items-center gap-1.5 rounded-md bg-muted px-2 py-0.5 text-xs">
                            <span className="font-medium">{fl.ReasonCode}</span>
                            {fl.ReasonText && <span className="text-muted-foreground">{fl.ReasonText}</span>}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  {r.Item.Status === 'pending' && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => adminPost(`/admin/review/${r.Item.ID}/claim`, {}, csrf)}
                    >
                      {t('领取')}
                    </Button>
                  )}
                </div>

                {r.Item.Status !== 'decided' ? (
                  <ReviewDecisionForm itemId={r.Item.ID} csrf={csrf} t={t} />
                ) : (
                  <div className="mt-3 border-t border-border pt-2.5 text-xs text-muted-foreground">
                    {t('处理结果：')}{r.Item.Decision} {r.Item.Note ? `· ${r.Item.Note}` : ''}
                  </div>
                )}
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
            total={page.Total}
            onPageChange={(p) => adminVisit('/admin/review', { status: page.Status, page: p })}
          />
        </Card>
      )}
    </div>
  );
}
