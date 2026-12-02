import React, { useState } from 'react';
import { Link } from '@inertiajs/react';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Database,
  FileText,
  MessageSquare,
  Puzzle,
  RefreshCw,
  Server,
  ShieldAlert,
  UserPlus,
  Users,
} from 'lucide-react';
import { useAdmin } from '@/lib/admin-context';
import { adminPost, adminVisit, cn, formatDate } from '@/lib/utils';
import { PageHeader, EmptyState } from '@/components/shared/AdminPrimitives';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface DailyPoint {
  Label: string;
  Users: number;
  Topics: number;
  Posts: number;
  UserPct: number;
  TopicPct: number;
  PostPct: number;
  UserY: number;
  TopicY: number;
  PostY: number;
  X: number;
}

interface ActivityItem {
  Kind: string;
  Title: string;
  Meta: string;
  URL: string;
  CreatedAt: string;
}

interface DashboardProps {
  UserCount: number;
  TopicCount: number;
  PostCount: number;
  PendingFlags: number;
  PendingReviews: number;
  PendingAppeals: number;
  PendingTotal: number;
  ModuleCount: number;
  PermissionCount: number;
  SettingCount: number;
  Chart: DailyPoint[];
  ChartMax: number;
  Range: number;
  UserTrend: number;
  TopicTrend: number;
  PostTrend: number;
  UserSpark: string;
  TopicSpark: string;
  PostSpark: string;
  Recent: ActivityItem[];
  DBDriver: string;
  Version: string;
  Reindexed: string;
  Error: string;
}

