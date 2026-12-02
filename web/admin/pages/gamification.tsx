import React, { useState } from 'react';
import { Award, Coins, Gift, TrendingUp } from 'lucide-react';
import { useAdmin } from '@/lib/admin-context';
import { adminPost, formatDate } from '@/lib/utils';
import { EmptyState, MetricCard, PageHeader } from '@/components/shared/AdminPrimitives';
import { useConfirm } from '@/components/shared/ConfirmProvider';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

interface Rule { ID: string; Code: string; Name: string; Points: number; DailyLimit: number; Enabled: boolean }
interface Level { Level: number; Name: string; MinPoints: number; Color: string }
interface BadgeItem { ID: string; Name: string; Slug: string }
interface Invite { Code: string; Status: string }
interface Lottery { ID: string; Title: string; Prize: string; WinnerCount: number; Status: string; EndsAt?: string | null }
interface Bounty { ID: string; TopicID: string; Amount: number; Status: string }

interface GamificationProps {
  Rules: Rule[];
  Levels: Level[];
  Badges: BadgeItem[];
  Invites: Invite[];
  Lotteries: Lottery[];
  Bounties: Bounty[];
  Error: string;
}

function RuleRowForm({ rule, csrf, t }: { rule: Rule; csrf: string; t: (s: string) => string }) {
  const [points, setPoints] = useState(String(rule.Points));
  const [limit, setLimit] = useState(String(rule.DailyLimit));
  const [enabled, setEnabled] = useState(rule.Enabled);

  return (
    <form
      className="grid items-center gap-3 px-4 py-3 sm:grid-cols-12"
      onSubmit={(e) => {
        e.preventDefault();
        adminPost('/admin/gamification/action', {
          action: 'update_rule',
          rule_id: rule.ID,
          points,
          daily_limit: limit,
          enabled: enabled ? '1' : '',
        }, csrf);
      }}
    >
      <div className="sm:col-span-4">
        <div className="text-[13px] font-medium text-foreground">{rule.Name}</div>
        <div className="font-mono text-[11px] text-muted-foreground">{rule.Code}</div>
      </div>
      <div className="sm:col-span-2">
        <Input type="number" value={points} onChange={(e) => setPoints(e.target.value)} className="h-8 text-xs tabular-nums" />
      </div>
      <div className="sm:col-span-2">
        <Input type="number" value={limit} onChange={(e) => setLimit(e.target.value)} className="h-8 text-xs tabular-nums" />
      </div>
      <div className="sm:col-span-2 flex items-center gap-2">
        <Switch checked={enabled} onCheckedChange={setEnabled} />
        <span className="text-xs text-muted-foreground">{enabled ? t('启用') : t('停用')}</span>
      </div>
      <div className="sm:col-span-2 flex justify-end">
        <Button type="submit" variant="outline" size="sm" className="h-8 text-xs">{t('保存')}</Button>
      </div>
    </form>
  );
}

function LevelRowForm({ lvl, csrf, t }: { lvl: Level; csrf: string; t: (s: string) => string }) {
  const [name, setName] = useState(lvl.Name);
  const [minPoints, setMinPoints] = useState(String(lvl.MinPoints));
  const [color, setColor] = useState(lvl.Color || '');

  return (
    <form
      className="grid items-center gap-3 px-4 py-3 sm:grid-cols-12"
      onSubmit={(e) => {
        e.preventDefault();
        adminPost('/admin/gamification/action', {
          action: 'update_level',
          level: lvl.Level,
          name,
          min_points: minPoints,
          color,
        }, csrf);
      }}
    >
      <div className="sm:col-span-2">
        <Badge variant="outline" className="font-mono">Lv{lvl.Level}</Badge>
      </div>
      <div className="sm:col-span-4">
        <Input value={name} onChange={(e) => setName(e.target.value)} className="h-8 text-xs" />
      </div>
      <div className="sm:col-span-2">
        <Input type="number" value={minPoints} onChange={(e) => setMinPoints(e.target.value)} className="h-8 text-xs tabular-nums" />
      </div>
      <div className="sm:col-span-2">
        <Input value={color} onChange={(e) => setColor(e.target.value)} className="h-8 font-mono text-xs" placeholder="#2563eb" />
      </div>
      <div className="sm:col-span-2 flex justify-end">
        <Button type="submit" variant="outline" size="sm" className="h-8 text-xs">{t('保存')}</Button>
      </div>
    </form>
  );
}

function BountySettleForm({ id, csrf, t }: { id: string; csrf: string; t: (s: string) => string }) {
  const [postId, setPostId] = useState('');
  const confirm = useConfirm();
  return (
    <div className="inline-flex items-center gap-1.5">
      <Input value={postId} onChange={(e) => setPostId(e.target.value)} placeholder={t('采纳回复 ID')} className="h-7 w-36 text-xs" />
      <Button
        size="sm"
        variant="outline"
        className="h-7 text-xs"
        onClick={() => adminPost('/admin/gamification/action', { action: 'settle_bounty', bounty_id: id, post_id: postId }, csrf)}
      >
        {t('结算')}
      </Button>
      <Button
        size="sm"
        variant="ghost"
        className="h-7 text-xs text-destructive"
        onClick={async () => {
          if (await confirm(t('确认退还该悬赏金额？'))) {
            adminPost('/admin/gamification/action', { action: 'refund_bounty', bounty_id: id }, csrf);
          }
        }}
      >
        {t('退款')}
      </Button>
    </div>
  );
}

