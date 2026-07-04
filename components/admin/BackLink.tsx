'use client';

import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';

interface BackLinkProps {
  href: string;
  label?: string;
}

export function BackLink({ href, label = 'Back' }: BackLinkProps) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-accent hover:text-black transition-colors font-sans"
    >
      <ChevronLeft className="h-4 w-4" />
      {label}
    </Link>
  );
}