function MiniSparkline({ points, color }: { points: string; color: string }) {
  if (!points) return null;
  return (
    <svg viewBox="0 0 100 30" className="h-7 w-20 overflow-visible" fill="none">
      <polyline
        points={points}
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function DashboardPage() {
  const { page, csrf, lang, t } = useAdmin<DashboardProps>();
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [activityFilter, setActivityFilter] = useState<'all' | 'user' | 'order'>('all');
  const [reindexing, setReindexing] = useState(false);

  const chart = page.Chart || [];
  const recent = (page.Recent || []).filter((r) => activityFilter === 'all' || r.Kind === activityFilter);

  const buildPath = (pickY: (p: DailyPoint) => number) => {
    if (chart.length === 0) return '';
    return chart.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.X} ${pickY(p)}`).join(' ');
  };

  const buildArea = (pickY: (p: DailyPoint) => number) => {
    if (chart.length === 0) return '';
    const line = buildPath(pickY);
    const lastX = chart[chart.length - 1].X;
    const firstX = chart[0].X;
    return `${line} L ${lastX} 100 L ${firstX} 100 Z`;
  };

  const kpis = [
    {
      label: t('注册用户'),
      value: page.UserCount,
      trend: page.UserTrend,
      spark: page.UserSpark,
      color: '#3b82f6',
      href: '/admin/users',
      icon: <Users className="h-4 w-4" />,
    },
    {
      label: t('主题总数'),
      value: page.TopicCount,
      trend: page.TopicTrend,
      spark: page.TopicSpark,
      color: '#10b981',
      href: '/admin/topics',
      icon: <FileText className="h-4 w-4" />,
    },
    {
      label: t('回复总数'),
      value: page.PostCount,
      trend: page.PostTrend,
      spark: page.PostSpark,
      color: '#8b5cf6',
      href: '/admin/posts',
      icon: <MessageSquare className="h-4 w-4" />,
    },
    {
      label: t('待处理审核'),
      value: page.PendingTotal,
      trend: undefined,
      spark: '',
      color: '#f59e0b',
      href: '/admin/review',
      icon: <ShieldAlert className="h-4 w-4" />,
      sub: `${t('举报')} ${page.PendingFlags} · ${t('审核')} ${page.PendingReviews} · ${t('申诉')} ${page.PendingAppeals}`,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('仪表盘')}
        description={t('社区核心指标、内容趋势、待处理工作台与系统运行状态。')}
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              disabled={reindexing}
              onClick={() => {
                setReindexing(true);
                adminPost('/admin/search/reindex', {}, csrf, {
                  onFinish: () => setReindexing(false),
                });
              }}
            >
              <RefreshCw className={cn('h-3.5 w-3.5', reindexing && 'animate-spin')} />
              {t('重建索引')}
            </Button>
            <Button size="sm" asChild>
              <Link href="/admin/settings">{t('站点设置')}</Link>
            </Button>
          </>
        }
      />

      {page.Reindexed && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-200">
          {t('搜索索引已重建')} ({page.Reindexed})
        </div>
      )}
      {page.Error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200">
          {t(page.Error)}
        </div>
      )}

      {/* Row 1: KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => (
          <Link key={k.label} href={k.href} className="block group">
            <Card className="transition-all hover:border-foreground/25 hover:shadow-sm h-full">
              <CardContent className="p-5">
                <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                  <span>{k.label}</span>
                  <span className="text-muted-foreground group-hover:text-foreground transition-colors">{k.icon}</span>
                </div>
                <div className="mt-3 flex items-end justify-between gap-2">
                  <div>
                    <div className="text-2xl font-semibold tracking-tight tabular-nums text-foreground">
                      {k.value.toLocaleString()}
                    </div>
                    {k.trend !== undefined ? (
                      <div className="mt-1.5 flex items-center gap-1.5">
                        <span
                          className={cn(
                            'inline-flex items-center rounded px-1.5 py-0.5 text-[11px] font-medium tabular-nums',
                            k.trend > 0
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : k.trend < 0
                                ? 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                                : 'bg-muted text-muted-foreground',
                          )}
                        >
                          {k.trend > 0 ? `↑ ${k.trend}%` : k.trend < 0 ? `↓ ${Math.abs(k.trend)}%` : '0%'}
                        </span>
                        <span className="text-[11px] text-muted-foreground">{t('较前 7 日')}</span>
                      </div>
                    ) : (
                      <div className="mt-1.5 text-[11px] text-muted-foreground">{k.sub}</div>
                    )}
                  </div>
                  {k.spark && <MiniSparkline points={k.spark} color={k.color} />}
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Row 2: 8:4 Growth Chart + Pending Work Queue */}
      <div className="grid gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 pb-3">
            <div>
              <CardTitle>{t('社区活跃趋势')}</CardTitle>
              <CardDescription className="mt-1">{t('每日新增用户、主题与回复变化')}</CardDescription>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-3 text-[11px] text-muted-foreground">
                <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-blue-500" />{t('用户')}</span>
                <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-500" />{t('主题')}</span>
                <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-violet-500" />{t('回复')}</span>
              </div>
              <div className="inline-flex rounded-lg bg-muted p-0.5 text-xs">
                {[7, 14, 30].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => adminVisit('/admin', { range: d })}
                    className={cn(
                      'rounded-md px-2.5 py-1 text-xs font-medium transition-all tabular-nums',
                      (page.Range || 14) === d
                        ? 'bg-background text-foreground shadow-sm'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {lang === 'en-US' ? `${d}d` : `${d}天`}
                  </button>
                ))}
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            {chart.length > 0 ? (
              <div className="relative">
                {/* Hover Tooltip */}
                {hoverIdx !== null && chart[hoverIdx] && (
                  <div className="mb-2 flex flex-wrap items-center gap-4 rounded-lg border border-border bg-muted/40 px-3 py-1.5 text-xs tabular-nums">
                    <span className="font-semibold text-foreground">{chart[hoverIdx].Label}</span>
                    <span className="text-blue-600 dark:text-blue-400">{t('用户')}: {chart[hoverIdx].Users}</span>
                    <span className="text-emerald-600 dark:text-emerald-400">{t('主题')}: {chart[hoverIdx].Topics}</span>
                    <span className="text-violet-600 dark:text-violet-400">{t('回复')}: {chart[hoverIdx].Posts}</span>
                  </div>
                )}

                <div className="flex items-stretch gap-2.5">
                  <div className="flex flex-col justify-between text-[10px] text-muted-foreground tabular-nums py-0.5 text-right min-w-[20px]">
                    <span>{page.ChartMax || 1}</span>
                    {(page.ChartMax || 1) > 1 && <span>{Math.ceil((page.ChartMax || 1) / 2)}</span>}
                    <span>0</span>
                  </div>
                  <div className="relative h-56 flex-1 py-1">
                    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full overflow-visible">
                    <defs>
                      <linearGradient id="gradPosts" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.22" />
                        <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
                      </linearGradient>
                      <linearGradient id="gradTopics" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10b981" stopOpacity="0.18" />
                        <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    {[25, 50, 75, 100].map((y) => (
                      <line
                        key={y}
                        x1="0"
                        y1={y}
                        x2="100"
                        y2={y}
                        stroke="currentColor"
                        strokeOpacity="0.08"
                        strokeWidth="0.5"
                        vectorEffect="non-scaling-stroke"
                      />
                    ))}
                    <path d={buildArea((p) => p.PostY)} fill="url(#gradPosts)" />
                    <path d={buildArea((p) => p.TopicY)} fill="url(#gradTopics)" />
                    <path d={buildPath((p) => p.PostY)} fill="none" stroke="#8b5cf6" strokeWidth="2" vectorEffect="non-scaling-stroke" />
                    <path d={buildPath((p) => p.TopicY)} fill="none" stroke="#10b981" strokeWidth="2" vectorEffect="non-scaling-stroke" />
                    <path d={buildPath((p) => p.UserY)} fill="none" stroke="#3b82f6" strokeWidth="2" vectorEffect="non-scaling-stroke" />
                    {hoverIdx !== null && chart[hoverIdx] && (
                      <line
                        x1={chart[hoverIdx].X}
                        y1="0"
                        x2={chart[hoverIdx].X}
                        y2="100"
                        stroke="currentColor"
                        strokeOpacity="0.25"
                        strokeDasharray="2 2"
                        vectorEffect="non-scaling-stroke"
                      />
                    )}
                  </svg>
                  {/* Interactive Hover Columns */}
                  <div className="absolute inset-0 flex">
                    {chart.map((pt, idx) => (
                      <div
                        key={pt.Label}
                        className="flex-1 cursor-crosshair"
                        onMouseEnter={() => setHoverIdx(idx)}
                        onMouseLeave={() => setHoverIdx(null)}
                      />
                    ))}
                  </div>
                  </div>
                </div>

                {/* X-axis Labels */}
                <div className="mt-2 pl-7 flex items-center justify-between text-[11px] text-muted-foreground tabular-nums">
                  <span>{chart[0]?.Label}</span>
                  <span>{chart[Math.floor(chart.length / 2)]?.Label}</span>
                  <span>{chart[chart.length - 1]?.Label}</span>
                </div>
              </div>
            ) : (
              <EmptyState title={t('暂无趋势数据')} description={t('随着社区产生新用户与讨论，这里会自动展示趋势图。')} />
            )}
          </CardContent>
        </Card>

        {/* Pending Queue Card */}
        <Card className="lg:col-span-4 flex flex-col">
          <CardHeader className="pb-3">
            <CardTitle>{t('待处理工作台')}</CardTitle>
            <CardDescription>{t('需要管理员关注的审核、举报与申诉事项')}</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-between space-y-3">
            {page.PendingTotal === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-emerald-200 bg-emerald-50/50 py-10 text-center dark:border-emerald-900/40 dark:bg-emerald-950/20">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-900/60 dark:text-emerald-300">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <p className="mt-3 text-sm font-medium text-foreground">{t('全部已清空')}</p>
                <p className="mt-1 text-xs text-muted-foreground">{t('当前没有待处理的举报、审核或申诉。')}</p>
              </div>
            ) : (
              <div className="space-y-2">
                {[
                  { label: t('内容审核队列'), count: page.PendingReviews, href: '/admin/review' },
                  { label: t('待处理举报'), count: page.PendingFlags, href: '/admin/review' },
                  { label: t('用户申诉'), count: page.PendingAppeals, href: '/admin/appeals' },
                ].map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    className="flex items-center justify-between rounded-lg border border-border px-3.5 py-3 transition-colors hover:bg-muted/50"
                  >
                    <span className="text-[13px] font-medium text-foreground">{item.label}</span>
                    <div className="flex items-center gap-2">
                      <Badge variant={item.count > 0 ? 'warning' : 'secondary'} dot={item.count > 0}>
                        {item.count}
                      </Badge>
                      <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                    </div>
                  </Link>
                ))}
              </div>
            )}

            <div className="pt-2 border-t border-border flex items-center justify-between">
              <Button variant="ghost" size="sm" className="w-full justify-between" asChild>
                <Link href="/admin/review">
                  <span>{t('进入审核队列')}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Row 3: 6:6 Recent Activity + System Health */}
      <div className="grid gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
            <div>
              <CardTitle>{t('近期动态')}</CardTitle>
              <CardDescription>{t('最新注册成员与已支付订单')}</CardDescription>
            </div>
            <div className="inline-flex rounded-lg bg-muted p-0.5 text-xs">
              {([
                ['all', t('全部')],
                ['user', t('新用户')],
                ['order', t('订单')],
              ] as const).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActivityFilter(key)}
                  className={cn(
                    'rounded-md px-2.5 py-1 text-xs font-medium transition-all',
                    activityFilter === key
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </CardHeader>
          <CardContent>
            {recent.length === 0 ? (
              <EmptyState icon={<Activity className="h-5 w-5" />} title={t('暂无最新动态')} />
            ) : (
              <div className="divide-y divide-border">
                {recent.map((item, idx) => (
                  <Link
                    key={idx}
                    href={item.URL}
                    className="flex items-center justify-between gap-3 py-2.5 transition-colors hover:bg-muted/40 -mx-2 px-2 rounded-md"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={cn(
                          'flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
                          item.Kind === 'order'
                            ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-300',
                        )}
                      >
                        {item.Kind === 'order' ? <CreditCard className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
                      </div>
                      <div className="min-w-0">
                        <div className="text-[13px] font-medium text-foreground truncate">{item.Title}</div>
                        <div className="text-xs text-muted-foreground truncate">{t(item.Meta)}</div>
                      </div>
                    </div>
                    <span className="text-[11px] text-muted-foreground tabular-nums shrink-0">
                      {formatDate(item.CreatedAt)}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="pb-3">
            <CardTitle>{t('系统健康')}</CardTitle>
            <CardDescription>{t('运行环境、模块规模与快捷维护入口')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-border bg-muted/30 p-3">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Database className="h-3.5 w-3.5" />
                  {t('数据库')}
                </div>
                <div className="mt-1 text-sm font-semibold font-mono">{page.DBDriver || 'sqlite'}</div>
              </div>
              <div className="rounded-lg border border-border bg-muted/30 p-3">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Server className="h-3.5 w-3.5" />
                  {t('版本')}
                </div>
                <div className="mt-1 text-sm font-semibold font-mono">{page.Version || 'dev'}</div>
              </div>
              <div className="rounded-lg border border-border bg-muted/30 p-3">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Puzzle className="h-3.5 w-3.5" />
                  {t('已启用模块')}
                </div>
                <div className="mt-1 text-sm font-semibold tabular-nums">{page.ModuleCount}</div>
              </div>
              <div className="rounded-lg border border-border bg-muted/30 p-3">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Activity className="h-3.5 w-3.5" />
                  {t('权限 / 配置项')}
                </div>
                <div className="mt-1 text-sm font-semibold tabular-nums">
                  {page.PermissionCount} / {page.SettingCount}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <Button variant="outline" size="sm" asChild>
                <Link href="/admin/modules">{t('模块清单')}</Link>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link href="/admin/system">{t('系统状态')}</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
