import React from 'react';
import { router } from '@inertiajs/react';
import { Clock, Cpu, Database, Globe, HardDrive, RefreshCw, Server } from 'lucide-react';
import { useAdmin } from '@/lib/admin-context';
import { formatBytes, formatDuration } from '@/lib/utils';
import { MetricCard, PageHeader } from '@/components/shared/AdminPrimitives';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

function KVRow({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-1 text-xs">
      <dt className="shrink-0 text-muted-foreground">{k}</dt>
      <dd className="min-w-0 truncate text-right font-medium text-foreground">{v || '—'}</dd>
    </div>
  );
}

export default function SystemPage() {
  const { page, t } = useAdmin<any>();
  const snap = page.Snap || {};
  const app = snap.App || {};
  const rt = snap.Runtime || {};
  const host = snap.Host || {};
  const db = snap.DB || {};
  const proc = snap.Process || {};
  const cache = snap.Cache || {};
  const build = snap.Build || {};
  const storage = snap.Storage || [];
  const configRows = page.ConfigRows || [];
  const tables = page.Tables || [];
  const locales = page.Locales || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('系统信息')}
        description={t('运行环境、主机资源、存储与缓存状态。数据在每次打开页面时实时采集。')}
        actions={
          <Button variant="outline" size="sm" onClick={() => router.reload()}>
            <RefreshCw className="h-3.5 w-3.5" />
            {t('刷新')}
          </Button>
        }
      />

      {/* Overview Row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label={t('程序')}
          value={app.Name || 'GoForum'}
          sub={`v${app.Version || 'dev'} · ${page.EnvLabel || ''}`}
          icon={<Server className="h-4 w-4" />}
        />
        <MetricCard
          label={t('语言与地区')}
          value={page.AppLocale || 'zh-CN'}
          sub={`${locales.length} ${t('种语言')} · ${app.Timezone || 'UTC'}`}
          icon={<Globe className="h-4 w-4" />}
        />
        <MetricCard
          label={t('运行时长')}
          value={formatDuration(app.UptimeSeconds)}
          sub={`${t('协程')} ${rt.NumGoroutine || 0} · GOMAXPROCS ${rt.GOMAXPROCS || 0}`}
          icon={<Clock className="h-4 w-4" />}
        />
        <MetricCard
          label={t('内存占用')}
          value={formatBytes(proc.RSSOK ? proc.RSS : proc.Sys)}
          sub={`${t('堆')} ${formatBytes(proc.HeapAlloc)} · ${proc.HeapPct || 0}%`}
          icon={<Cpu className="h-4 w-4" />}
        />
      </div>

      {/* Runtime / Host / DB */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-2"><CardTitle>{t('程序与运行时')}</CardTitle></CardHeader>
          <CardContent>
            <dl className="divide-y divide-border/60">
              <KVRow k={t('程序语言')} v={`Go ${rt.GoVersion || ''}`} />
              <KVRow k={t('平台')} v={`${rt.GOOS || ''} / ${rt.GOARCH || ''}`} />
              <KVRow k={t('编译器')} v={rt.Compiler} />
              <KVRow k={t('CPU 核心')} v={rt.NumCPU} />
              <KVRow k="GOMAXPROCS" v={rt.GOMAXPROCS} />
              <KVRow k={t('运行模式')} v={page.EnvLabel} />
              <KVRow k={t('监听地址')} v={<span className="font-mono">{app.ServerAddr}</span>} />
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle>{t('主机系统')}</CardTitle>
            {host.MemAvailable && <Badge variant="secondary">{host.MemUsedPct}%</Badge>}
          </CardHeader>
          <CardContent className="space-y-3">
            <dl className="divide-y divide-border/60">
              <KVRow k={t('操作系统')} v={`${host.OSName || ''} ${host.OSVersion || ''}`} />
              <KVRow k={t('内核')} v={host.Kernel} />
              <KVRow k={t('架构')} v={host.Architecture} />
              <KVRow k={t('主机名')} v={host.Hostname} />
              <KVRow k="CPU" v={`${host.CPUs || 0} ${t('核')}`} />
              {host.MemAvailable && (
                <KVRow k={t('物理内存')} v={`${formatBytes(host.MemUsed)} / ${formatBytes(host.MemTotal)}`} />
              )}
            </dl>
            {host.MemAvailable && (
              <div className="space-y-1">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${host.MemUsedPct || 0}%` }} />
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="flex items-center gap-1.5"><Database className="h-4 w-4" /> {t('数据库')}</CardTitle>
            <Badge variant="success">{page.DriverLabel}</Badge>
          </CardHeader>
          <CardContent className="space-y-3">
            <dl className="divide-y divide-border/60">
              <KVRow k={t('版本')} v={db.Version || page.DriverLabel} />
              <KVRow k={t('连接池')} v={`${db.OpenConns || 0} / ${db.MaxOpen || 0}`} />
              <KVRow k={t('空闲连接')} v={db.IdleConns || 0} />
              {db.FileSizeOK && <KVRow k={t('数据文件')} v={formatBytes(db.FileSize)} />}
              <KVRow k={t('日志表')} v={page.AuditCount || 0} />
              <KVRow k={t('会话')} v={page.SessionCount || 0} />
              <KVRow k={t('搜索文档')} v={page.SearchDocs || 0} />
            </dl>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-blue-500" style={{ width: `${db.UsedPct || 0}%` }} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Disk & Cache */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="flex items-center gap-1.5"><HardDrive className="h-4 w-4" /> {t('磁盘占用')}</CardTitle>
              <CardDescription>{t('数据与上传合计')} {formatBytes(page.DataSize)}</CardDescription>
            </div>
            <Badge variant="outline">{page.UploadFiles || 0} {t('个文件')} · {formatBytes(page.UploadSize)}</Badge>
          </CardHeader>
          <CardContent className="space-y-3">
            {storage.map((st: any, idx: number) => (
              <div key={idx} className="rounded-lg border border-border p-3 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <div className="font-medium">{st.Label}</div>
                    <div className="font-mono text-[11px] text-muted-foreground">{st.Path}</div>
                  </div>
                  <Badge variant={st.Available ? 'secondary' : 'warning'}>
                    {st.Available ? `${st.UsedPct}%` : t('不可用')}
                  </Badge>
                </div>
                {st.Available && (
                  <>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${st.UsedPct}%` }} />
                    </div>
                    <div className="flex justify-between text-[11px] text-muted-foreground tabular-nums">
                      <span>{t('已用')} {formatBytes(st.Used)}</span>
                      <span>{t('可用')} {formatBytes(st.Free)}</span>
                      <span>{t('总量')} {formatBytes(st.Total)}</span>
                    </div>
                  </>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2"><CardTitle>{t('缓存与构建')}</CardTitle></CardHeader>
          <CardContent>
            <dl className="divide-y divide-border/60">
              <KVRow k={t('缓存驱动')} v={<Badge variant={page.CacheDriver === 'redis' ? 'success' : 'secondary'}>{page.CacheDriver}</Badge>} />
              <KVRow k={t('默认 TTL')} v={cache.TTL} />
              <KVRow k={t('设置快照时间')} v={cache.Version} />
              <KVRow k={t('广告轮播缓存')} v={`${cache.AdsCache || 0} · ${cache.AdsAge || '—'}`} />
              <KVRow k={t('构建 Go 版本')} v={build.GoVersion || rt.GoVersion} />
              <KVRow k="VCS" v={<span className="font-mono">{build.VCS || '—'}</span>} />
              <KVRow k={t('UI 框架')} v="Inertia.js · React · shadcn/ui" />
              <KVRow k={t('请求体上限')} v={formatBytes(app.MaxBodyBytes)} />
            </dl>
          </CardContent>
        </Card>
      </div>

      {/* Config & Tables */}
      <div className="grid gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-7 overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle>{t('运行配置')}</CardTitle>
              <CardDescription>{page.EnvSourceNote}</CardDescription>
            </div>
            <Badge variant={page.EnvFileOK ? 'success' : 'warning'}>
              {page.EnvFileOK ? t('已加载') : t('未找到')} .env
            </Badge>
          </CardHeader>
          <div className="max-h-72 overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('配置项')}</TableHead>
                  <TableHead>{t('键名')}</TableHead>
                  <TableHead>{t('当前值')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {configRows.map((r: any, i: number) => (
                  <TableRow key={i}>
                    <TableCell className="text-xs font-medium">{t(r.Label)}</TableCell>
                    <TableCell className="font-mono text-[11px] text-muted-foreground">{r.Key}</TableCell>
                    <TableCell className="font-mono text-[11px] truncate max-w-[200px]">{r.Value}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>

        <Card className="lg:col-span-5 overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle>{t('数据表体量')}</CardTitle>
              <CardDescription>{page.TableTotal} {t('张核心表有数据')}</CardDescription>
            </div>
            <Badge variant="secondary">{tables.length}</Badge>
          </CardHeader>
          <div className="max-h-72 overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('数据表')}</TableHead>
                  <TableHead className="text-right">{t('行数')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tables.map((tb: any) => (
                  <TableRow key={tb.Name}>
                    <TableCell className="font-mono text-xs text-muted-foreground">{tb.Name}</TableCell>
                    <TableCell className="text-right tabular-nums text-xs">{tb.Rows}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>
    </div>
  );
}
