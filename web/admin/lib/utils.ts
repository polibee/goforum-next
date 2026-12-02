import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { router } from '@inertiajs/react';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type FormPayload = Record<string, string | number | boolean | File | string[] | null | undefined>;

/**
 * Submits a POST request to a GoForum admin endpoint as multipart/form-data
 * with CSRF token automatically attached, so all existing Go c.PostForm /
 * c.PostFormArray / c.FormFile handlers work natively through Inertia.
 */
export function adminPost(
  url: string,
  payload: FormPayload | FormData,
  csrf: string,
  options?: {
    preserveScroll?: boolean;
    preserveState?: boolean;
    onSuccess?: () => void;
    onError?: () => void;
    onFinish?: () => void;
  },
) {
  let fd: FormData;
  if (payload instanceof FormData) {
    fd = payload;
  } else {
    fd = new FormData();
    for (const [k, v] of Object.entries(payload)) {
      if (v === undefined || v === null) continue;
      if (Array.isArray(v)) {
        for (const item of v) {
          fd.append(k, String(item));
        }
      } else if (v instanceof File) {
        fd.append(k, v);
      } else if (typeof v === 'boolean') {
        fd.append(k, v ? 'true' : 'false');
      } else {
        fd.append(k, String(v));
      }
    }
  }
  if (!fd.has('_csrf') && csrf) {
    fd.append('_csrf', csrf);
  }
  router.post(url, fd, {
    forceFormData: true,
    preserveScroll: options?.preserveScroll ?? true,
    preserveState: options?.preserveState ?? false,
    headers: csrf ? { 'X-CSRF-Token': csrf } : undefined,
    onSuccess: options?.onSuccess,
    onError: options?.onError,
    onFinish: options?.onFinish,
  });
}

export function adminVisit(
  url: string,
  params?: Record<string, string | number | boolean | undefined | null>,
  options?: { preserveScroll?: boolean; preserveState?: boolean; replace?: boolean },
) {
  const clean: Record<string, string> = {};
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== '') {
        clean[k] = String(v);
      }
    }
  }
  router.get(url, clean, {
    preserveScroll: options?.preserveScroll ?? false,
    preserveState: options?.preserveState ?? true,
    replace: options?.replace ?? false,
  });
}

export function formatMoney(minor: number, currency = 'USD'): string {
  const value = (minor || 0) / 100;
  const sym = currency === 'CNY' ? '¥' : currency === 'EUR' ? '€' : '$';
  return `${sym}${value.toFixed(2)}`;
}

export function formatDate(value?: string | null, withTime = true): string {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime()) || d.getFullYear() <= 1970) return '—';
  const pad = (n: number) => String(n).padStart(2, '0');
  const date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  if (!withTime) return date;
  return `${date} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  const units = ['B', 'KiB', 'MiB', 'GiB', 'TiB'];
  let idx = 0;
  let val = bytes;
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024;
    idx++;
  }
  return `${val >= 10 || idx === 0 ? val.toFixed(0) : val.toFixed(1)} ${units[idx]}`;
}

export function formatDuration(seconds: number): string {
  if (!seconds || seconds <= 0) return '—';
  const units: [number, string][] = [
    [86400, 'd'],
    [3600, 'h'],
    [60, 'm'],
    [1, 's'],
  ];
  let rem = Math.floor(seconds);
  const parts: string[] = [];
  for (const [size, label] of units) {
    if (rem >= size && parts.length < 2) {
      parts.push(`${Math.floor(rem / size)}${label}`);
      rem %= size;
    }
  }
  return parts.join(' ') || '0s';
}
