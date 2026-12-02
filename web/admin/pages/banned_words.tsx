import React, { useState } from 'react';
import { Ban, Plus, ShieldAlert, ShieldBan, Trash2 } from 'lucide-react';
import { useAdmin } from '@/lib/admin-context';
import { adminPost, adminVisit } from '@/lib/utils';
import { EmptyState, PageHeader, Pagination } from '@/components/shared/AdminPrimitives';
import { useConfirm } from '@/components/shared/ConfirmProvider';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';

interface BannedWordRow {
  ID: string;
  Word: string;
  MatchType: string;
  Action: string;
  Enabled: boolean;
}

interface BannedWordsProps {
  Rows: BannedWordRow[];
  Total: number;
  Page: number;
  TotalPages: number;
  Error: string;
}

export default function BannedWordsPage() {
  const { page, csrf, t } = useAdmin<BannedWordsProps>();
  const confirm = useConfirm();
  const rows = page.Rows || [];
  const [word, setWord] = useState('');
  const [matchType, setMatchType] = useState('contains');
  const [action, setAction] = useState('block');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    adminPost('/admin/banned-words', { word, match_type: matchType, action }, csrf, {
      onSuccess: () => setWord(''),
    });
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('敏感词')}
        description={t('命中后可直接拦截，或转入审核队列。')}
        actions={
          <Badge variant="secondary" className="h-7 px-2.5 text-xs tabular-nums">
            {page.Total} {t('个敏感词')}
          </Badge>
        }
      />

      {page.Error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200">
          {t(page.Error)}
        </div>
      )}

      <Card>
        <CardContent className="p-4">
          <form onSubmit={handleAdd} className="grid gap-3 sm:grid-cols-12 items-end">
            <div className="sm:col-span-5 space-y-1.5">
              <Label>{t('词/正则')}</Label>
              <Input value={word} onChange={(e) => setWord(e.target.value)} placeholder={t('输入敏感词或正则表达式')} required />
            </div>
            <div className="sm:col-span-3 space-y-1.5">
              <Label>{t('匹配')}</Label>
              <NativeSelect value={matchType} onChange={(e) => setMatchType(e.target.value)}>
                <option value="contains">{t('包含')}</option>
                <option value="exact">{t('完全匹配')}</option>
                <option value="regex">{t('正则')}</option>
              </NativeSelect>
            </div>
            <div className="sm:col-span-2 space-y-1.5">
              <Label>{t('动作')}</Label>
              <NativeSelect value={action} onChange={(e) => setAction(e.target.value)}>
                <option value="block">{t('拦截')}</option>
                <option value="review">{t('转审核')}</option>
              </NativeSelect>
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" className="w-full">
                <Plus className="h-4 w-4" />
                {t('添加')}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {rows.length === 0 ? (
        <Card>
          <EmptyState icon={<ShieldBan className="h-5 w-5" />} title={t('还没有敏感词')} />
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map((r) => (
            <Card key={r.ID} className="flex items-center justify-between gap-3 p-3.5">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={
                    r.Action === 'block'
                      ? 'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-300'
                      : 'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-300'
                  }
                >
                  {r.Action === 'block' ? <Ban className="h-4 w-4" /> : <ShieldAlert className="h-4 w-4" />}
                </div>
                <div className="min-w-0">
                  <div className="font-mono text-[13px] font-medium truncate">{r.Word}</div>
                  <div className="mt-1 flex flex-wrap items-center gap-1">
                    <Badge variant="outline">
                      {r.MatchType === 'contains' ? t('包含') : r.MatchType === 'exact' ? t('完全匹配') : t('正则')}
                    </Badge>
                    <Badge variant={r.Action === 'block' ? 'destructive' : 'warning'}>
                      {r.Action === 'block' ? t('拦截') : t('转审核')}
                    </Badge>
                  </div>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-muted-foreground hover:text-destructive shrink-0"
                onClick={async () => {
                  if (await confirm(t('确认删除该敏感词？'))) {
                    adminPost(`/admin/banned-words/${r.ID}/delete`, {}, csrf);
                  }
                }}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </Card>
          ))}
        </div>
      )}

      {page.TotalPages > 1 && (
        <Card className="overflow-hidden">
          <Pagination
            page={page.Page}
            totalPages={page.TotalPages}
            total={page.Total}
            onPageChange={(p) => adminVisit('/admin/banned-words', { page: p })}
          />
        </Card>
      )}
    </div>
  );
}
