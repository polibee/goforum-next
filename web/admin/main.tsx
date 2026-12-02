import React from 'react';
import { createRoot } from 'react-dom/client';
import { createInertiaApp } from '@inertiajs/react';
import { AdminProvider } from '@/lib/admin-context';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { ConfirmProvider } from '@/components/shared/ConfirmProvider';
import '@/styles/admin.css';

import DashboardPage from '@/pages/dashboard';
import SettingsPage from '@/pages/settings';
import BillingPage from '@/pages/billing';
import UsersPage from '@/pages/users';
import UserDetailPage from '@/pages/user_detail';
import GroupsPage from '@/pages/groups';
import TopicsPage from '@/pages/topics';
import TopicEditPage from '@/pages/topic_edit';
import PostsPage from '@/pages/posts';
import CategoriesPage from '@/pages/categories';
import TagsPage from '@/pages/tags';
import ReviewPage from '@/pages/review';
import AppealsPage from '@/pages/appeals';
import BannedWordsPage from '@/pages/banned_words';
import AuditPage from '@/pages/audit';
import GamificationPage from '@/pages/gamification';
import AdsPage from '@/pages/ads';
import AdsSettingsPage from '@/pages/ads_settings';
import AdsSlotsPage from '@/pages/ads_slots';
import SeoPage from '@/pages/seo';
import SitePage from '@/pages/site';
import SitePagesPage from '@/pages/site_pages';
import SitePageEditPage from '@/pages/site_page_edit';
import SiteNavPage from '@/pages/site_nav';
import SiteSidebarPage from '@/pages/site_sidebar';
import LoginMethodsPage from '@/pages/login_methods';
import ModulesPage from '@/pages/modules';
import SystemPage from '@/pages/system';

const pages: Record<string, React.ComponentType<any>> = {
  'admin/dashboard': DashboardPage,
  'admin/settings': SettingsPage,
  'admin/billing': BillingPage,
  'admin/users': UsersPage,
  'admin/user_detail': UserDetailPage,
  'admin/groups': GroupsPage,
  'admin/topics': TopicsPage,
  'admin/topic_edit': TopicEditPage,
  'admin/posts': PostsPage,
  'admin/categories': CategoriesPage,
  'admin/tags': TagsPage,
  'admin/review': ReviewPage,
  'admin/appeals': AppealsPage,
  'admin/banned_words': BannedWordsPage,
  'admin/audit': AuditPage,
  'admin/gamification': GamificationPage,
  'admin/ads': AdsPage,
  'admin/ads_settings': AdsSettingsPage,
  'admin/ads_slots': AdsSlotsPage,
  'admin/seo': SeoPage,
  'admin/site': SitePage,
  'admin/site_pages': SitePagesPage,
  'admin/site_page_edit': SitePageEditPage,
  'admin/site_nav': SiteNavPage,
  'admin/site_sidebar': SiteSidebarPage,
  'admin/login_methods': LoginMethodsPage,
  'admin/modules': ModulesPage,
  'admin/system': SystemPage,
};

const rootEl = document.getElementById('app');
const initialPage = rootEl?.dataset?.page ? JSON.parse(rootEl.dataset.page) : undefined;

createInertiaApp({
  page: initialPage,
  resolve: (name) => {
    const Page = pages[name];
    if (!Page) {
      return () => (
        <div className="p-8 text-sm text-muted-foreground">
          Unknown admin page: <code>{name}</code>
        </div>
      );
    }
    return Page;
  },
  setup({ el, App, props }) {
    createRoot(el).render(
      <React.StrictMode>
        <App {...props}>
          {({ Component, props: pageProps, key }) => (
            <AdminProvider>
              <ConfirmProvider>
                <AdminLayout>
                  <Component key={key} {...pageProps} />
                </AdminLayout>
              </ConfirmProvider>
            </AdminProvider>
          )}
        </App>
      </React.StrictMode>,
    );
  },
  progress: {
    includeCSS: false,
    showSpinner: false,
  },
});
