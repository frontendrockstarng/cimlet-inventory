import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(value: number): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(value);
}

export function getProductCleanTitle(brand: string, model: string): string {
  const b = (brand || '').trim();
  const m = (model || '').trim();
  if (!m) return b;
  if (!b) return m;

  if (m.toLowerCase().startsWith(b.toLowerCase())) {
    return m;
  }
  return `${b} ${m}`;
}

export function getProductCleanModel(brand: string, model: string): string {
  const b = (brand || '').trim();
  const m = (model || '').trim();
  if (!m) return '';
  if (!b) return m;

  if (m.toLowerCase().startsWith(b.toLowerCase())) {
    const stripped = m.slice(b.length).trim();
    return stripped || m;
  }
  return m;
}


