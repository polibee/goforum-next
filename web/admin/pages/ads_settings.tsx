import React, { useState } from 'react';
import { Link } from '@inertiajs/react';
import { Save } from 'lucide-react';
import { useAdmin } from '@/lib/admin-context';
import { adminPost } from '@/lib/utils';
import { PageHeader } from '@/components/shared/AdminPrimitives';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

interface AdsSettingsProps {
  Enabled: boolean;
  Review: boolean;
  MaxMonths: number;
  Saved: boolean;
  Error: string;
}

export default function AdsSettingsPage() {
  const { page, csrf, t } = useAdmin<AdsSettingsProps>();
  const [enabled, setEnabled] = useState(Boolean(page.Enabled));
  const [review, setReview] = useState(Boolean(page.Review));
  const [maxMonths, setMaxMonths] = useState(String(page.MaxMonths || 12));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    adminPost(
      '/admin/ads/settings',
      { enabled: enabled ? '1' : '', review: review ? '1' : '', max_months: maxMonths },
      csrf,
    );
  };

  return (
    <div className="max-w-3xl space-y-5">
      <PageHeader
        title={t('广告设置')}
        description={t('控制自助推广开关、审核策略与最长投放月数。')}
        actions={
          <Button variant="outline" size="sm" asChild>
            <Link href="/admin/ads/slots">{t('前往广告位管理')}</Link>
          </Button>
        }
      />

      {page.Saved && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-200">
          {t('广告设置已保存。')}
        </div>
      )}
      {page.Error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200">
          {t(page.Error)}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle>{t('自助推广')}</CardTitle>
            <CardDescription>{t('用户可通过 /promote 页面按月自助购买广告位。')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between rounded-lg border border-border p-3.5">
              <div className="space-y-0.5 pr-4">
                <Label>{t('开放用户自助购买广告位')}</Label>
                <p className="text-xs text-muted-foreground">{t('关闭后 /promote 仅显示说明，不能提交订单。')}</p>
              </div>
              <Switch checked={enabled} onCheckedChange={setEnabled} />
            </div>

            <div className="flex items-center justify-between rounded-lg border border-border p-3.5">
              <div className="space-y-0.5 pr-4">
                <Label>{t('自助广告先审核后投放')}</Label>
                <p className="text-xs text-muted-foreground">{t('关闭时购买后立即投放，管理员可随时下架或封禁。')}</p>
              </div>
              <Switch checked={review} onCheckedChange={setReview} />
            </div>

            <div className="max-w-[180px] space-y-1.5">
              <Label>{t('最长投放月数')}</Label>
              <Input type="number" min="1" max="36" value={maxMonths} onChange={(e) => setMaxMonths(e.target.value)} />
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button type="submit">
            <Save className="h-3.5 w-3.5" />
            {t('保存设置')}
          </Button>
        </div>
      </form>
    </div>
  );
}
