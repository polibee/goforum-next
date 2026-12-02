import React, { useState } from 'react';
import { Link } from '@inertiajs/react';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { useAdmin } from '@/lib/admin-context';
import { adminPost } from '@/lib/utils';
import { EmptyState, PageHeader } from '@/components/shared/AdminPrimitives';
import { useConfirm } from '@/components/shared/ConfirmProvider';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { NativeSelect } from '@/components/ui/native-select';

interface SitePageItem {
  ID: string;
  Title: string;
  Slug: string;
  Status: string;
  BodyRaw?: string;
  SEOTitle?: string;
  SEODescription?: string;
}

interface NavItem {
  ID: string;
  Location: string;
  Label: string;
  URL: string;
  Permission: string;
  Section: string;
  Sort: number;
  Enabled: boolean;
}

interface WidgetItem {
  ID: string;
  Title: string;
  Type: string;
  Body: string;
  Sort: number;
  Enabled: boolean;
}

interface SiteProps {
  Error: string;
  Pages: SitePageItem[];
  Editing?: SitePageItem | null;
  NavHeader: NavItem[];
  NavFooter: NavItem[];
  EditingNav?: NavItem | null;
  Widgets: WidgetItem[];
  EditingWidget?: WidgetItem | null;
}

export default function SitePage() {
  const { page, csrf, t } = useAdmin<SiteProps>();
  const confirm = useConfirm();

  const [pTitle, setPTitle] = useState(page.Editing?.Title || '');
  const [pSlug, setPSlug] = useState(page.Editing?.Slug || '');
  const [pBody, setPBody] = useState(page.Editing?.BodyRaw || '');
  const [pSeoTitle, setPSeoTitle] = useState(page.Editing?.SEOTitle || '');
  const [pSeoDesc, setPSeoDesc] = useState(page.Editing?.SEODescription || '');
  const [pStatus, setPStatus] = useState(page.Editing?.Status || 'published');

  const [nLoc, setNLoc] = useState(page.EditingNav?.Location || 'header');
  const [nLabel, setNLabel] = useState(page.EditingNav?.Label || '');
  const [nUrl, setNUrl] = useState(page.EditingNav?.URL || '');
  const [nPerm, setNPerm] = useState(page.EditingNav?.Permission || '');
  const [nSec, setNSec] = useState(page.EditingNav?.Section || '');
  const [nSort, setNSort] = useState(String(page.EditingNav?.Sort ?? 0));
  const [nEnabled, setNEnabled] = useState(page.EditingNav ? page.EditingNav.Enabled : true);

  const [wTitle, setWTitle] = useState(page.EditingWidget?.Title || '');
  const [wType, setWType] = useState(page.EditingWidget?.Type || 'links');
  const [wSort, setWSort] = useState(String(page.EditingWidget?.Sort ?? 0));
  const [wEnabled, setWEnabled] = useState(page.EditingWidget ? page.EditingWidget.Enabled : true);
  const [wBody, setWBody] = useState(page.EditingWidget?.Body || '');

  const allNav = [...(page.NavHeader || []), ...(page.NavFooter || [])];

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('页面与导航')}
        description={t('静态页（关于/隐私/条款等）与顶部、页脚导航、侧边栏卡片。')}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" size="sm" asChild><Link href="/admin/pages">{t('静态页面')}</Link></Button>
            <Button variant="outline" size="sm" asChild><Link href="/admin/nav/header">{t('页眉导航')}</Link></Button>
            <Button variant="outline" size="sm" asChild><Link href="/admin/sidebar">{t('侧边栏卡片')}</Link></Button>
          </div>
        }
      />

      {page.Error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200">
          {t(page.Error)}
        </div>
      )}

      {/* Static Pages */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3"><CardTitle>{t('静态页面')}</CardTitle></CardHeader>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('标题')}</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>{t('状态')}</TableHead>
                <TableHead className="text-right">{t('操作')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(page.Pages || []).length === 0 ? (
                <TableRow><TableCell colSpan={4}><EmptyState title={t('暂无页面')} /></TableCell></TableRow>
              ) : (
                (page.Pages || []).map((p) => (
                  <TableRow key={p.ID}>
                    <TableCell className="font-medium">{p.Title}</TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">/{p.Slug}</TableCell>
                    <TableCell>
                      <Badge variant={p.Status === 'published' ? 'success' : 'secondary'} dot>
                        {p.Status === 'published' ? t('已发布') : t('草稿')}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" className="h-7 text-xs" asChild>
                        <Link href={`/admin/pages/${p.Slug}/edit`}><Edit3 className="h-3.5 w-3.5" /> {t('编辑')}</Link>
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
            <CardTitle>{page.Editing ? t('编辑页面') : t('新建页面')}</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                adminPost('/admin/pages', {
                  id: page.Editing?.ID,
                  title: pTitle,
                  slug: pSlug,
                  body: pBody,
                  seo_title: pSeoTitle,
                  seo_description: pSeoDesc,
                  status: pStatus,
                }, csrf);
              }}
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <Input placeholder={t('标题')} value={pTitle} onChange={(e) => setPTitle(e.target.value)} required />
                <Input placeholder="slug" value={pSlug} onChange={(e) => setPSlug(e.target.value)} required />
              </div>
              <Textarea rows={6} className="font-mono text-xs" placeholder={t('Markdown 正文')} value={pBody} onChange={(e) => setPBody(e.target.value)} />
              <div className="grid gap-3 sm:grid-cols-3">
                <Input placeholder={t('SEO 标题（可选）')} value={pSeoTitle} onChange={(e) => setPSeoTitle(e.target.value)} />
                <Input placeholder={t('SEO 描述（可选）')} value={pSeoDesc} onChange={(e) => setPSeoDesc(e.target.value)} />
                <NativeSelect value={pStatus} onChange={(e) => setPStatus(e.target.value)}>
                  <option value="published">{t('发布')}</option>
                  <option value="draft">{t('草稿')}</option>
                </NativeSelect>
              </div>
              <Button type="submit" size="sm">
                <Plus className="h-3.5 w-3.5" />
                {page.Editing ? t('保存修改') : t('创建页面')}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Navigation */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle>{t('导航菜单')}</CardTitle>
          <CardDescription>{t('管理页眉与页脚链接。')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form
            className="grid gap-2 sm:grid-cols-6 items-center"
            onSubmit={(e) => {
              e.preventDefault();
              adminPost('/admin/nav/action', {
                action: page.EditingNav ? 'update' : 'create',
                id: page.EditingNav?.ID,
                location: nLoc,
                label: nLabel,
                url: nUrl,
                permission: nPerm,
                section: nSec,
                sort: nSort,
                enabled: nEnabled ? '1' : '',
              }, csrf);
            }}
          >
            <NativeSelect value={nLoc} onChange={(e) => setNLoc(e.target.value)}>
              <option value="header">{t('页眉')}</option>
              <option value="footer">{t('页脚')}</option>
            </NativeSelect>
            <Input placeholder={t('名称')} value={nLabel} onChange={(e) => setNLabel(e.target.value)} required />
            <Input placeholder="/path" value={nUrl} onChange={(e) => setNUrl(e.target.value)} className="sm:col-span-2" required />
            <Input type="number" placeholder={t('排序')} value={nSort} onChange={(e) => setNSort(e.target.value)} />
            <Button type="submit" size="sm">{page.EditingNav ? t('保存修改') : t('添加菜单')}</Button>
          </form>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('位置')}</TableHead>
                <TableHead>{t('名称')}</TableHead>
                <TableHead>{t('链接')}</TableHead>
                <TableHead>{t('排序')}</TableHead>
                <TableHead>{t('状态')}</TableHead>
                <TableHead className="text-right">{t('操作')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allNav.length === 0 ? (
                <TableRow><TableCell colSpan={6}><EmptyState title={t('暂无自定义菜单')} /></TableCell></TableRow>
              ) : (
                allNav.map((n) => (
                  <TableRow key={n.ID}>
                    <TableCell className="text-xs text-muted-foreground">{n.Location === 'header' ? t('页眉') : t('页脚')}</TableCell>
                    <TableCell className="font-medium">{n.Label}</TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">{n.URL}</TableCell>
                    <TableCell className="tabular-nums">{n.Sort}</TableCell>
                    <TableCell>
                      <Badge variant={n.Enabled ? 'success' : 'secondary'} dot>{n.Enabled ? t('启用') : t('停用')}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive hover:text-destructive"
                        onClick={async () => {
                          if (await confirm(t('确认删除？'))) {
                            adminPost('/admin/nav/action', { action: 'delete', id: n.ID }, csrf);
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
        </CardContent>
      </Card>

      {/* Sidebar Widgets */}
      <Card>
        <CardHeader className="pb-3"><CardTitle>{t('侧边栏卡片')}</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <form
            className="grid gap-3 sm:grid-cols-4 items-center"
            onSubmit={(e) => {
              e.preventDefault();
              adminPost('/admin/sidebar/action', {
                action: page.EditingWidget ? 'update' : 'create',
                id: page.EditingWidget?.ID,
                title: wTitle,
                type: wType,
                sort: wSort,
                enabled: wEnabled ? '1' : '',
                body: wBody,
              }, csrf);
            }}
          >
            <Input placeholder={t('卡片标题')} value={wTitle} onChange={(e) => setWTitle(e.target.value)} className="sm:col-span-2" required />
            <NativeSelect value={wType} onChange={(e) => setWType(e.target.value)}>
              <option value="links">{t('链接列表')}</option>
              <option value="text">{t('文本')}</option>
            </NativeSelect>
            <div className="flex items-center gap-2">
              <Switch checked={wEnabled} onCheckedChange={setWEnabled} />
              <Label className="text-xs">{t('启用')}</Label>
            </div>
            <Textarea rows={3} className="font-mono text-xs sm:col-span-3" value={wBody} onChange={(e) => setWBody(e.target.value)} placeholder={t('新手指南|/about')} />
            <Button type="submit" size="sm">{page.EditingWidget ? t('保存修改') : t('添加卡片')}</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
