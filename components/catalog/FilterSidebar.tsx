'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, SlidersHorizontal, X, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';

// Define the filter categories and options
// NOTE: These options must be kept in sync with FilterChips.tsx and the
// server-side filter logic in app/page.tsx.
const FILTER_CATEGORIES = [
  {
    id: 'brand',
    label: 'Brand',
    options: ['Apple', 'HP', 'Dell', 'Lenovo', 'Asus', 'Acer', 'MSI', 'Microsoft', 'Razer', 'Victus'],
  },
  {
    id: 'price',
    label: 'Price Range',
    options: ['Under ₦500,000', '₦500,000 - ₦1,000,000', '₦1,000,000 - ₦1,500,000', '₦1,500,000 - ₦2,000,000', '₦2,000,000+'],
  },
  {
    id: 'condition',
    label: 'Condition',
    options: ['New', 'Open Box', 'Refurbished', 'Used'],
  },
  {
    id: 'processor',
    label: 'Processor',
    options: ['Intel Core i5', 'Intel Core i7', 'Intel Core i9', 'Intel Ultra 5', 'Intel Ultra 7', 'Intel Ultra 9', 'AMD Ryzen 3', 'AMD Ryzen 5', 'AMD Ryzen 7', 'AMD Ryzen 9', 'Apple M1', 'Apple M2', 'Apple M3'],
  },
  {
    id: 'ram',
    label: 'RAM Memory',
    options: ['8GB', '12GB', '16GB', '24GB', '32GB', '36GB', '64GB'],
  },
  {
    id: 'storage',
    label: 'Storage Size',
    options: ['256GB SSD', '512GB SSD', '1TB SSD', '2TB SSD'],
  },
  {
    id: 'gpu',
    label: 'Graphics / GPU',
    options: ['Integrated', 'RTX 3050 TI', 'RTX 4050', 'RTX 4060', 'RTX 4070', 'RTX 5060', 'RTX 5080', 'Radeon'],
  },
];

interface FilterSidebarProps {
  selectedFilters: Record<string, string[]>;
  onFilterChange: (category: string, values: string[]) => void;
  onClearAll: () => void;
}

