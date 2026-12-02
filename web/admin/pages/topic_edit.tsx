import React, { useState } from 'react';
import { Link } from '@inertiajs/react';
import { ArrowLeft, ExternalLink, Save } from 'lucide-react';
import { useAdmin } from '@/lib/admin-context';
import { adminPost } from '@/lib/utils';
import { PageHeader } from '@/components/shared/AdminPrimitives';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { NativeSelect } from '@/components/ui/native-select';

interface TopicEditProps {
  Topic: {
    ID: string;
    Number: number;
    Title: string;
    CategoryID: string;
    Status: string;
  };
  Categories: { ID: string; Name: string }[];
  FirstPost?: { ID: string; Raw: string } | null;
  Error: string;
}

export default function TopicEditPage() {
  const { page, csrf, path, t } = useAdmin<TopicEditProps>();
  const topic = page.Topic;

  const [title, setTitle] = useState(topic?.Title || '');
  const [categoryId, setCategoryId] = useState(topic?.CategoryID || '');
  const [status, setStatus] = useState(topic?.Status || 'open');
  const [body, setBody] = useState(page.FirstPost?.Raw || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    adminPost(
      path,
      {
        title,
        category_id: categoryId,
        status,
        first_post_id: page.FirstPost?.ID,
        body: page.FirstPost ? body : undefined,
      },
      csrf,
    );
  };

  return (
    <div className="max-w-3xl space-y-5">
      <Link href="/admin/topics" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-3.5 w-3.5" />
        {t('返回主题管理')}
      </Link>

      <PageHeader
        title={t('编辑主题')}
        description={t('修改标题、板块、状态与首楼正文。')}
        actions={
          topic && (
            <Button variant="outline" size="sm" asChild>
              <a href={`/t/${topic.Number}`} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-3.5 w-3.5" />
                {t('查看主题')}
              </a>
            </Button>
          )
        }
      />

      {page.Error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200">
          {t(page.Error)}
        </div>
      )}

      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2 space-y-1.5">
                <Label htmlFor="title">{t('标题')}</Label>
                <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="category">{t('板块')}</Label>
                <NativeSelect id="category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                  {(page.Categories || []).map((c) => (
                    <option key={c.ID} value={c.ID}>{c.Name}</option>
                  ))}
                </NativeSelect>
              </div>
            </div>

            {page.FirstPost && (
              <div className="space-y-1.5">
                <Label htmlFor="body">{t('正文（Markdown）')}</Label>
                <Textarea
                  id="body"
                  rows={14}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className="font-mono text-xs"
                />
                <p className="text-xs text-muted-foreground">
                  {t('支持 Markdown；保存后会记录一次编辑修订，并重新渲染正文。')}
                </p>
              </div>
            )}

            <div className="max-w-xs space-y-1.5">
              <Label htmlFor="status">{t('状态')}</Label>
              <NativeSelect id="status" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="open">{t('开放')}</option>
                <option value="closed">{t('关闭')}</option>
                <option value="archived">{t('归档')}</option>
                <option value="hidden">{t('隐藏')}</option>
                <option value="pending">{t('待审核')}</option>
              </NativeSelect>
            </div>

            <div className="flex justify-end gap-2 border-t border-border pt-4">
              <Button variant="outline" asChild>
                <Link href="/admin/topics">{t('取消')}</Link>
              </Button>
              <Button type="submit">
                <Save className="h-3.5 w-3.5" />
                {t('保存修改')}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
