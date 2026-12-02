import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Code2, Loader2, RotateCcw, Save, Search, AlertTriangle, Upload } from 'lucide-react';
import { useAdmin } from '@/lib/admin-context';
import { adminPost, cn } from '@/lib/utils';
import { PageHeader, EmptyState } from '@/components/shared/AdminPrimitives';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { NativeSelect } from '@/components/ui/native-select';

interface SettingItem {
  Key: string;
  Group: string;
  Type: string;
  Label: string;
  Description: string;
  Secret: boolean;
  Configured?: boolean;
  Restart?: boolean;
  RegisterURL?: string;
  Enum?: string[];
  EnumLabels?: Record<string, string>;
  Value: any;
  Default?: any;
}

interface SettingsGroup {
  Key: string;
  Label: string;
  Hint: string;
  Items: SettingItem[];
}

interface SettingsProps {
  Groups: SettingsGroup[];
  Saved: boolean;
  Error: string;
  SecretErrors?: string[];
}

function serializeValue(item: SettingItem): string {
  if (item.Secret || item.Type === 'secret') return '';
  if (item.Type === 'bool') return item.Value ? 'true' : 'false';
  if (item.Type === 'json') {
    if (typeof item.Value === 'string') return item.Value;
    try {
      return JSON.stringify(item.Value ?? item.Default ?? {}, null, 2);
    } catch {
      return '';
    }
  }
  if (item.Value === undefined || item.Value === null) return '';
  return String(item.Value);
}

