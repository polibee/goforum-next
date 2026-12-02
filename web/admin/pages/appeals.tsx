import React, { useState } from 'react';
import { CheckCircle2, Clock, Scale, XCircle } from 'lucide-react';
import { useAdmin } from '@/lib/admin-context';
import { adminPost, adminVisit, cn, formatDate } from '@/lib/utils';
import { EmptyState, MetricCard, PageHeader, Pagination } from '@/components/shared/AdminPrimitives';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

interface AppealRow {
  Appeal: {
    ID: string;
    Username: string;
    Status: string;
    Reason: string;
    Note?: string;
    CreatedAt: string;
  };
}

interface AppealsProps {
  Rows: AppealRow[];
  Total: number;
  Status: string;
  Page: number;
  TotalPages: number;
  Stats: { Pending: number; Approved: number; Rejected: number };
}

function AppealActionBar({ id, csrf, t }: { id: string; csrf: string; t: (s: string) => string }) {
  const [note, setNote] = useState('');
  return (
    <div className="flex flex-wrap items-center gap-2 shrink-0">
      <Input
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder={t('备注（可选）')}
        className="h-8 w-44 text-xs"
      />
      <Button
        size="sm"
        className="h-8 text-xs"
        onClick={() => adminPost(`/admin/appeals/${id}/decide`, { action: 'approve', note }, csrf)}
      >
        {t('通过并解封')}
      </Button>
      <Button
        size="sm"
        variant="outline"
        className="h-8 text-xs text-destructive hover:text-destructive"
        onClick={() => adminPost(`/admin/appeals/${id}/decide`, { action: 'reject', note }, csrf)}
      >
        {t('拒绝')}
      </Button>
    </div>
  );
}

export default function AppealsPage() {
  const { page, csrf, t } = useAdmin<AppealsProps>();
  const rows = page.Rows || [];
  const stats = page.Stats || { Pending: 0, Approved: 0, Rejected: 0 };

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('账号申诉')}
        description={t('处理被禁言或封禁用户的申诉。')}
        actions={
          <div className="inline-flex rounded-lg bg-muted p-0.5 text-xs">
            {[
              { key: 'pending', label: '待处理' },
              { key: 'approved', label: '已通过' },
              { key: 'rejected', label: '已拒绝' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => adminVisit('/admin/appeals', { status: tab.key })}
                className={cn(
                  'rounded-md px-2.5 py-1 text-xs font-medium transition-all',
                  (page.Status || 'pending') === tab.key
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

      <div className="grid gap-4 sm:grid-cols-3">
        <MetricCard label={t('待处理')} value={stats.Pending} icon={<Clock className="h-4 w-4 text-amber-500" />} />
        <MetricCard label={t('已通过')} value={stats.Approved} icon={<CheckCircle2 className="h-4 w-4 text-emerald-500" />} />
        <MetricCard label={t('已拒绝')} value={stats.Rejected} icon={<XCircle className="h-4 w-4 text-muted-foreground" />} />
      </div>

      <div className="space-y-3">
        {rows.length === 0 ? (
          <Card>
            <EmptyState icon={<Scale className="h-5 w-5" />} title={t('暂无申诉')} />
          </Card>
        ) : (
          rows.map((r) => (
            <Card key={r.Appeal.ID}>
              <CardContent className="flex flex-wrap items-start justify-between gap-4 p-4">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-foreground">{r.Appeal.Username}</span>
                    <Badge
                      variant={
                        r.Appeal.Status === 'pending'
                          ? 'warning'
                          : r.Appeal.Status === 'approved'
                            ? 'success'
                            : 'secondary'
                      }
                      dot
                    >
                      {r.Appeal.Status === 'pending'
                        ? t('待处理')
                        : r.Appeal.Status === 'approved'
                          ? t('已通过')
                          : t('已拒绝')}
                    </Badge>
                  </div>
                  <p className="whitespace-pre-wrap text-[13px] text-foreground">{r.Appeal.Reason}</p>
                  <div className="text-xs text-muted-foreground">
                    {formatDate(r.Appeal.CreatedAt)} {r.Appeal.Note ? `· ${r.Appeal.Note}` : ''}
                  </div>
                </div>
                {r.Appeal.Status === 'pending' && <AppealActionBar id={r.Appeal.ID} csrf={csrf} t={t} />}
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
            onPageChange={(p) => adminVisit('/admin/appeals', { status: page.Status, page: p })}
          />
        </Card>
      )}
    </div>
  );
}
