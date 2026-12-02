import React, { useState } from 'react';
import { Activity, Eye } from 'lucide-react';
import { useAdmin } from '@/lib/admin-context';
import { adminVisit, formatDate } from '@/lib/utils';
import { EmptyState, PageHeader, Pagination } from '@/components/shared/AdminPrimitives';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';

interface AuditEntry {
  ID: string;
  ActorID: string;
  Action: string;
  TargetType: string;
  TargetID: string;
  Reason: string;
  IP: string;
  Before?: any;
  After?: any;
  CreatedAt: string;
}

interface AuditProps {
  Entries: AuditEntry[];
  ActorNames: Record<string, string>;
  Total: number;
  Actor: string;
  Action: string;
  TargetType: string;
  Page: number;
  TotalPages: number;
}

export default function AuditPage() {
  const { page, t } = useAdmin<AuditProps>();
  const [actor, setActor] = useState(page.Actor || '');
  const [action, setAction] = useState(page.Action || '');
  const [targetType, setTargetType] = useState(page.TargetType || '');
  const [detail, setDetail] = useState<AuditEntry | null>(null);

  const entries = page.Entries || [];
  const names = page.ActorNames || {};

  const applyFilter = (nextPage = 1) => {
    adminVisit('/admin/audit', {
      actor,
      action,
      target_type: targetType,
      page: nextPage > 1 ? nextPage : undefined,
    });
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('审计日志')}
        description={t('记录所有管理操作，只读不可删除。')}
        actions={
          <Badge variant="outline" className="h-7 px-2.5 text-xs">
            {t('只读')} · {page.Total}
          </Badge>
        }
      />

      <Card className="overflow-hidden">
        <form
          className="flex flex-wrap items-center gap-2 border-b border-border p-4"
          onSubmit={(e) => {
            e.preventDefault();
            applyFilter(1);
          }}
        >
          <Input value={actor} onChange={(e) => setActor(e.target.value)} placeholder={t('操作人 ID')} className="h-8 w-44 font-mono text-xs" />
          <Input value={action} onChange={(e) => setAction(e.target.value)} placeholder="topic.delete" className="h-8 w-44 font-mono text-xs" />
          <Input value={targetType} onChange={(e) => setTargetType(e.target.value)} placeholder="topic / user" className="h-8 w-36 font-mono text-xs" />
          <Button type="submit" size="sm" variant="secondary" className="h-8">{t('筛选')}</Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="h-8"
            onClick={() => {
              setActor('');
              setAction('');
              setTargetType('');
              adminVisit('/admin/audit');
            }}
          >
            {t('重置')}
          </Button>
        </form>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('时间')}</TableHead>
              <TableHead>{t('操作人')}</TableHead>
              <TableHead>{t('动作')}</TableHead>
              <TableHead>{t('目标')}</TableHead>
              <TableHead>{t('原因')}</TableHead>
              <TableHead>IP</TableHead>
              <TableHead className="text-right">{t('详情')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {entries.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7}>
                  <EmptyState icon={<Activity className="h-5 w-5" />} title={t('暂无审计记录')} />
                </TableCell>
              </TableRow>
            ) : (
              entries.map((e) => (
                <TableRow key={e.ID}>
                  <TableCell className="text-xs text-muted-foreground tabular-nums whitespace-nowrap">
                    {formatDate(e.CreatedAt)}
                  </TableCell>
                  <TableCell className="text-xs font-medium">
                    {names[e.ActorID] || <span className="font-mono text-muted-foreground">{e.ActorID}</span>}
                  </TableCell>
                  <TableCell>
                    <Badge variant="info" className="font-mono">{e.Action}</Badge>
                  </TableCell>
                  <TableCell className="text-xs">
                    {e.TargetType ? (
                      <span className="inline-flex items-center gap-1.5">
                        <Badge variant="outline">{e.TargetType}</Badge>
                        <span className="font-mono text-[11px] text-muted-foreground">{e.TargetID}</span>
                      </span>
                    ) : (
                      '—'
                    )}
                  </TableCell>
                  <TableCell className="max-w-xs truncate text-xs text-muted-foreground">{e.Reason || '—'}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">{e.IP}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setDetail(e)}>
                      <Eye className="h-3.5 w-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        <Pagination
          page={page.Page}
          totalPages={page.TotalPages}
          total={page.Total}
          onPageChange={(p) => applyFilter(p)}
        />
      </Card>

      <Sheet open={Boolean(detail)} onOpenChange={(o) => !o && setDetail(null)}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>{detail?.Action}</SheetTitle>
            <SheetDescription>
              {detail && `${names[detail.ActorID] || detail.ActorID} · ${formatDate(detail.CreatedAt)} · ${detail.IP}`}
            </SheetDescription>
          </SheetHeader>
          {detail && (
            <div className="-mx-6 px-6 py-1 min-h-0 flex-1 overflow-y-auto admin-scroll space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-2 rounded-lg border border-border p-3">
                <div>
                  <span className="text-muted-foreground">{t('目标类型')}: </span>
                  <span className="font-mono">{detail.TargetType || '—'}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">{t('目标 ID')}: </span>
                  <span className="font-mono">{detail.TargetID || '—'}</span>
                </div>
              </div>
              {detail.Reason && (
                <div>
                  <div className="font-medium mb-1">{t('原因')}</div>
                  <p className="rounded-lg border border-border p-3 text-muted-foreground">{detail.Reason}</p>
                </div>
              )}
              {detail.Before && (
                <div>
                  <div className="font-medium mb-1">Before</div>
                  <pre className="rounded-lg border border-border bg-muted/50 p-3 font-mono text-[11px] overflow-x-auto">
                    {typeof detail.Before === 'string' ? detail.Before : JSON.stringify(detail.Before, null, 2)}
                  </pre>
                </div>
              )}
              {detail.After && (
                <div>
                  <div className="font-medium mb-1">After</div>
                  <pre className="rounded-lg border border-border bg-muted/50 p-3 font-mono text-[11px] overflow-x-auto">
                    {typeof detail.After === 'string' ? detail.After : JSON.stringify(detail.After, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
