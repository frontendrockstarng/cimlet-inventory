'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  ListOrdered,
  PlusCircle,
  ArrowLeft,
  Laptop,
  X,
  LogOut,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/components/admin/AuthProvider';

const NAV_ITEMS = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/admin/products', label: 'All Products', icon: ListOrdered, exact: false },
  { href: '/admin/products/new', label: 'Add Product', icon: PlusCircle, exact: true },
];

interface AdminSidebarProps {
  onClose?: () => void;
}

export function AdminSidebar({ onClose }: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    router.push('/admin/login');
  };

  const isActive = (href: string, exact: boolean) => {
    if (exact) return pathname === href;
    return pathname.startsWith(href) && !pathname.startsWith('/admin/products/new');
  };

  return (
    <aside className="flex h-full w-full flex-col bg-white border-r border-light-border">
      {/* Logo / Brand */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-light-border">
        <Link href="/admin" className="flex items-center gap-2 group" onClick={onClose}>
          <Laptop className="h-5 w-5 text-primary" />
          <div className="flex flex-col">
            <span className="text-[13px] font-bold text-black-accent leading-tight font-sans">
              CIMLET
            </span>
            <span className="text-[9px] font-semibold uppercase tracking-widest text-gray-accent font-mono">
              Admin Panel
            </span>
          </div>
        </Link>
        {onClose && (
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-gray-accent hover:bg-light-border/40 hover:text-black transition-colors lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-1 px-3 py-4 flex-1">
        <p className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-widest text-gray-accent/60 font-sans">
          Management
        </p>
        {NAV_ITEMS.map((item) => {
          const active = isActive(item.href, item.exact);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium font-sans transition-all',
                active
                  ? 'bg-primary/8 text-primary font-semibold'
                  : 'text-gray-accent hover:bg-light-border/30 hover:text-black-accent'
              )}
            >
              <item.icon
                className={cn('h-4 w-4 shrink-0', active ? 'text-primary' : 'text-gray-accent/70')}
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="px-3 py-4 border-t border-light-border flex flex-col gap-1">
        <Link
          href="/"
          onClick={onClose}
          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-gray-accent hover:bg-light-border/30 hover:text-black-accent transition-all font-sans"
        >
          <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
          Back to Public Store
        </Link>
        <button
          onClick={handleSignOut}
          className="flex w-full items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-red-600 hover:bg-red-50 transition-all font-sans text-left cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5 shrink-0" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
