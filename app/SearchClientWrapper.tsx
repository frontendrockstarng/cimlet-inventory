'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FilterSidebar } from '@/components/catalog/FilterSidebar';

// Must match the delimiter used in app/page.tsx
const FILTER_DELIMITER = '|';

const FILTER_CATEGORIES = ['brand', 'price', 'condition', 'processor', 'ram', 'storage', 'gpu'];

interface SearchClientWrapperProps {
  children: React.ReactNode;
}

export function SearchClientWrapper({ children }: SearchClientWrapperProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Extract selected filters from current URL query, splitting by pipe delimiter
  const selectedFilters = React.useMemo(() => {
    const filters: Record<string, string[]> = {};
    
    FILTER_CATEGORIES.forEach((cat) => {
      const val = searchParams.get(cat);
      filters[cat] = val ? val.split(FILTER_DELIMITER).filter(Boolean) : [];
    });
    
    return filters;
  }, [searchParams]);

  // Update URL search parameters using pipe delimiter for multi-value
  const handleFilterChange = (category: string, values: string[]) => {
    const params = new URLSearchParams(window.location.search);
    
    if (values.length > 0) {
      params.set(category, values.join(FILTER_DELIMITER));
    } else {
      params.delete(category);
    }
    
    // Reset pagination to first page on filter change
    params.delete('page');
    
    router.push(`/?${params.toString()}`);
  };

  // Clear all filters from URL
  const handleClearAll = () => {
    const params = new URLSearchParams();
    const q = searchParams.get('q');
    if (q) {
      params.set('q', q);
    }
    // Deep URL reset implicitly resets pagination
    router.push(`/?${params.toString()}`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 w-full">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Left Filters column (sidebar on desktop, toggles on mobile) */}
        <div className="lg:w-64 shrink-0 lg:sticky lg:top-24 h-fit">
          <FilterSidebar
            selectedFilters={selectedFilters}
            onFilterChange={handleFilterChange}
            onClearAll={handleClearAll}
          />
        </div>

        {/* Right Catalog results content area */}
        <div className="flex-1 min-w-0">
          {children}
        </div>
      </div>
    </div>
  );
}
