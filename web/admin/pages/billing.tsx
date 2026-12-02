import React, { useMemo, useState } from 'react';
import { Link } from '@inertiajs/react';
import {
  CreditCard,
  DollarSign,
  Edit3,
  Package,
  Plus,
  Search,
  Settings2,
  Trash2,
} from 'lucide-react';
import { useAdmin } from '@/lib/admin-context';
import { adminPost, cn, formatDate, formatMoney } from '@/lib/utils';
import { MetricCard, PageHeader, EmptyState } from '@/components/shared/AdminPrimitives';
import { useConfirm } from '@/components/shared/ConfirmProvider';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { NativeSelect } from '@/components/ui/native-select';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet';

interface Product {
  ID: string;
  Name: string;
  Slug: string;
  Type: string;
  PriceMinor: number;
  Currency: string;
  PointsAmount: number;
  DurationDays: number;
  Sort: number;
  Active: boolean;
  Description: string;
}

interface Channel {
  ID: string;
  Name: string;
  Driver: string;
  Mode: string;
  Enabled: boolean;
}

interface Order {
  ID: string;
  OutTradeNo: string;
  UserID: string;
  ProductName: string;
  AmountMinor: number;
  Currency: string;
  ChannelCode: string;
  Status: string;
  CreatedAt: string;
}

interface ReportRow {
  Date: string;
  Revenue: number;
  Refunded: number;
  Orders: number;
  RevenueUSD: number;
  OrdersUSD: number;
}

interface Coupon {
  ID: string;
  Code: string;
  Type: string;
  Value: number;
  Used: number;
  Total: number;
  Enabled: boolean;
}

interface TokenOption {
  ID: string;
  Symbol: string;
  Name: string;
  Popular: boolean;
}

interface TokenGroup {
  Chain: string;
  ChainID: number;
  Tokens: TokenOption[];
}

interface ReconRun {
  BizDate: string;
  ChannelCode: string;
  DiffCount: number;
}

interface Subscription {
  UserID: string;
  ProductID: string;
  Status: string;
  EndsAt: string;
}

interface BillingProps {
  OpenTab: string;
  Error: string;
  TokenError: string;
  TokenSaved: boolean;
  Products: Product[];
  EditingProduct?: Product | null;
  Channels: Channel[];
  Orders: Order[];
  Report: ReportRow[];
  Coupons: Coupon[];
  Runs: ReconRun[];
  Subscriptions: Subscription[];
  TokenGroups: TokenGroup[];
  SelectedTokenIDs: string[];
  DeipayDeadline: number;
}

