import React from 'react';
import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight, Inbox, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useAdmin } from '@/lib/admin-context';

export function PageHeader({
  title,
  description,
  actions,
  className,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6', className)}>
      <div className="space-y-1 min-w-0">
        <h1 className="text-xl font-semibold tracking-tight text-foreground truncate">{title}</h1>
        {description && <p className="text-xs text-muted-foreground leading-relaxed">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col items-center justify-center py-12 px-4 text-center', className)}>
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-muted text-muted-foreground mb-3">
        {icon || <Inbox className="h-5 w-5" />}
      </div>
      <p className="text-sm font-medium text-foreground">{title}</p>
      {description && <p className="mt-1 text-xs text-muted-foreground max-w-sm">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Pagination({
  page,
  totalPages,
  total,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  total?: number;
  onPageChange: (nextPage: number) => void;
}) {
  const { t } = useAdmin();
  if (!totalPages || totalPages <= 1) return null;

  const pages: (number | 'ellipsis')[] = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(totalPages, page + 2);
  if (start > 1) {
    pages.push(1);
    if (start > 2) pages.push('ellipsis');
  }
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < totalPages) {
    if (end < totalPages - 1) pages.push('ellipsis');
    pages.push(totalPages);
  }

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-t border-border px-4 py-3 text-xs text-muted-foreground">
      <div className="tabular-nums">
        {total !== undefined && <span>{t('共')} {total} {t('条')} · </span>}
        <span>{page} / {totalPages}</span>
      </div>
      <div className="flex items-center gap-1">
        <Button
          variant="outline"
          size="sm"
          className="h-7 px-2"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          <span className="sr-only">{t('上一页')}</span>
        </Button>
        {pages.map((p, idx) =>
          p === 'ellipsis' ? (
            <span key={`e-${idx}`} className="px-1.5 text-muted-foreground">…</span>
          ) : (
            <Button
              key={p}
              variant={p === page ? 'default' : 'ghost'}
              size="sm"
              className="h-7 min-w-[28px] px-2 tabular-nums"
              onClick={() => onPageChange(p)}
            >
              {p}
            </Button>
          ),
        )}
        <Button
          variant="outline"
          size="sm"
          className="h-7 px-2"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="sr-only">{t('下一页')}</span>
        </Button>
      </div>
    </div>
  );
}

export function FloatingBulkBar({
  count,
  onClear,
  children,
}: {
  count: number;
  onClear: () => void;
  children: React.ReactNode;
}) {
  const { t } = useAdmin();
  if (count <= 0) return null;
  return (
    <div className="fixed bottom-5 left-1/2 z-40 -translate-x-1/2 animate-in fade-in slide-in-from-bottom-4 duration-200">
      <div className="flex flex-wrap items-center gap-2 rounded-full border border-border bg-foreground px-4 py-2 text-background shadow-2xl">
        <span className="text-xs font-medium tabular-nums pr-2 border-r border-background/20">
          {t('已选')} {count} {t('项')}
        </span>
        <div className="flex items-center gap-1.5">{children}</div>
        <button
          type="button"
          onClick={onClear}
          className="ml-1 rounded-full p-1 text-background/70 hover:bg-background/15 hover:text-background transition-colors"
          aria-label={t('取消选择')}
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export function MetricCard({
  label,
  value,
  sub,
  trend,
  href,
  icon,
}: {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  trend?: { pct: number; positiveIsGood?: boolean };
  href?: string;
  icon?: React.ReactNode;
}) {
  const inner = (
    <div
      className={cn(
        'rounded-xl border border-border bg-card p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all',
        href && 'hover:border-foreground/20 hover:shadow-sm cursor-pointer',
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        {icon && <span className="text-muted-foreground">{icon}</span>}
      </div>
      <div className="mt-2 flex items-baseline justify-between gap-2">
        <div className="text-2xl font-semibold tracking-tight tabular-nums text-foreground">{value}</div>
        {trend !== undefined && (
          <span
            className={cn(
              'inline-flex items-center rounded-md px-1.5 py-0.5 text-[11px] font-medium tabular-nums',
              trend.pct > 0
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                : trend.pct < 0
                  ? 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                  : 'bg-muted text-muted-foreground',
            )}
          >
            {trend.pct > 0 ? `↑ ${trend.pct}%` : trend.pct < 0 ? `↓ ${Math.abs(trend.pct)}%` : '0%'}
          </span>
        )}
      </div>
      {sub && <div className="mt-1.5 text-xs text-muted-foreground">{sub}</div>}
    </div>
  );

  if (href) {
    return <Link href={href} className="block">{inner}</Link>;
  }
  return inner;
}
