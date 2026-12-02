import React, { useEffect, useMemo, useState } from 'react';
import { Link, router } from '@inertiajs/react';
import {
  Activity,
  Award,
  CheckCircle2,
  ChevronRight,
  CreditCard,
  ExternalLink,
  FileText,
  FolderKanban,
  Globe,
  KeyRound,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Megaphone,
  Menu,
  MessageSquare,
  Moon,
  Navigation,
  PanelLeft,
  PanelLeftClose,
  Puzzle,
  Scale,
  Search,
  Server,
  Settings,
  Shield,
  ShieldAlert,
  ShieldBan,
  Sparkles,
  Sun,
  Tag,
  Users,
  X,
  AlertCircle,
  Columns3,
  Layers,
} from 'lucide-react';
import { useAdmin, type AdminNavItem } from '@/lib/admin-context';
import { adminPost, cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

function getNavIcon(item: AdminNavItem) {
  const u = item.URL;
  if (u === '/admin') return LayoutDashboard;
  if (u.startsWith('/admin/topics')) return FileText;
  if (u.startsWith('/admin/posts')) return MessageSquare;
  if (u.startsWith('/admin/categories')) return FolderKanban;
  if (u.startsWith('/admin/tags')) return Tag;
  if (u.startsWith('/admin/users')) return Users;
  if (u.startsWith('/admin/groups')) return Shield;
  if (u.startsWith('/admin/review')) return ShieldAlert;
  if (u.startsWith('/admin/appeals')) return Scale;
  if (u.startsWith('/admin/banned-words')) return ShieldBan;
  if (u.startsWith('/admin/audit')) return Activity;
  if (u.startsWith('/admin/gamification')) return Award;
  if (u.startsWith('/admin/billing')) return CreditCard;
  if (u.startsWith('/admin/ads/slots')) return Layers;
  if (u.startsWith('/admin/ads/settings')) return Settings;
  if (u.startsWith('/admin/ads')) return Megaphone;
  if (u.startsWith('/admin/pages') || u.startsWith('/admin/site/pages')) return LayoutTemplate;
  if (u.startsWith('/admin/nav') || u.startsWith('/admin/site/nav') || u.startsWith('/admin/site/header') || u.startsWith('/admin/site/footer')) return Navigation;
  if (u.startsWith('/admin/sidebar') || u.startsWith('/admin/site/sidebar')) return Columns3;
  if (u.startsWith('/admin/site')) return Sparkles;
  if (u.startsWith('/admin/seo')) return Globe;
  if (u.startsWith('/admin/auth') || u.startsWith('/admin/login-methods')) return KeyRound;
  if (u.startsWith('/admin/settings')) return Settings;
  if (u.startsWith('/admin/modules')) return Puzzle;
  if (u.startsWith('/admin/system')) return Server;
  return FileText;
}

function isNavActive(currentPath: string, itemUrl: string): boolean {
  if (itemUrl === '/admin') return currentPath === '/admin' || currentPath === '/admin/';
  if (currentPath === itemUrl) return true;
  // Avoid matching /admin/ads when on /admin/ads/slots or /admin/ads/settings
  if (itemUrl === '/admin/ads' && (currentPath.startsWith('/admin/ads/slots') || currentPath.startsWith('/admin/ads/settings'))) {
    return false;
  }
  if (itemUrl === '/admin/site' && (currentPath.startsWith('/admin/site/pages') || currentPath.startsWith('/admin/site/nav') || currentPath.startsWith('/admin/site/sidebar'))) {
    return false;
  }
  return currentPath.startsWith(itemUrl + '/');
}

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const { site, user, lang, path, title, flash, adminGroups, csrf, version, t } = useAdmin();
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('gf_admin_sidebar') === 'collapsed';
    } catch {
      return false;
    }
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.classList.contains('dark');
    }
    return false;
  });
  const [dismissedFlash, setDismissedFlash] = useState<number[]>([]);

  useEffect(() => {
    setDismissedFlash([]);
    setMobileOpen(false);
  }, [path, flash]);

  useEffect(() => {
    if (typeof document !== 'undefined' && title) {
      document.title = title;
    }
  }, [title]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (site.favicon) {
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.href = site.favicon;
    } else if (link) {
      link.remove();
    }
  }, [site.favicon]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const toggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('gf_admin_sidebar', next ? 'collapsed' : 'expanded');
      } catch {}
      return next;
    });
  };

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      if (next) {
        document.documentElement.classList.add('dark');
        try { localStorage.setItem('gf_theme', 'dark'); } catch {}
      } else {
        document.documentElement.classList.remove('dark');
        try { localStorage.setItem('gf_theme', 'light'); } catch {}
      }
      return next;
    });
  };

  const toggleLanguage = () => {
    const nextLang = lang === 'en-US' ? 'zh-CN' : 'en-US';
    const url = new URL(window.location.href);
    url.searchParams.set('lang', nextLang);
    router.visit(url.pathname + url.search, { preserveScroll: true });
  };

  const breadcrumb = useMemo(() => {
    for (const g of adminGroups) {
      for (const item of g.Items) {
        if (isNavActive(path, item.URL)) {
          return { group: t(g.Label), item: t(item.Label) };
        }
      }
    }
    return { group: t('管理后台'), item: '' };
  }, [adminGroups, path, lang]);

  const SidebarContent = ({ isMobile = false }: { isMobile?: boolean }) => {
    const isRail = !isMobile && collapsed;
    return (
      <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
        {/* Brand Header */}
        <div
          className={cn(
            'flex h-14 items-center border-b border-sidebar-border px-3.5 shrink-0',
            isRail ? 'justify-center px-2' : 'justify-between',
          )}
        >
          {(() => {
            const activeLogo = isDark ? (site.logoDark || site.logoLight) : site.logoLight;
            return (
              <Link href="/admin" className="flex items-center gap-2.5 min-w-0">
                {activeLogo ? (
                  <img
                    src={activeLogo}
                    alt={site.name || 'GoForum'}
                    className={cn('object-contain shrink-0', isRail ? 'h-7 w-7 rounded-md' : 'h-7 max-w-[140px]')}
                  />
                ) : (
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground text-xs font-bold shadow-sm">
                    {(site.name || 'G').slice(0, 1).toUpperCase()}
                  </div>
                )}
                {!isRail && !activeLogo && (
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold leading-tight text-foreground truncate">
                      {site.name || 'GoForum'}
                    </div>
                    <div className="text-[11px] text-muted-foreground leading-tight">{t('管理后台')}</div>
                  </div>
                )}
                {!isRail && activeLogo && (
                  <span className="text-[11px] font-medium text-muted-foreground truncate">{t('管理后台')}</span>
                )}
              </Link>
            );
          })()}
        </div>

        {/* Navigation Groups */}
        <nav className="admin-scroll flex-1 overflow-y-auto px-2.5 py-3 space-y-5">
          {adminGroups.map((group) => (
            <div key={group.Key}>
              {!isRail && (
                <div className="px-2.5 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/75">
                  {t(group.Label)}
                </div>
              )}
              <div className="space-y-0.5">
                {group.Items.map((item) => {
                  const Icon = getNavIcon(item);
                  const active = isNavActive(path, item.URL);
                  const linkEl = (
                    <Link
                      key={item.URL}
                      href={item.URL}
                      className={cn(
                        'group relative flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors',
                        isRail && 'justify-center px-0 h-9 w-9 mx-auto',
                        active
                          ? 'bg-sidebar-accent text-sidebar-accent-foreground font-semibold'
                          : 'text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground',
                      )}
                    >
                      {active && !isRail && (
                        <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-primary" />
                      )}
                      <Icon className={cn('h-4 w-4 shrink-0', active ? 'text-foreground' : 'text-muted-foreground group-hover:text-foreground')} />
                      {!isRail && <span className="truncate">{t(item.Label)}</span>}
                    </Link>
                  );

                  if (isRail) {
                    return (
                      <Tooltip key={item.URL}>
                        <TooltipTrigger asChild>{linkEl}</TooltipTrigger>
                        <TooltipContent side="right">{t(item.Label)}</TooltipContent>
                      </Tooltip>
                    );
                  }
                  return linkEl;
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="border-t border-sidebar-border p-2.5 shrink-0">
          {!isRail ? (
            <div className="flex items-center justify-between px-2 py-1 text-[11px] text-muted-foreground">
              <a
                href="/"
                className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>{t('返回前台')}</span>
              </a>
              <span className="font-mono text-[10px] opacity-70">{version || 'dev'}</span>
            </div>
          ) : (
            <Tooltip>
              <TooltipTrigger asChild>
                <a
                  href="/"
                  className="flex h-8 w-8 mx-auto items-center justify-center rounded-md text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
              </TooltipTrigger>
              <TooltipContent side="right">{t('返回前台')}</TooltipContent>
            </Tooltip>
          )}
        </div>
      </div>
    );
  };

  const visibleFlashes = (flash || []).filter((_, idx) => !dismissedFlash.includes(idx));

  return (
    <TooltipProvider delayDuration={150}>
      <div className="min-h-screen flex bg-background text-foreground">
        {/* Desktop Sidebar */}
        <aside
          className={cn(
            'hidden lg:block shrink-0 border-r border-sidebar-border sticky top-0 h-screen transition-[width] duration-200',
            collapsed ? 'w-[60px]' : 'w-[240px]',
          )}
        >
          <SidebarContent />
        </aside>

        {/* Mobile Drawer */}
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetContent side="left" className="p-0 w-[260px]">
            <SidebarContent isMobile />
          </SheetContent>
        </Sheet>

        {/* Main Workspace */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Header */}
          <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background/85 backdrop-blur-md px-4 lg:px-6">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden h-8 w-8"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="hidden lg:inline-flex h-8 w-8 text-muted-foreground hover:text-foreground"
              onClick={toggleCollapse}
              aria-label="Toggle sidebar"
            >
              {collapsed ? <PanelLeft className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            </Button>

            {/* Compact Breadcrumb (no duplicate H1!) */}
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground min-w-0">
              <Link href="/admin" className="hover:text-foreground transition-colors">
                {t('管理后台')}
              </Link>
              {breadcrumb.group && breadcrumb.group !== t('管理后台') && (
                <>
                  <ChevronRight className="h-3.5 w-3.5 opacity-50 shrink-0" />
                  <span className="truncate">{breadcrumb.group}</span>
                </>
              )}
              {breadcrumb.item && (
                <>
                  <ChevronRight className="h-3.5 w-3.5 opacity-50 shrink-0" />
                  <span className="font-medium text-foreground truncate">{breadcrumb.item}</span>
                </>
              )}
            </div>

            <div className="flex-1" />

            {/* Command Palette Trigger */}
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="inline-flex h-8 items-center gap-2 rounded-md border border-input bg-muted/40 px-2.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground w-44 sm:w-56 md:w-64 justify-between"
            >
              <span className="inline-flex items-center gap-2 truncate">
                <Search className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{t('搜索页面、设置…')}</span>
              </span>
              <kbd className="pointer-events-none hidden sm:inline-flex h-5 select-none items-center gap-0.5 rounded border border-border bg-background px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
                ⌘K
              </kbd>
            </button>

            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
              onClick={toggleTheme}
              title={isDark ? t('切换浅色模式') : t('切换暗色模式')}
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>

            {/* Language Toggle */}
            <Button
              variant="ghost"
              size="sm"
              className="h-8 px-2 text-xs font-medium text-muted-foreground hover:text-foreground"
              onClick={toggleLanguage}
            >
              {lang === 'en-US' ? '中文' : 'EN'}
            </Button>

            {/* User Dropdown */}
            {user && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="flex items-center gap-2 rounded-full pl-1 pr-2 py-0.5 hover:bg-accent transition-colors focus:outline-none"
                  >
                    <Avatar className="h-7 w-7">
                      {user.avatar && <AvatarImage src={user.avatar} alt={user.username} />}
                      <AvatarFallback>{user.username.slice(0, 1)}</AvatarFallback>
                    </Avatar>
                    <span className="hidden md:inline text-xs font-medium text-foreground max-w-[100px] truncate">
                      {user.username}
                    </span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-0.5">
                      <p className="text-xs font-medium text-foreground">{user.username}</p>
                      <p className="text-[11px] text-muted-foreground truncate">{user.email}</p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <a href="/" className="w-full">
                      <ExternalLink className="h-4 w-4" />
                      {t('返回前台')}
                    </a>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <a href="/settings/security" className="w-full">
                      <Shield className="h-4 w-4" />
                      {t('账号安全')}
                    </a>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-destructive focus:text-destructive"
                    onClick={() => adminPost('/logout', {}, csrf)}
                  >
                    <LogOut className="h-4 w-4" />
                    {t('退出登录')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </header>

          {/* Flash Messages */}
          {visibleFlashes.length > 0 && (
            <div className="px-4 lg:px-6 pt-4 space-y-2 max-w-[1440px] w-full mx-auto">
              {visibleFlashes.map((f, idx) => {
                const isError = f.Kind === 'error' || f.Kind === 'danger';
                return (
                  <div
                    key={idx}
                    className={cn(
                      'flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-[13px]',
                      isError
                        ? 'border-red-200 bg-red-50 text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200'
                        : 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-200',
                    )}
                  >
                    <div className="flex items-center gap-2">
                      {isError ? <AlertCircle className="h-4 w-4 shrink-0" /> : <CheckCircle2 className="h-4 w-4 shrink-0" />}
                      <span>{t(f.Message)}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDismissedFlash((prev) => [...prev, idx])}
                      className="opacity-70 hover:opacity-100"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Page Content */}
          <main className="flex-1 px-4 lg:px-6 py-6 max-w-[1440px] w-full mx-auto">
            {children}
          </main>
        </div>

        {/* Global ⌘K Command Palette */}
        <CommandDialog open={cmdOpen} onOpenChange={setCmdOpen}>
          <CommandInput placeholder={t('输入页面名称或关键词跳转…')} />
          <CommandList>
            <CommandEmpty>{t('未找到匹配的页面')}</CommandEmpty>
            {adminGroups.map((group) => (
              <CommandGroup key={group.Key} heading={t(group.Label)}>
                {group.Items.map((item) => {
                  const Icon = getNavIcon(item);
                  return (
                    <CommandItem
                      key={item.URL}
                      value={`${t(group.Label)} ${t(item.Label)} ${item.Label} ${item.URL}`}
                      onSelect={() => {
                        setCmdOpen(false);
                        router.visit(item.URL);
                      }}
                    >
                      <Icon className="h-4 w-4 text-muted-foreground" />
                      <span>{t(item.Label)}</span>
                      <span className="ml-auto font-mono text-[11px] text-muted-foreground">{item.URL}</span>
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            ))}
          </CommandList>
        </CommandDialog>
      </div>
    </TooltipProvider>
  );
}