export default function GamificationPage() {
  const { page, csrf, t } = useAdmin<GamificationProps>();
  const rules = page.Rules || [];
  const levels = page.Levels || [];
  const badges = page.Badges || [];
  const invites = page.Invites || [];
  const lotteries = page.Lotteries || [];
  const bounties = page.Bounties || [];

  const [bName, setBName] = useState('');
  const [bSlug, setBSlug] = useState('');
  const [bDesc, setBDesc] = useState('');

  const [lTitle, setLTitle] = useState('');
  const [lPrize, setLPrize] = useState('');
  const [lWinners, setLWinners] = useState('1');
  const [lCost, setLCost] = useState('0');
  const [lMinLevel, setLMinLevel] = useState('0');
  const [lEnds, setLEnds] = useState('');

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('运营面板')}
        description={t('积分规则、等级、徽章、邀请、抽奖与悬赏。')}
      />

      {page.Error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200">
          {t(page.Error)}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label={t('积分规则')} value={rules.length} icon={<Coins className="h-4 w-4" />} />
        <MetricCard label={t('等级')} value={levels.length} icon={<TrendingUp className="h-4 w-4" />} />
        <MetricCard label={t('徽章')} value={badges.length} icon={<Award className="h-4 w-4" />} />
        <MetricCard label={t('悬赏')} value={bounties.length} icon={<Gift className="h-4 w-4" />} />
      </div>

      <Tabs defaultValue="rules">
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="rules">{t('积分规则')}</TabsTrigger>
          <TabsTrigger value="levels">{t('等级阈值')}</TabsTrigger>
          <TabsTrigger value="badges">{t('徽章')}</TabsTrigger>
          <TabsTrigger value="invites">{t('邀请')}</TabsTrigger>
          <TabsTrigger value="lotteries">{t('抽奖')}</TabsTrigger>
          <TabsTrigger value="bounties">{t('悬赏')}</TabsTrigger>
        </TabsList>

        <TabsContent value="rules">
          <Card className="overflow-hidden">
            <CardHeader className="border-b border-border py-3">
              <CardTitle>{t('积分规则')}</CardTitle>
              <CardDescription>{t('积分可为负；每日上限 0 表示不限')}</CardDescription>
            </CardHeader>
            <div className="divide-y divide-border">
              {rules.length === 0 ? <EmptyState title={t('暂无积分规则')} /> : rules.map((r) => <RuleRowForm key={r.ID} rule={r} csrf={csrf} t={t} />)}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="levels">
          <Card className="overflow-hidden">
            <CardHeader className="border-b border-border py-3">
              <CardTitle>{t('等级阈值')}</CardTitle>
              <CardDescription>{t('达到最低积分自动升级')}</CardDescription>
            </CardHeader>
            <div className="divide-y divide-border">
              {levels.length === 0 ? <EmptyState title={t('暂无等级')} /> : levels.map((l) => <LevelRowForm key={l.Level} lvl={l} csrf={csrf} t={t} />)}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="badges" className="grid gap-4 lg:grid-cols-12">
          <Card className="lg:col-span-5">
            <CardHeader className="pb-3"><CardTitle>{t('新建徽章')}</CardTitle></CardHeader>
            <CardContent>
              <form
                className="space-y-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  adminPost('/admin/gamification/action', { action: 'create_badge', name: bName, slug: bSlug, description: bDesc }, csrf, {
                    onSuccess: () => { setBName(''); setBSlug(''); setBDesc(''); },
                  });
                }}
              >
                <div className="space-y-1.5"><Label>{t('名称')}</Label><Input value={bName} onChange={(e) => setBName(e.target.value)} required /></div>
                <div className="space-y-1.5"><Label>Slug</Label><Input value={bSlug} onChange={(e) => setBSlug(e.target.value)} className="font-mono text-xs" /></div>
                <div className="space-y-1.5"><Label>{t('描述')}</Label><Input value={bDesc} onChange={(e) => setBDesc(e.target.value)} /></div>
                <Button type="submit" size="sm" className="w-full">{t('新建徽章')}</Button>
              </form>
            </CardContent>
          </Card>
          <Card className="lg:col-span-7">
            <CardHeader className="pb-3"><CardTitle>{t('已有徽章')} ({badges.length})</CardTitle></CardHeader>
            <CardContent>
              {badges.length === 0 ? (
                <EmptyState title={t('还没有徽章')} />
              ) : (
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {badges.map((b) => (
                    <div key={b.ID} className="flex items-center gap-2.5 rounded-lg border border-border p-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-md bg-muted text-sm">🏅</span>
                      <div className="min-w-0">
                        <div className="text-xs font-medium truncate">{b.Name}</div>
                        <div className="font-mono text-[11px] text-muted-foreground truncate">{b.Slug}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="invites">
          <Card className="overflow-hidden">
            <CardHeader className="border-b border-border py-3"><CardTitle>{t('邀请')} ({invites.length})</CardTitle></CardHeader>
            <div className="divide-y divide-border max-h-96 overflow-y-auto">
              {invites.length === 0 ? (
                <EmptyState title={t('暂无邀请')} />
              ) : (
                invites.map((inv, idx) => (
                  <div key={idx} className="flex items-center justify-between px-4 py-2.5 text-xs">
                    <span className="font-mono">{inv.Code}</span>
                    <Badge variant={inv.Status === 'used' ? 'success' : inv.Status === 'expired' ? 'secondary' : 'info'}>
                      {inv.Status === 'used' ? t('已使用') : inv.Status === 'expired' ? t('已过期') : t('待使用')}
                    </Badge>
                  </div>
                ))
              )}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="lotteries" className="grid gap-4 lg:grid-cols-12">
          <Card className="lg:col-span-5">
            <CardHeader className="pb-3"><CardTitle>{t('创建抽奖')}</CardTitle></CardHeader>
            <CardContent>
              <form
                className="grid gap-3 grid-cols-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  adminPost('/admin/gamification/action', {
                    action: 'create_lottery',
                    title: lTitle,
                    prize: lPrize,
                    winner_count: lWinners,
                    entry_cost: lCost,
                    min_level: lMinLevel,
                    ends_at: lEnds,
                  }, csrf);
                }}
              >
                <div className="col-span-2 space-y-1.5"><Label>{t('标题')}</Label><Input value={lTitle} onChange={(e) => setLTitle(e.target.value)} required /></div>
                <div className="col-span-2 space-y-1.5"><Label>{t('奖品')}</Label><Input value={lPrize} onChange={(e) => setLPrize(e.target.value)} required /></div>
                <div className="space-y-1.5"><Label>{t('名额')}</Label><Input type="number" value={lWinners} onChange={(e) => setLWinners(e.target.value)} /></div>
                <div className="space-y-1.5"><Label>{t('消耗积分')}</Label><Input type="number" value={lCost} onChange={(e) => setLCost(e.target.value)} /></div>
                <div className="space-y-1.5"><Label>{t('最低等级')}</Label><Input type="number" value={lMinLevel} onChange={(e) => setLMinLevel(e.target.value)} /></div>
                <div className="space-y-1.5"><Label>{t('截止时间')}</Label><Input type="datetime-local" value={lEnds} onChange={(e) => setLEnds(e.target.value)} /></div>
                <Button type="submit" size="sm" className="col-span-2">{t('创建抽奖')}</Button>
              </form>
            </CardContent>
          </Card>
          <Card className="lg:col-span-7">
            <CardHeader className="pb-3"><CardTitle>{t('抽奖列表')} ({lotteries.length})</CardTitle></CardHeader>
            <CardContent className="space-y-2.5">
              {lotteries.length === 0 ? (
                <EmptyState title={t('暂无抽奖')} />
              ) : (
                lotteries.map((lot) => (
                  <div key={lot.ID} className="flex items-center justify-between gap-3 rounded-lg border border-border p-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold truncate">{lot.Title}</span>
                        <Badge variant={lot.Status === 'open' ? 'success' : 'secondary'}>
                          {lot.Status === 'open' ? t('进行中') : t('已开奖')}
                        </Badge>
                      </div>
                      <div className="mt-0.5 text-xs text-muted-foreground">
                        {lot.Prize} · {lot.WinnerCount} {t('个名额')} {lot.EndsAt ? `· ${formatDate(lot.EndsAt)}` : ''}
                      </div>
                    </div>
                    {lot.Status === 'open' && (
                      <Button
                        size="sm"
                        className="h-7 text-xs shrink-0"
                        onClick={() => adminPost('/admin/gamification/action', { action: 'draw_lottery', lottery_id: lot.ID }, csrf)}
                      >
                        {t('开奖')}
                      </Button>
                    )}
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="bounties">
          <Card className="overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('主题')}</TableHead>
                  <TableHead>{t('金额')}</TableHead>
                  <TableHead>{t('状态')}</TableHead>
                  <TableHead className="text-right">{t('操作')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bounties.length === 0 ? (
                  <TableRow><TableCell colSpan={4}><EmptyState title={t('暂无悬赏')} /></TableCell></TableRow>
                ) : (
                  bounties.map((b) => (
                    <TableRow key={b.ID}>
                      <TableCell className="font-mono text-xs">{b.TopicID}</TableCell>
                      <TableCell className="tabular-nums font-medium">{b.Amount}</TableCell>
                      <TableCell>
                        <Badge variant={b.Status === 'settled' ? 'success' : b.Status === 'funded' ? 'info' : 'secondary'}>
                          {b.Status === 'funded' ? t('待结算') : b.Status === 'settled' ? t('已结算') : t('已退款')}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {b.Status === 'funded' ? <BountySettleForm id={b.ID} csrf={csrf} t={t} /> : '—'}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
