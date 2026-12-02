import React from 'react';
import { Puzzle } from 'lucide-react';
import { useAdmin } from '@/lib/admin-context';
import { PageHeader } from '@/components/shared/AdminPrimitives';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

interface ModuleInfo {
  Name: string;
  DependsOn: string[];
  PermissionCount: number;
  SettingCount: number;
}

interface ModulesProps {
  Modules: ModuleInfo[];
}

export default function ModulesPage() {
  const { page, t } = useAdmin<ModulesProps>();
  const modules = page.Modules || [];

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('模块清单')}
        description={t('按依赖顺序注册。新增模块只需实现 Module 契约并在装配处注册。')}
        actions={
          <Badge variant="success" dot className="h-7 px-2.5 text-xs">
            {modules.length} {t('个模块运行中')}
          </Badge>
        }
      />

      <Card className="overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">#</TableHead>
              <TableHead>{t('模块')}</TableHead>
              <TableHead>{t('依赖')}</TableHead>
              <TableHead>{t('权限键')}</TableHead>
              <TableHead>{t('设置项')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {modules.map((m, i) => (
              <TableRow key={m.Name}>
                <TableCell className="text-xs text-muted-foreground tabular-nums">{i + 1}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-7 w-7 items-center justify-center rounded-md bg-muted text-xs font-semibold uppercase text-muted-foreground">
                      <Puzzle className="h-3.5 w-3.5" />
                    </span>
                    <span className="font-medium text-foreground">{m.Name}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {m.DependsOn && m.DependsOn.length > 0 ? (
                      m.DependsOn.map((d) => <Badge key={d} variant="outline" className="font-mono">{d}</Badge>)
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </div>
                </TableCell>
                <TableCell className="tabular-nums">{m.PermissionCount}</TableCell>
                <TableCell className="tabular-nums">{m.SettingCount}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <Card>
        <CardHeader className="pb-2"><CardTitle>{t('边界规则')}</CardTitle></CardHeader>
        <CardContent>
          <ul className="list-disc space-y-1.5 pl-5 text-xs text-muted-foreground">
            <li>{t('模块只能依赖 platform 与其他模块的 contracts。')}</li>
            <li>{t('每个模块独占自己的表、迁移、权限、设置与后台贡献。')}</li>
            <li>{t('依赖图必须无环；启动与 CI 双重校验。')}</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