export default function BillingPage() {
  const { page, csrf, t } = useAdmin<BillingProps>();
  const confirm = useConfirm();
  const [tab, setTab] = useState(page.OpenTab || 'products');
  const [productSheetOpen, setProductSheetOpen] = useState(Boolean(page.EditingProduct));
  const [editing, setEditing] = useState<Product | null>(page.EditingProduct || null);

  // Product Form State
  const [pName, setPName] = useState(editing?.Name || '');
  const [pSlug, setPSlug] = useState(editing?.Slug || '');
  const [pType, setPType] = useState(editing?.Type || 'points_pack');
  const [pPrice, setPPrice] = useState(String(editing?.PriceMinor ?? ''));
  const [pCurrency, setPCurrency] = useState(editing?.Currency || 'CNY');
  const [pPoints, setPPoints] = useState(String(editing?.PointsAmount ?? '0'));
  const [pDays, setPDays] = useState(String(editing?.DurationDays ?? '0'));
  const [pSort, setPSort] = useState(String(editing?.Sort ?? '0'));
  const [pActive, setPActive] = useState(editing ? editing.Active : true);
  const [pDesc, setPDesc] = useState(editing?.Description || '');

  // Deipay Token Picker State
  const [selectedTokens, setSelectedTokens] = useState<string[]>(page.SelectedTokenIDs || []);
  const [tokenQuery, setTokenQuery] = useState('');
  const [deadline, setDeadline] = useState(String(page.DeipayDeadline || 3600));

  // Coupon Form State
  const [cCode, setCCode] = useState('');
  const [cType, setCType] = useState('fixed');
  const [cValue, setCValue] = useState('');
  const [cMin, setCMin] = useState('');
  const [cTotal, setCTotal] = useState('');
  const [cEnds, setCEnds] = useState('');

  // Balance & Recon State
  const [balUser, setBalUser] = useState('');
  const [balAmount, setBalAmount] = useState('');
  const [balReason, setBalReason] = useState('');
  const [reconChannel, setReconChannel] = useState('alipay');
  const [reconDate, setReconDate] = useState('');

  const products = page.Products || [];
  const channels = page.Channels || [];
  const orders = page.Orders || [];
  const report = page.Report || [];
  const coupons = page.Coupons || [];
  const runs = page.Runs || [];
  const subscriptions = page.Subscriptions || [];
  const tokenGroups = page.TokenGroups || [];

  const totals = useMemo(() => {
    const revCNY = report.reduce((s, r) => s + (r.Revenue || 0), 0);
    const revUSD = report.reduce((s, r) => s + (r.RevenueUSD || 0), 0);
    const paidOrders = orders.filter((o) => o.Status === 'paid').length;
    const pendingManual = orders.filter((o) => o.Status === 'pending' && o.ChannelCode === 'manual').length;
    return { revCNY, revUSD, paidOrders, pendingManual };
  }, [report, orders]);

  const openCreateProduct = () => {
    setEditing(null);
    setPName('');
    setPSlug('');
    setPType('points_pack');
    setPPrice('');
    setPCurrency('CNY');
    setPPoints('0');
    setPDays('0');
    setPSort('0');
    setPActive(true);
    setPDesc('');
    setProductSheetOpen(true);
  };

  const openEditProduct = (p: Product) => {
    setEditing(p);
    setPName(p.Name);
    setPSlug(p.Slug);
    setPType(p.Type);
    setPPrice(String(p.PriceMinor));
    setPCurrency(p.Currency);
    setPPoints(String(p.PointsAmount));
    setPDays(String(p.DurationDays));
    setPSort(String(p.Sort));
    setPActive(p.Active);
    setPDesc(p.Description || '');
    setProductSheetOpen(true);
  };

  const submitProduct = (e: React.FormEvent) => {
    e.preventDefault();
    adminPost(
      '/admin/billing/action',
      {
        action: editing ? 'update_product' : 'create_product',
        product_id: editing?.ID,
        name: pName,
        slug: pSlug,
        type: pType,
        price_minor: pPrice,
        currency: pCurrency,
        points_amount: pPoints,
        duration_days: pDays,
        sort: pSort,
        active: pActive ? '1' : '',
        description: pDesc,
      },
      csrf,
      { onSuccess: () => setProductSheetOpen(false) },
    );
  };

  const toggleToken = (id: string) => {
    setSelectedTokens((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const selectPopularTokens = () => {
    const ids: string[] = [];
    for (const g of tokenGroups) {
      for (const tok of g.Tokens || []) {
        if (tok.Popular) ids.push(tok.ID);
      }
    }
    setSelectedTokens(ids);
  };

  const orderStatusBadge = (st: string) => {
    switch (st) {
      case 'paid':
        return <Badge variant="success" dot>{t('已支付')}</Badge>;
      case 'refunded':
        return <Badge variant="warning" dot>{t('已退款')}</Badge>;
      case 'refunding':
        return <Badge variant="warning" dot>{t('退款中')}</Badge>;
      case 'pending':
        return <Badge variant="warning" dot>{t('待支付')}</Badge>;
      case 'failed':
        return <Badge variant="destructive" dot>{t('失败')}</Badge>;
      case 'closed':
        return <Badge variant="secondary">{t('已关闭')}</Badge>;
      default:
        return <Badge variant="secondary">{st}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('商业化')}
        description={t('商品、订单、支付渠道、退款、订阅、优惠券与对账报表。')}
        actions={
          <Button size="sm" onClick={openCreateProduct}>
            <Plus className="h-4 w-4" />
            {t('新建商品')}
          </Button>
        }
      />

      {page.Error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200">
          {t(page.Error)}
        </div>
      )}
      {page.TokenError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200">
          {t(page.TokenError)}
        </div>
      )}
      {page.TokenSaved && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-200">
          {t('接收币种已保存，前台支付页立即生效。')}
        </div>
      )}

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label={t('近 7 日收入 (CNY)')}
          value={formatMoney(totals.revCNY, 'CNY')}
          icon={<DollarSign className="h-4 w-4" />}
        />
        <MetricCard
          label={t('近 7 日收入 (USD)')}
          value={formatMoney(totals.revUSD, 'USD')}
          icon={<CreditCard className="h-4 w-4" />}
        />
        <MetricCard
          label={t('已支付订单')}
          value={totals.paidOrders}
          sub={`${t('最近')} ${orders.length} ${t('笔订单')}`}
          icon={<Package className="h-4 w-4" />}
        />
        <MetricCard
          label={t('待确认人工订单')}
          value={totals.pendingManual}
          sub={`${products.length} ${t('个商品')}`}
        />
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="products">{t('商品')}</TabsTrigger>
          <TabsTrigger value="orders">{t('订单')}</TabsTrigger>
          <TabsTrigger value="channels">{t('支付渠道')}</TabsTrigger>
          <TabsTrigger value="coupons">{t('优惠券')}</TabsTrigger>
          <TabsTrigger value="ops">{t('余额与对账')}</TabsTrigger>
          <TabsTrigger value="subscriptions">{t('订阅')}</TabsTrigger>
        </TabsList>

        {/* PRODUCTS TAB */}
        <TabsContent value="products" className="space-y-4">
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div>
                <CardTitle>{t('商品列表')}</CardTitle>
                <CardDescription>{products.length} {t('个商品')}</CardDescription>
              </div>
              <Button size="sm" variant="outline" onClick={openCreateProduct}>
                <Plus className="h-3.5 w-3.5" />
                {t('新建商品')}
              </Button>
            </CardHeader>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('名称')}</TableHead>
                  <TableHead>{t('类型')}</TableHead>
                  <TableHead>{t('价格')}</TableHead>
                  <TableHead>{t('积分')}</TableHead>
                  <TableHead>{t('天数')}</TableHead>
                  <TableHead>{t('状态')}</TableHead>
                  <TableHead className="text-right">{t('操作')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7}>
                      <EmptyState title={t('暂无商品')} />
                    </TableCell>
                  </TableRow>
                ) : (
                  products.map((p) => (
                    <TableRow key={p.ID}>
                      <TableCell>
                        <div className="font-medium text-foreground">{p.Name}</div>
                        <div className="font-mono text-[11px] text-muted-foreground">{p.Slug}</div>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">{p.Type}</TableCell>
                      <TableCell className="tabular-nums font-medium">{formatMoney(p.PriceMinor, p.Currency)}</TableCell>
                      <TableCell className="tabular-nums">{p.PointsAmount}</TableCell>
                      <TableCell className="tabular-nums">{p.DurationDays}</TableCell>
                      <TableCell>
                        <Badge variant={p.Active ? 'success' : 'secondary'} dot>
                          {p.Active ? t('上架') : t('下架')}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right space-x-1 whitespace-nowrap">
                        <Button variant="ghost" size="sm" onClick={() => openEditProduct(p)}>
                          <Edit3 className="h-3.5 w-3.5" />
                          {t('编辑')}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            adminPost('/admin/billing/action', {
                              action: 'toggle_product',
                              product_id: p.ID,
                              active: p.Active ? '' : '1',
                            }, csrf)
                          }
                        >
                          {p.Active ? t('下架') : t('上架')}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive"
                          onClick={async () => {
                            if (await confirm(t('确认删除该商品？已有订单的商品不能删除。'))) {
                              adminPost('/admin/billing/action', { action: 'delete_product', product_id: p.ID }, csrf);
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

          <Card>
            <CardHeader className="pb-3">
              <CardTitle>{t('近 7 日报表')}</CardTitle>
            </CardHeader>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('日期')}</TableHead>
                  <TableHead>{t('收入 (CNY)')}</TableHead>
                  <TableHead>{t('退款')}</TableHead>
                  <TableHead>{t('订单数')}</TableHead>
                  <TableHead>{t('收入 (USD)')}</TableHead>
                  <TableHead>{t('USD 订单')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {report.length === 0 ? (
                  <TableRow><TableCell colSpan={6}><EmptyState title={t('暂无数据')} /></TableCell></TableRow>
                ) : (
                  report.map((r) => (
                    <TableRow key={r.Date}>
                      <TableCell className="text-xs text-muted-foreground tabular-nums">{r.Date}</TableCell>
                      <TableCell className="tabular-nums font-medium">{formatMoney(r.Revenue, 'CNY')}</TableCell>
                      <TableCell className="tabular-nums text-destructive">{formatMoney(r.Refunded, 'CNY')}</TableCell>
                      <TableCell className="tabular-nums">{r.Orders}</TableCell>
                      <TableCell className="tabular-nums">{r.RevenueUSD ? formatMoney(r.RevenueUSD, 'USD') : '—'}</TableCell>
                      <TableCell className="tabular-nums">{r.OrdersUSD || '—'}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* CHANNELS TAB */}
        <TabsContent value="channels" className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {channels.map((ch) => (
              <Card key={ch.ID} className="flex flex-col justify-between">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted text-sm font-semibold uppercase text-foreground">
                        {ch.Name.slice(0, 1)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-semibold truncate">{t(ch.Name)}</h3>
                          <Badge variant={ch.Mode === 'live' ? 'success' : 'warning'}>
                            {ch.Mode === 'live' ? 'Live' : 'Sandbox'}
                          </Badge>
                        </div>
                        <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">{ch.Driver}</p>
                      </div>
                    </div>
                    <Switch
                      checked={ch.Enabled}
                      onCheckedChange={(checked) =>
                        adminPost('/admin/billing/channel', { channel_id: ch.ID, enabled: checked ? '1' : '' }, csrf)
                      }
                    />
                  </div>
                  <div className="mt-4 pt-3 border-t border-border flex items-center justify-between">
                    <Badge variant={ch.Enabled ? 'success' : 'secondary'} dot>
                      {ch.Enabled ? t('启用') : t('停用')}
                    </Badge>
                    <Button variant="ghost" size="sm" className="h-7 text-xs" asChild>
                      <Link href="/admin/settings#group-payment">
                        <Settings2 className="h-3.5 w-3.5" />
                        {t('配置参数')}
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {tokenGroups.length > 0 && (
            <Card>
              <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    {t('Deipay 接收币种')}
                    <Badge variant="secondary">Deipay</Badge>
                  </CardTitle>
                  <CardDescription className="mt-1">
                    {t('勾选用户可以使用的币种，系统会自动填入链与合约地址，无需手写。')}
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={selectPopularTokens}>{t('选择主流币种')}</Button>
                  <Button variant="ghost" size="sm" onClick={() => setSelectedTokens([])}>{t('清空')}</Button>
                </div>
              </CardHeader>
              <CardContent className="p-5 space-y-4">
                <div className="relative max-w-md">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={tokenQuery}
                    onChange={(e) => setTokenQuery(e.target.value)}
                    placeholder={t('搜索币种或网络，例如 USDC、Polygon…')}
                    className="pl-8 h-8 text-xs"
                  />
                </div>
                {tokenGroups.map((g) => {
                  const q = tokenQuery.trim().toLowerCase();
                  const visible = (g.Tokens || []).filter(
                    (tok) => !q || `${tok.Symbol} ${tok.Name} ${g.Chain}`.toLowerCase().includes(q),
                  );
                  if (visible.length === 0) return null;
                  return (
                    <div key={g.Chain} className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-foreground">{g.Chain}</span>
                        <span className="font-mono text-[11px] text-muted-foreground">chain {g.ChainID}</span>
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                        {visible.map((tok) => {
                          const checked = selectedTokens.includes(tok.ID);
                          return (
                            <button
                              key={tok.ID}
                              type="button"
                              onClick={() => toggleToken(tok.ID)}
                              className={cn(
                                'flex items-center justify-between rounded-lg border px-3 py-2 text-left transition-colors',
                                checked
                                  ? 'border-primary bg-primary/5'
                                  : 'border-border hover:bg-muted/40',
                              )}
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                                  <span>{tok.Symbol}</span>
                                  {tok.Popular && <Badge variant="info" className="px-1 py-0 text-[10px]">{t('常用')}</Badge>}
                                </div>
                                <div className="text-[11px] text-muted-foreground truncate">{tok.Name}</div>
                              </div>
                              <div
                                className={cn(
                                  'h-4 w-4 rounded-sm border flex items-center justify-center text-[10px]',
                                  checked ? 'border-primary bg-primary text-primary-foreground' : 'border-input',
                                )}
                              >
                                {checked ? '✓' : ''}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
                <div className="flex flex-wrap items-end justify-between gap-4 border-t border-border pt-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs">{t('账单有效期')}</Label>
                    <NativeSelect value={deadline} onChange={(e) => setDeadline(e.target.value)} className="w-40">
                      <option value="1800">30 {t('分钟')}</option>
                      <option value="3600">1 {t('小时')}</option>
                      <option value="86400">1 {t('天')}</option>
                      <option value="259200">3 {t('天')}</option>
                    </NativeSelect>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {t('已选')} {selectedTokens.length} {t('个币种')}
                    </span>
                    <Button
                      size="sm"
                      onClick={() =>
                        adminPost(
                          '/admin/billing/deipay-tokens',
                          { tokens: selectedTokens, deadline_secs: deadline, custom_deadline: '1' },
                          csrf,
                        )
                      }
                    >
                      {t('保存币种')}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* ORDERS TAB */}
        <TabsContent value="orders">
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <CardTitle>{t('订单')}</CardTitle>
              <CardDescription>{t('最近 100 条')}</CardDescription>
            </CardHeader>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('订单号')}</TableHead>
                  <TableHead>{t('用户')}</TableHead>
                  <TableHead>{t('商品')}</TableHead>
                  <TableHead>{t('金额')}</TableHead>
                  <TableHead>{t('渠道')}</TableHead>
                  <TableHead>{t('状态')}</TableHead>
                  <TableHead>{t('时间')}</TableHead>
                  <TableHead className="text-right">{t('操作')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.length === 0 ? (
                  <TableRow><TableCell colSpan={8}><EmptyState title={t('暂无订单')} /></TableCell></TableRow>
                ) : (
                  orders.map((o) => (
                    <TableRow key={o.ID}>
                      <TableCell className="font-mono text-xs whitespace-nowrap">{o.OutTradeNo}</TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">{o.UserID}</TableCell>
                      <TableCell className="font-medium">{o.ProductName}</TableCell>
                      <TableCell className="tabular-nums font-medium whitespace-nowrap">
                        {formatMoney(o.AmountMinor, o.Currency)}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">{o.ChannelCode}</TableCell>
                      <TableCell>{orderStatusBadge(o.Status)}</TableCell>
                      <TableCell className="text-xs text-muted-foreground tabular-nums whitespace-nowrap">
                        {formatDate(o.CreatedAt)}
                      </TableCell>
                      <TableCell className="text-right whitespace-nowrap space-x-1">
                        {o.Status === 'pending' && o.ChannelCode === 'manual' && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 text-xs"
                            onClick={() =>
                              adminPost('/admin/billing/action', { action: 'confirm_order', order_id: o.ID }, csrf)
                            }
                          >
                            {t('确认收款')}
                          </Button>
                        )}
                        {o.Status === 'paid' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 text-xs text-destructive hover:text-destructive"
                            onClick={async () => {
                              if (await confirm(t('确认退款？'))) {
                                adminPost('/admin/billing/refund', { order_id: o.ID, reason: '管理员退款' }, csrf);
                              }
                            }}
                          >
                            {t('退款')}
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* COUPONS TAB */}
        <TabsContent value="coupons" className="grid gap-4 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader className="pb-3"><CardTitle>{t('优惠券')}</CardTitle></CardHeader>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('代码')}</TableHead>
                  <TableHead>{t('类型/值')}</TableHead>
                  <TableHead>{t('已用/总量')}</TableHead>
                  <TableHead>{t('状态')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {coupons.length === 0 ? (
                  <TableRow><TableCell colSpan={4}><EmptyState title={t('暂无')} /></TableCell></TableRow>
                ) : (
                  coupons.map((c) => (
                    <TableRow key={c.ID}>
                      <TableCell className="font-mono text-xs font-medium">{c.Code}</TableCell>
                      <TableCell className="tabular-nums">
                        {c.Type === 'percent' ? `${c.Value}%` : formatMoney(c.Value, 'CNY')}
                      </TableCell>
                      <TableCell className="tabular-nums">{c.Used} / {c.Total}</TableCell>
                      <TableCell>
                        <Badge variant={c.Enabled ? 'success' : 'secondary'} dot>
                          {c.Enabled ? t('启用') : t('停用')}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader className="pb-3"><CardTitle>{t('创建优惠券')}</CardTitle></CardHeader>
            <CardContent>
              <form
                className="grid gap-3 sm:grid-cols-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  adminPost(
                    '/admin/billing/action',
                    {
                      action: 'create_coupon',
                      code: cCode,
                      type: cType,
                      value: cValue,
                      min_amount_minor: cMin,
                      total: cTotal,
                      ends_at: cEnds,
                    },
                    csrf,
                  );
                }}
              >
                <Input placeholder={t('优惠码')} value={cCode} onChange={(e) => setCCode(e.target.value)} required />
                <NativeSelect value={cType} onChange={(e) => setCType(e.target.value)}>
                  <option value="fixed">{t('固定金额')}</option>
                  <option value="percent">{t('折扣百分比')}</option>
                </NativeSelect>
                <Input type="number" min="1" placeholder={t('值（分/百分比）')} value={cValue} onChange={(e) => setCValue(e.target.value)} required />
                <Input type="number" min="0" placeholder={t('最低订单金额（分）')} value={cMin} onChange={(e) => setCMin(e.target.value)} />
                <Input type="number" min="0" placeholder={t('总量（0 不限）')} value={cTotal} onChange={(e) => setCTotal(e.target.value)} />
                <Input type="date" value={cEnds} onChange={(e) => setCEnds(e.target.value)} />
                <Button type="submit" className="sm:col-span-2">{t('创建优惠券')}</Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* OPS TAB */}
        <TabsContent value="ops" className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3"><CardTitle>{t('余额调整')}</CardTitle></CardHeader>
            <CardContent>
              <form
                className="space-y-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  adminPost(
                    '/admin/billing/action',
                    { action: 'adjust_balance', user_id: balUser, amount_minor: balAmount, reason: balReason },
                    csrf,
                  );
                }}
              >
                <Input placeholder={t('用户 ID')} value={balUser} onChange={(e) => setBalUser(e.target.value)} required />
                <Input type="number" placeholder={t('金额（分，可为负）')} value={balAmount} onChange={(e) => setBalAmount(e.target.value)} required />
                <Input placeholder={t('原因')} value={balReason} onChange={(e) => setBalReason(e.target.value)} required />
                <Button type="submit">{t('提交调整')}</Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle>{t('对账')}</CardTitle>
              <CardDescription>{t('按渠道与日期比对本地订单，差异会列在下方。')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <form
                className="grid gap-3 sm:grid-cols-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  adminPost(
                    '/admin/billing/action',
                    { action: 'run_reconciliation', channel_code: reconChannel, biz_date: reconDate },
                    csrf,
                  );
                }}
              >
                <NativeSelect value={reconChannel} onChange={(e) => setReconChannel(e.target.value)}>
                  <option value="alipay">{t('支付宝')}</option>
                  <option value="wechat">{t('微信支付')}</option>
                  <option value="balance">{t('站内余额')}</option>
                  <option value="manual">{t('人工')}</option>
                </NativeSelect>
                <Input type="date" value={reconDate} onChange={(e) => setReconDate(e.target.value)} required />
                <Button type="submit" variant="outline" className="sm:col-span-2">{t('执行对账')}</Button>
              </form>
              <div className="divide-y divide-border text-xs">
                {runs.length === 0 ? (
                  <p className="text-muted-foreground py-3">{t('暂无对账记录')}</p>
                ) : (
                  runs.map((r, i) => (
                    <div key={i} className="flex justify-between py-2">
                      <span>{r.BizDate} · {r.ChannelCode}</span>
                      <Badge variant={r.DiffCount > 0 ? 'destructive' : 'success'}>
                        {t('差异')} {r.DiffCount}
                      </Badge>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* SUBSCRIPTIONS TAB */}
        <TabsContent value="subscriptions">
          <Card>
            <CardHeader className="pb-3"><CardTitle>{t('订阅')}</CardTitle></CardHeader>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('用户')}</TableHead>
                  <TableHead>{t('商品')}</TableHead>
                  <TableHead>{t('状态')}</TableHead>
                  <TableHead>{t('到期')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {subscriptions.length === 0 ? (
                  <TableRow><TableCell colSpan={4}><EmptyState title={t('暂无订阅')} /></TableCell></TableRow>
                ) : (
                  subscriptions.map((s, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-mono text-xs text-muted-foreground">{s.UserID}</TableCell>
                      <TableCell className="font-mono text-xs">{s.ProductID}</TableCell>
                      <TableCell><Badge variant="secondary">{s.Status}</Badge></TableCell>
                      <TableCell className="text-xs text-muted-foreground tabular-nums">{formatDate(s.EndsAt)}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Slide-over Sheet for Product Create/Edit */}
      <Sheet open={productSheetOpen} onOpenChange={setProductSheetOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>{editing ? t('编辑商品') : t('新建商品')}</SheetTitle>
            <SheetDescription>{t('配置商品价格、货币、赠送积分或 VIP 时长。')}</SheetDescription>
          </SheetHeader>
          <form id="product-form" onSubmit={submitProduct} className="-mx-6 px-6 py-1 min-h-0 flex-1 overflow-y-auto admin-scroll space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>{t('商品名称')}</Label>
                <Input value={pName} onChange={(e) => setPName(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label>Slug</Label>
                <Input value={pSlug} onChange={(e) => setPSlug(e.target.value)} required />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label>{t('类型')}</Label>
                <NativeSelect value={pType} onChange={(e) => setPType(e.target.value)}>
                  <option value="points_pack">{t('积分包')}</option>
                  <option value="vip_plan">{t('VIP 套餐')}</option>
                  <option value="invite_pack">{t('邀请包')}</option>
                </NativeSelect>
              </div>
              <div className="space-y-1.5">
                <Label>{t('价格（分）')}</Label>
                <Input type="number" min="0" value={pPrice} onChange={(e) => setPPrice(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label>{t('货币')}</Label>
                <NativeSelect value={pCurrency} onChange={(e) => setPCurrency(e.target.value)}>
                  <option value="CNY">CNY</option>
                  <option value="USD">USD</option>
                </NativeSelect>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label>{t('赠送积分')}</Label>
                <Input type="number" min="0" value={pPoints} onChange={(e) => setPPoints(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>{t('VIP 天数')}</Label>
                <Input type="number" min="0" value={pDays} onChange={(e) => setPDays(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>{t('排序')}</Label>
                <Input type="number" value={pSort} onChange={(e) => setPSort(e.target.value)} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>{t('描述')}</Label>
              <Input value={pDesc} onChange={(e) => setPDesc(e.target.value)} />
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <Label>{t('立即上架')}</Label>
              <Switch checked={pActive} onCheckedChange={setPActive} />
            </div>
          </form>
          <SheetFooter>
            <Button variant="outline" type="button" onClick={() => setProductSheetOpen(false)}>
              {t('取消')}
            </Button>
            <Button type="submit" form="product-form">
              {editing ? t('保存修改') : t('创建商品')}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
