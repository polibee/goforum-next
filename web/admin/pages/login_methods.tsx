import React, { useState } from 'react';
import { Check, Copy, ExternalLink, KeyRound, Save } from 'lucide-react';
import { useAdmin } from '@/lib/admin-context';
import { adminPost } from '@/lib/utils';
import { PageHeader } from '@/components/shared/AdminPrimitives';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

interface OAuthProvider {
  Key: string;
  Name: string;
  Icon: string;
  Enabled: boolean;
  Ready: boolean;
  ClientID: string;
  SecretSet: boolean;
  RedirectURL: string;
  AutoRedirect: string;
  Scopes: string;
  DefaultScope: string;
  DocsURL: string;
  DocsLabel: string;
}

interface LoginMethodsProps {
  Providers: OAuthProvider[];
  BaseURL: string;
  AutoLink: boolean;
  HidePassword: boolean;
  Saved: boolean;
  Error: string;
}

export default function LoginMethodsPage() {
  const { page, csrf, t } = useAdmin<LoginMethodsProps>();
  const providers = page.Providers || [];

  const [state, setState] = useState<Record<string, { enabled: boolean; client_id: string; client_secret: string; redirect_url: string; scopes: string }>>(() => {
    const m: Record<string, any> = {};
    for (const p of providers) {
      m[p.Key] = {
        enabled: p.Enabled,
        client_id: p.ClientID || '',
        client_secret: p.SecretSet ? '••••••••' : '',
        redirect_url: p.RedirectURL || '',
        scopes: p.Scopes || '',
      };
    }
    return m;
  });
  const [autoLink, setAutoLink] = useState(Boolean(page.AutoLink));
  const [hidePassword, setHidePassword] = useState(Boolean(page.HidePassword));
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const updateProvider = (key: string, patch: Partial<(typeof state)[string]>) => {
    setState((prev) => ({ ...prev, [key]: { ...prev[key], ...patch } }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Record<string, string> = {
      'setting.oauth.auto_link_email': autoLink ? 'true' : 'false',
      'setting.oauth.hide_password_form': hidePassword ? 'true' : 'false',
    };
    for (const p of providers) {
      const s = state[p.Key];
      if (!s) continue;
      payload[`setting.oauth.${p.Key}.enabled`] = s.enabled ? 'true' : 'false';
      payload[`setting.oauth.${p.Key}.client_id`] = s.client_id;
      payload[`setting.oauth.${p.Key}.client_secret`] = s.client_secret;
      payload[`setting.oauth.${p.Key}.redirect_url`] = s.redirect_url;
      payload[`setting.oauth.${p.Key}.scopes`] = s.scopes;
    }
    adminPost('/admin/auth/save', payload, csrf);
  };

  const copyRedirect = (key: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  return (
    <div className="space-y-6 pb-16">
      <PageHeader
        title={t('登录方式')}
        description={t('接入第三方账号登录。启用后登录与注册页自动出现对应按钮。')}
        actions={
          <Badge variant="outline" className="font-mono text-xs">
            {t('回调域名')} {page.BaseURL}
          </Badge>
        }
      />

      {page.Saved && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-200">
          {t('登录方式配置已保存，立即生效。')}
        </div>
      )}
      {page.Error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200">
          {t(page.Error)}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-5">
        <div className="grid gap-4 xl:grid-cols-2">
          {providers.map((p) => {
            const s = state[p.Key] || { enabled: false, client_id: '', client_secret: '', redirect_url: '', scopes: '' };
            return (
              <Card key={p.Key}>
                <CardHeader className="flex flex-row items-center justify-between border-b border-border pb-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-muted/50">
                      <KeyRound className="h-4 w-4 text-foreground" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <CardTitle>{p.Name}</CardTitle>
                        <Badge variant={p.Ready ? 'success' : p.Enabled ? 'warning' : 'secondary'} dot>
                          {p.Ready ? t('运行中') : p.Enabled ? t('待补全') : t('未启用')}
                        </Badge>
                      </div>
                      <CardDescription className="mt-0.5">{t('运行中表示已启用且密钥完整。')}</CardDescription>
                    </div>
                  </div>
                  <Switch checked={s.enabled} onCheckedChange={(v) => updateProvider(p.Key, { enabled: v })} />
                </CardHeader>
                <CardContent className="space-y-3.5 pt-4">
                  <div className="space-y-1.5">
                    <Label>Client ID</Label>
                    <Input value={s.client_id} onChange={(e) => updateProvider(p.Key, { client_id: e.target.value })} className="font-mono text-xs" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Client Secret</Label>
                    <Input
                      type="password"
                      value={s.client_secret}
                      onChange={(e) => updateProvider(p.Key, { client_secret: e.target.value })}
                      placeholder={p.SecretSet ? t('已保存，留空保持不变') : t('仅保存在服务端')}
                      className="font-mono text-xs"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>{t('回调地址')}</Label>
                    <div className="flex gap-2">
                      <Input
                        value={s.redirect_url}
                        onChange={(e) => updateProvider(p.Key, { redirect_url: e.target.value })}
                        placeholder={p.AutoRedirect}
                        className="font-mono text-xs"
                      />
                      <Button type="button" variant="outline" size="sm" onClick={() => copyRedirect(p.Key, p.AutoRedirect)}>
                        {copiedKey === p.Key ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Scopes</Label>
                    <Input
                      value={s.scopes}
                      onChange={(e) => updateProvider(p.Key, { scopes: e.target.value })}
                      placeholder={p.DefaultScope}
                      className="font-mono text-xs"
                    />
                  </div>
                  {p.DocsURL && (
                    <div className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
                      <span>{t('授权应用需配置的回调地址（必须完全一致）')}</span>
                      <a href={p.DocsURL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-foreground hover:underline shrink-0">
                        {p.DocsLabel} <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card>
          <CardHeader className="pb-3"><CardTitle>{t('全局选项')}</CardTitle></CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            <div className="flex items-center justify-between rounded-lg border border-border p-3.5">
              <div className="pr-4 space-y-0.5">
                <Label>{t('邮箱一致时自动绑定已有账号')}</Label>
                <p className="text-xs text-muted-foreground">{t('第三方邮箱已验证且与本站账号一致时直接登录，不再新建账号。')}</p>
              </div>
              <Switch checked={autoLink} onCheckedChange={setAutoLink} />
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border p-3.5">
              <div className="pr-4 space-y-0.5">
                <Label>{t('隐藏账号密码登录表单')}</Label>
                <p className="text-xs text-muted-foreground">{t('仅保留第三方登录入口。请先确保至少一个平台运行正常。')}</p>
              </div>
              <Switch checked={hidePassword} onCheckedChange={setHidePassword} />
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3">
          <p className="text-xs text-muted-foreground">{t('密钥仅服务端可见，保存后不再回显。')}</p>
          <Button type="submit" size="sm">
            <Save className="h-3.5 w-3.5" />
            {t('保存配置')}
          </Button>
        </div>
      </form>
    </div>
  );
}