export function FilterSidebar({ selectedFilters, onFilterChange, onClearAll }: FilterSidebarProps) {
  const [isMobileOpen, setIsMobileOpen] = React.useState(false);
  const [collapsedCategories, setCollapsedCategories] = React.useState<Record<string, boolean>>({
    brand: false,
    price: false,
    condition: false,
    processor: true, // Collapsed by default to save vertical space
    ram: true,
    storage: true,
    gpu: true,
  });

  const toggleCategory = (catId: string) => {
    setCollapsedCategories((prev) => ({
      ...prev,
      [catId]: !prev[catId],
    }));
  };

  const handleOptionToggle = (category: string, option: string) => {
    const current = selectedFilters[category] || [];
    const updated = current.includes(option)
      ? current.filter((item) => item !== option)
      : [...current, option];
    onFilterChange(category, updated);
  };

  const hasActiveFilters = Object.values(selectedFilters).some((arr) => arr.length > 0);
  const totalActiveCount = Object.values(selectedFilters).reduce((acc, curr) => acc + curr.length, 0);

  // Render the core filter sections list
  const renderFilterList = () => (
    <div className="flex flex-col gap-6">
      {FILTER_CATEGORIES.map((cat) => {
        const isCollapsed = collapsedCategories[cat.id];
        const activeOptions = selectedFilters[cat.id] || [];

        return (
          <div key={cat.id} className="border-b border-light-border/60 pb-5 last:border-0 last:pb-0">
            {/* Category Header */}
            <button
              onClick={() => toggleCategory(cat.id)}
              className="w-full flex items-center justify-between py-1 text-left cursor-pointer group font-sans"
            >
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-black-accent group-hover:text-primary transition-colors">
                  {cat.label}
                </span>
                {activeOptions.length > 0 && (
                  <span className="flex items-center justify-center bg-primary text-black text-[9px] font-bold rounded-full h-4 min-w-4 px-1">
                    {activeOptions.length}
                  </span>
                )}
              </div>
              <ChevronDown
                className={cn(
                  'h-3.5 w-3.5 text-gray-accent/60 transition-transform duration-200 group-hover:text-black-accent',
                  isCollapsed && '-rotate-90'
                )}
              />
            </button>

            {/* Category Options */}
            <AnimatePresence initial={false}>
              {!isCollapsed && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden mt-3"
                >
                  <div className="flex flex-col gap-2.5 pl-0.5">
                    {cat.options.map((opt) => {
                      const isChecked = activeOptions.includes(opt);
                      return (
                        <label
                          key={opt}
                          className="flex items-center gap-2.5 text-xs text-black-accent/80 hover:text-black select-none cursor-pointer group font-sans font-medium"
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleOptionToggle(cat.id, opt)}
                            className="h-4 w-4 rounded border-light-border text-primary focus:ring-primary focus:ring-offset-0 cursor-pointer accent-primary"
                          />
                          <span className={cn('transition-colors', isChecked && 'text-black font-semibold')}>
                            {opt}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );

  return (
    <>
      {/* ── DESKTOP SIDEBAR ────────────────────────────────────────────────── */}
      <div className="hidden lg:flex flex-col bg-white border border-light-border rounded-[var(--radius-card)] p-5 shadow-subtle sticky top-24 max-h-[calc(100vh-120px)] overflow-y-auto scrollbar-thin">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-light-border/80 pb-4 mb-5">
          <div className="flex items-center gap-1.5">
            <SlidersHorizontal className="h-4 w-4 text-black-accent" />
            <h2 className="text-sm font-bold text-black-accent uppercase tracking-wider font-sans">Filters</h2>
          </div>
          {hasActiveFilters && (
            <button
              onClick={onClearAll}
              className="text-[10px] font-bold text-primary hover:brightness-90 transition-all flex items-center gap-1 cursor-pointer font-sans"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset</span>
            </button>
          )}
        </div>

        {/* Filters List */}
        {renderFilterList()}
      </div>

      {/* ── MOBILE TRIGGER BAR ────────────────────────────────────────────── */}
      <div className="lg:hidden w-full bg-white border-b border-light-border sticky top-16 z-30 py-3 px-4 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <button
            onClick={() => setIsMobileOpen(true)}
            className="flex-1 flex items-center justify-center gap-2 h-10 px-4 rounded-xl border border-light-border bg-white text-xs font-bold font-sans cursor-pointer hover:bg-off-white transition-colors"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Filter & Refine</span>
            {hasActiveFilters && (
              <span className="flex items-center justify-center bg-primary text-black text-[10px] font-bold rounded-full h-5 min-w-5 px-1.5 ml-1">
                {totalActiveCount}
              </span>
            )}
          </button>

          {hasActiveFilters && (
            <button
              onClick={onClearAll}
              className="flex items-center justify-center h-10 w-10 rounded-xl border border-light-border bg-white text-gray-accent hover:text-black hover:bg-off-white transition-colors cursor-pointer"
              title="Clear all filters"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* ── MOBILE DRAWER MODAL ───────────────────────────────────────────── */}
      <AnimatePresence>
        {isMobileOpen && (
          <>
            {/* Backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileOpen(false)}
              className="fixed inset-0 bg-black z-50 lg:hidden"
            />

            {/* Slide-out Panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 right-0 w-full max-w-sm bg-white z-50 flex flex-col shadow-2xl lg:hidden h-full"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-light-border px-5 py-4 shrink-0">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-black-accent" />
                  <span className="font-bold text-black-accent font-sans text-sm uppercase tracking-wider">Filters</span>
                  {hasActiveFilters && (
                    <span className="flex items-center justify-center bg-primary text-black text-[10px] font-bold rounded-full h-5 min-w-5 px-1.5">
                      {totalActiveCount}
                    </span>
                  )}
                </div>
                <button
                  onClick={() => setIsMobileOpen(false)}
                  className="h-8 w-8 flex items-center justify-center rounded-lg text-gray-accent hover:text-black hover:bg-off-white transition-colors"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>

              {/* Scrollable Filters Content */}
              <div className="flex-1 overflow-y-auto px-5 py-6">
                {renderFilterList()}
              </div>

              {/* Footer Actions */}
              <div className="border-t border-light-border p-4 bg-off-white shrink-0 flex gap-3">
                {hasActiveFilters && (
                  <button
                    onClick={() => {
                      onClearAll();
                      setIsMobileOpen(false);
                    }}
                    className="flex-1 h-11 border border-light-border bg-white rounded-xl text-xs font-bold text-black-accent hover:bg-off-white cursor-pointer font-sans"
                  >
                    Clear All
                  </button>
                )}
                <button
                  onClick={() => setIsMobileOpen(false)}
                  className="flex-2 h-11 bg-primary text-black rounded-xl text-xs font-bold hover:brightness-105 cursor-pointer font-sans shadow-sm"
                >
                  Apply Filters
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
