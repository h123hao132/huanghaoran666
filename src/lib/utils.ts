import React from 'react';

export function cn(...classes: (string | false | null | undefined | Record<string, boolean>)[]): string {
  const parts: string[] = [];
  for (const c of classes) {
    if (!c) continue;
    if (typeof c === 'string') {
      parts.push(c);
    } else if (typeof c === 'object') {
      for (const [k, v] of Object.entries(c)) {
        if (v) parts.push(k);
      }
    }
  }
  return parts.join(' ');
}

export function formatDate(ts: number): string {
  if (!ts) return '-';
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function formatDateShort(ts: number): string {
  if (!ts) return '-';
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function percent(numerator: number, denominator: number): number {
  if (!denominator) return 0;
  return Math.round((numerator / denominator) * 100);
}

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

declare module 'react' {
  // eslint-disable-next-line @typescript-eslint/no-empty-interface
  interface HTMLAttributes<T> extends React.AriaAttributes {}
}
