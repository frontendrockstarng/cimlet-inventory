'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Search, Laptop, Shield } from 'lucide-react';
import { cn } from '@/lib/utils';

function NavbarContent() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchVal, setSearchVal] = React.useState('');

  // Sync state with url search parameter on home page
  React.useEffect(() => {
    if (pathname === '/') {
      setSearchVal(searchParams.get('q') || '');
    } else {
      setSearchVal('');
    }
  }, [pathname, searchParams]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pathname === '/') {
      const params = new URLSearchParams(window.location.search);
      if (searchVal) {
        params.set('q', searchVal);
      } else {
        params.delete('q');
      }
      router.push(`/?${params.toString()}`);
    } else {
      router.push(`/?q=${encodeURIComponent(searchVal)}`);
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchVal(val);
    if (pathname === '/') {
      const params = new URLSearchParams(window.location.search);
      if (val) {
        params.set('q', val);
      } else {
        params.delete('q');
      }
      // Shallow update URL or let parent handle, router.replace is simple
      router.replace(`/?${params.toString()}`, { scroll: false });
    }
  };

  const isAdmin = pathname.startsWith('/admin');

  return (
    <header className="sticky top-0 z-40 w-full border-b border-light-border bg-white/80 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group shrink-0">
          <Laptop className="h-5 w-5 text-primary transition-transform group-hover:scale-105" />
          <span className="font-sans font-semibold tracking-tight text-base sm:text-lg text-black-accent">
            CIMLET <span className="text-primary font-medium font-sans">INNOVATION</span>
          </span>
        </Link>

        {/* Central Search Bar */}
        {!isAdmin && (
          <form
            onSubmit={handleSearchSubmit}
            className="flex-1 max-w-md relative mx-auto"
          >
            <div className="relative">
              <input
                type="text"
                value={searchVal}
                onChange={handleSearchChange}
                placeholder="Search models, specs, RAM, GPU..."
                className="w-full h-9 pl-9 pr-4 rounded-full border border-light-border bg-off-white text-xs text-black transition-all focus:bg-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary placeholder:text-gray-accent/60"
              />
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-gray-accent/60 pointer-events-none" />
            </div>
          </form>
        )}

        {/* Action Button (Only show Public Catalog link when on Admin Panel) */}
        {isAdmin && (
          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/"
              className="text-xs font-semibold text-black-accent hover:text-primary transition-colors flex items-center gap-1.5"
            >
              Public Catalog
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}

export function Navbar() {
  return (
    <React.Suspense fallback={<div className="h-16 border-b border-light-border bg-white" />}>
      <NavbarContent />
    </React.Suspense>
  );
}