function ImageSettingField({
  id,
  settingKey,
  label,
  value,
  csrf,
  t,
  onChange,
}: {
  id: string;
  settingKey: string;
  label: string;
  value: string;
  csrf: string;
  t: (s: string) => string;
  onChange: (next: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('_csrf', csrf);
      const res = await fetch('/admin/settings/upload', {
        method: 'POST',
        headers: { 'X-CSRF-Token': csrf, Accept: 'application/json' },
        body: fd,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg =
          data?.error?.fields?.file ||
          data?.error?.message ||
          t('上传失败，请检查文件格式和大小');
        setUploadError(t(msg));
        return;
      }
      if (data?.url) {
        onChange(data.url);
      }
    } catch {
      setUploadError(t('上传失败，请检查网络连接'));
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const accept =
    settingKey === 'site.theme.favicon'
      ? '.ico,.png,.svg,.webp,image/x-icon,image/png,image/svg+xml,image/webp'
      : '.png,.jpg,.jpeg,.webp,.gif,.svg,image/*';

  return (
    <div className="w-full sm:max-w-md space-y-2">
      <div className="flex items-center gap-2">
        <Input
          id={id}
          type="text"
          value={value}
          placeholder="https://... /uploads/..."
          onChange={(e) => onChange(e.target.value)}
          className="font-mono text-xs flex-1"
        />
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleFile}
          className="hidden"
          aria-label={t('上传图片')}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="h-9 px-3 text-xs shrink-0"
        >
          {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
          {uploading ? t('上传中…') : t('上传')}
        </Button>
        {value && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-9 px-2 text-xs shrink-0 text-muted-foreground"
            onClick={() => onChange('')}
          >
            {t('清除')}
          </Button>
        )}
      </div>
      {uploadError && <p className="text-xs text-destructive">{uploadError}</p>}
      {value && (
        <div
          className={cn(
            'flex items-center gap-3 rounded-lg border border-border px-3 py-2',
            settingKey === 'site.theme.logo_dark' ? 'bg-slate-900 text-slate-200' : 'bg-muted/40',
          )}
        >
          <img
            src={value}
            alt={label}
            className={cn(
              'object-contain shrink-0',
              settingKey === 'site.theme.favicon' ? 'h-6 w-6' : 'h-8 max-w-[160px]',
            )}
          />
          <span className="text-[11px] opacity-75 truncate">{t('实时预览')}</span>
        </div>
      )}
    </div>
  );
}

export default function SettingsPage() {
  const { page, csrf, lang, t } = useAdmin<SettingsProps>();
  const groups = page.Groups || [];

  const [activeGroup, setActiveGroup] = useState<string>(() => {
    if (typeof window !== 'undefined' && window.location.hash.startsWith('#group-')) {
      const k = window.location.hash.replace('#group-', '');
      if (groups.some((g) => g.Key === k)) return k;
    }
    return groups[0]?.Key || 'general';
  });
  const [query, setQuery] = useState('');
  const [showKeys, setShowKeys] = useState(false);
  const [saving, setSaving] = useState(false);

  const initialValues = useMemo(() => {
    const map: Record<string, string> = {};
    for (const g of groups) {
      for (const item of g.Items || []) {
        map[item.Key] = serializeValue(item);
      }
    }
    return map;
  }, [groups]);

  const [values, setValues] = useState<Record<string, string>>(initialValues);

  useEffect(() => {
    setValues(initialValues);
  }, [initialValues]);

  const dirtyKeys = useMemo(() => {
    const changed: string[] = [];
    for (const [k, v] of Object.entries(values)) {
      if (v !== (initialValues[k] ?? '')) {
        changed.push(k);
      }
    }
    return changed;
  }, [values, initialValues]);

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return groups.filter((g) => g.Key === activeGroup);
    }
    return groups
      .map((g) => ({
        ...g,
        Items: (g.Items || []).filter(
          (item) =>
            item.Key.toLowerCase().includes(q) ||
            item.Label.toLowerCase().includes(q) ||
            t(item.Label).toLowerCase().includes(q) ||
            (item.Description || '').toLowerCase().includes(q),
        ),
      }))
      .filter((g) => g.Items.length > 0);
  }, [groups, activeGroup, query, t]);

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (dirtyKeys.length === 0) return;
    setSaving(true);
    const payload: Record<string, string> = {};
    for (const key of dirtyKeys) {
      payload[`setting.${key}`] = values[key];
    }
    adminPost('/admin/settings', payload, csrf, {
      onFinish: () => setSaving(false),
    });
  };

  return (
    <div className="space-y-5 pb-20">
      <PageHeader
        title={t('站点设置')}
        description={t('管理站点基础信息、注册验证、外观、通知邮件、支付密钥与安全策略。')}
        actions={
          <Button
            variant={showKeys ? 'secondary' : 'outline'}
            size="sm"
            onClick={() => setShowKeys((v) => !v)}
          >
            <Code2 className="h-3.5 w-3.5" />
            {showKeys ? t('隐藏键名') : t('开发者键名')}
          </Button>
        }
      />

      {page.Saved && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-200">
          {t('设置已保存并立即生效。')}
        </div>
      )}
      {page.Error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200">
          {t(page.Error)}
        </div>
      )}
      {page.SecretErrors && page.SecretErrors.length > 0 && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200 flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold">{t('部分加密配置无法解密')}</div>
            <div className="mt-1 font-mono text-[11px]">{page.SecretErrors.join(', ')}</div>
          </div>
        </div>
      )}

      {/* Single-Column Top Category Bar + Search (No double sidebar!) */}
      <div className="sticky top-14 z-20 -mx-4 lg:-mx-6 px-4 lg:px-6 py-3 bg-background/90 backdrop-blur-md border-b border-border space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('搜索配置项名称、说明或键名…')}
              className="pl-8 h-8 text-xs"
            />
          </div>
          {query && (
            <Button variant="ghost" size="sm" className="h-8 text-xs" onClick={() => setQuery('')}>
              {t('清除搜索')}
            </Button>
          )}
        </div>

        {!query && (
          <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
            {groups.map((g) => {
              const groupDirty = (g.Items || []).filter((item) => dirtyKeys.includes(item.Key)).length;
              return (
                <button
                  key={g.Key}
                  type="button"
                  onClick={() => setActiveGroup(g.Key)}
                  className={cn(
                    'inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
                    activeGroup === g.Key
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                  )}
                >
                  <span>{t(g.Label)}</span>
                  {groupDirty > 0 && (
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Settings Form Content */}
      <form onSubmit={handleSave} className="max-w-4xl space-y-6">
        {filteredGroups.length === 0 ? (
          <Card>
            <EmptyState title={t('未找到匹配的配置项')} description={t('请尝试更换搜索关键词。')} />
          </Card>
        ) : (
          filteredGroups.map((group) => (
            <Card key={group.Key} id={`group-${group.Key}`} className="scroll-mt-40">
              <CardHeader className="border-b border-border pb-4">
                <CardTitle>{t(group.Label)}</CardTitle>
                <CardDescription>{t(group.Hint)}</CardDescription>
              </CardHeader>
              <CardContent className="divide-y divide-border p-0">
                {(group.Items || []).map((item) => {
                  const val = values[item.Key] ?? '';
                  const isDirty = dirtyKeys.includes(item.Key);
                  const isSecret = item.Secret || item.Type === 'secret';

                  return (
                    <div
                      key={item.Key}
                      className={cn(
                        'grid gap-4 px-5 py-4 sm:grid-cols-12 sm:items-start transition-colors',
                        isDirty && 'bg-amber-50/40 dark:bg-amber-950/15',
                      )}
                    >
                      <div className="sm:col-span-5 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <label htmlFor={`set-${item.Key}`} className="text-[13px] font-medium text-foreground">
                            {t(item.Label || item.Key)}
                          </label>
                          {item.Restart && <Badge variant="outline" className="text-[10px] px-1.5 py-0">{t('需重启')}</Badge>}
                          {isDirty && <Badge variant="warning" className="text-[10px] px-1.5 py-0">{t('已修改')}</Badge>}
                        </div>
                        {item.Description && (
                          <p className="text-xs text-muted-foreground leading-relaxed">{t(item.Description)}</p>
                        )}
                        {item.RegisterURL && (
                          <a
                            href={item.RegisterURL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block text-[11px] font-medium text-primary hover:underline"
                          >
                            {t('获取密钥')} ↗
                          </a>
                        )}
                        {showKeys && (
                          <code className="inline-block rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                            {item.Key}
                          </code>
                        )}
                      </div>

                      <div className="sm:col-span-7 flex items-center sm:justify-end">
                        {item.Type === 'bool' ? (
                          <Switch
                            id={`set-${item.Key}`}
                            checked={val === 'true'}
                            onCheckedChange={(checked) =>
                              setValues((prev) => ({ ...prev, [item.Key]: checked ? 'true' : 'false' }))
                            }
                          />
                        ) : item.Enum && item.Enum.length > 0 ? (
                          <NativeSelect
                            id={`set-${item.Key}`}
                            value={val}
                            onChange={(e) => setValues((prev) => ({ ...prev, [item.Key]: e.target.value }))}
                            className="sm:max-w-xs"
                          >
                            {item.Enum.map((opt) => (
                              <option key={opt} value={opt}>
                                {item.EnumLabels?.[opt] ? t(item.EnumLabels[opt]) : opt}
                              </option>
                            ))}
                          </NativeSelect>
                        ) : item.Type === 'int' ? (
                          <Input
                            id={`set-${item.Key}`}
                            type="number"
                            value={val}
                            onChange={(e) => setValues((prev) => ({ ...prev, [item.Key]: e.target.value }))}
                            className="sm:max-w-[180px] tabular-nums"
                          />
                        ) : item.Type === 'json' ? (
                          <Textarea
                            id={`set-${item.Key}`}
                            rows={4}
                            value={val}
                            onChange={(e) => setValues((prev) => ({ ...prev, [item.Key]: e.target.value }))}
                            className="font-mono text-xs"
                          />
                        ) : item.Type === 'color' ? (
                          <div className="flex items-center gap-2 sm:max-w-[200px] w-full">
                            <input
                              type="color"
                              value={/^#[0-9a-fA-F]{6}$/.test(val) ? val : '#2563eb'}
                              onChange={(e) => setValues((prev) => ({ ...prev, [item.Key]: e.target.value }))}
                              className="h-9 w-10 shrink-0 cursor-pointer rounded-md border border-input bg-background p-1"
                              aria-label={t(item.Label || item.Key)}
                            />
                            <Input
                              id={`set-${item.Key}`}
                              type="text"
                              value={val}
                              onChange={(e) => setValues((prev) => ({ ...prev, [item.Key]: e.target.value }))}
                              className="font-mono text-xs"
                            />
                          </div>
                        ) : isSecret ? (
                          <Input
                            id={`set-${item.Key}`}
                            type="password"
                            value={val}
                            placeholder={item.Configured ? t('已配置，留空保持不变') : t('未配置')}
                            onChange={(e) => setValues((prev) => ({ ...prev, [item.Key]: e.target.value }))}
                            className="sm:max-w-md font-mono"
                          />
                        ) : item.Key === 'site.theme.favicon' ||
                          item.Key === 'site.theme.logo_light' ||
                          item.Key === 'site.theme.logo_dark' ||
                          item.Key === 'seo.og_image' ? (
                          <ImageSettingField
                            id={`set-${item.Key}`}
                            settingKey={item.Key}
                            label={t(item.Label || item.Key)}
                            value={val}
                            csrf={csrf}
                            t={t}
                            onChange={(next) => setValues((prev) => ({ ...prev, [item.Key]: next }))}
                          />
                        ) : (
                          <Input
                            id={`set-${item.Key}`}
                            type="text"
                            value={val}
                            onChange={(e) => setValues((prev) => ({ ...prev, [item.Key]: e.target.value }))}
                            className="sm:max-w-md"
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          ))
        )}
      </form>

      {/* Smart Floating Save Bar (only shown when dirtyCount > 0) */}
      {dirtyKeys.length > 0 && (
        <div className="fixed bottom-5 left-1/2 z-40 -translate-x-1/2 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <div className="flex items-center gap-3 rounded-full border border-border bg-foreground px-4 py-2 text-background shadow-2xl">
            <span className="text-xs font-medium tabular-nums">
              {lang === 'en-US'
                ? `${dirtyKeys.length} unsaved ${dirtyKeys.length === 1 ? 'change' : 'changes'}`
                : `有 ${dirtyKeys.length} 项未保存更改`}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 rounded-full text-xs text-background/80 hover:bg-background/15 hover:text-background"
              onClick={() => setValues(initialValues)}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t('放弃')}
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={saving}
              className="h-7 rounded-full bg-background text-foreground hover:bg-background/90 text-xs"
              onClick={() => handleSave()}
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? t('保存中…') : t('保存更改')}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
