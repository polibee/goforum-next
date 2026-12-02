import React, { createContext, useContext } from 'react';
import { usePage } from '@inertiajs/react';

export interface AdminNavItem {
  Group: string;
  Label: string;
  URL: string;
  Permission: string;
  Order: number;
  Icon: string;
}

export interface AdminNavGroup {
  Key: string;
  Label: string;
  Items: AdminNavItem[];
}

export interface AdminUser {
  id: string;
  username: string;
  email: string;
  avatar: string;
  status: string;
  superAdmin: boolean;
  isAdmin: boolean;
  totpEnabled: boolean;
  permissions: string[];
}

export interface AdminSite {
  name: string;
  tagline: string;
  url: string;
  favicon?: string;
  logoLight: string;
  logoDark: string;
  colorMode: string;
  locale: string;
}

export interface AdminFlash {
  Kind: string;
  Message: string;
}

export interface AdminSharedProps<T = Record<string, any>> {
  lang: string;
  dark: boolean;
  themePreset: string;
  title: string;
  pageTitle: string;
  site: AdminSite;
  user: AdminUser | null;
  csrf: string;
  path: string;
  flash: AdminFlash[];
  unread: number;
  msgUnread: number;
  adminGroups: AdminNavGroup[];
  version: string;
  i18n: Record<string, string> | null;
  page: T;
  [key: string]: any;
}

interface AdminContextValue {
  t: (text: string) => string;
  hasPerm: (perm: string) => boolean;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const { props } = usePage<AdminSharedProps>();
  const catalog = props.i18n || {};
  const user = props.user;

  const t = (text: string): string => {
    if (!text) return '';
    return catalog[text] || text;
  };

  const hasPerm = (perm: string): boolean => {
    if (!user) return false;
    if (user.superAdmin) return true;
    return Array.isArray(user.permissions) && user.permissions.includes(perm);
  };

  return (
    <AdminContext.Provider value={{ t, hasPerm }}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin<T = Record<string, any>>() {
  const { props } = usePage<AdminSharedProps<T>>();
  const ctx = useContext(AdminContext);
  const catalog = props.i18n || {};
  const t = ctx ? ctx.t : (text: string) => catalog[text] || text;
  const hasPerm = ctx
    ? ctx.hasPerm
    : (perm: string) => {
        if (!props.user) return false;
        if (props.user.superAdmin) return true;
        return props.user.permissions.includes(perm);
      };
  return {
    ...props,
    page: props.page as T,
    t,
    hasPerm,
  };
}
