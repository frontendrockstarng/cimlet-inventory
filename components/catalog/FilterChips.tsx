'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, SlidersHorizontal, X } from 'lucide-react';
import { cn } from '@/lib/utils';

// Define the filter categories and options
// NOTE: These options must be kept in sync with FilterSidebar.tsx and the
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
    label: 'RAM',
    options: ['8GB', '12GB', '16GB', '24GB', '32GB', '36GB', '64GB'],
  },
  {
    id: 'storage',
    label: 'Storage',
    options: ['256GB SSD', '512GB SSD', '1TB SSD', '2TB SSD'],
  },
  {
    id: 'gpu',
    label: 'GPU',
    options: ['Integrated', 'RTX 3050 TI', 'RTX 4050', 'RTX 4060', 'RTX 4070', 'RTX 5060', 'RTX 5080', 'Radeon'],
  },
];

interface FilterChipsProps {
  selectedFilters: Record<string, string[]>;
  onFilterChange: (category: string, values: string[]) => void;
  onClearAll: () => void;
}

export function FilterChips({ selectedFilters, onFilterChange, onClearAll }: FilterChipsProps) {
  const [activeCategory, setActiveCategory] = React.useState<string | null>(null);
  const [isMobileOpen, setIsMobileOpen] = React.useState(false);

  const toggleCategory = (categoryId: string) => {
    setActiveCategory(activeCategory === categoryId ? null : categoryId);
  };

  const handleOptionSelect = (category: string, option: string) => {
    const current = selectedFilters[category] || [];
    const updated = current.includes(option)
      ? current.filter((item) => item !== option)
      : [...current, option];
    onFilterChange(category, updated);
  };

  const hasActiveFilters = Object.values(selectedFilters).some((arr) => arr.length > 0);

  const getSelectedCount = (category: string) => {
    return selectedFilters[category]?.length || 0;
  };

  return (
    <div className="w-full bg-white/70 backdrop-blur-sm border-b border-light-border sticky top-16 z-30 py-3">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          
          {/* Categories Horizontal Scroll */}
          <div className="flex-1 overflow-x-auto scrollbar-none flex items-center gap-2 pr-4">
            <button
              onClick={() => setIsMobileOpen(!isMobileOpen)}
              className={cn(
                'flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-medium font-sans cursor-pointer transition-all shrink-0',
                isMobileOpen || hasActiveFilters
                  ? 'border-black-accent bg-black-accent text-white'
                  : 'border-light-border bg-white text-black hover:border-gray-accent/40'
              )}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filters</span>
              {hasActiveFilters && (
                <span className="flex items-center justify-center bg-primary text-black text-[10px] font-bold rounded-full h-4 min-w-4 px-1">
                  {Object.values(selectedFilters).reduce((acc, curr) => acc + curr.length, 0)}
                </span>
              )}
            </button>

            <span className="h-4 w-[1px] bg-light-border shrink-0" />

            {FILTER_CATEGORIES.map((cat) => {
              const count = getSelectedCount(cat.id);
              const isActive = activeCategory === cat.id;

              return (
                <button
                  key={cat.id}
                  onClick={() => toggleCategory(cat.id)}
                  className={cn(
                    'flex items-center gap-1 px-3.5 py-1.5 rounded-full border text-xs font-sans font-medium cursor-pointer transition-all shrink-0',
                    count > 0
                      ? 'border-primary bg-primary/5 text-primary focus:ring-1 focus:ring-primary'
                      : isActive
                      ? 'border-black-accent bg-off-white text-black'
                      : 'border-light-border bg-white text-black hover:border-gray-accent/40'
                  )}
                >
                  <span>{cat.label}</span>
                  {count > 0 ? (
                    <span className="flex items-center justify-center bg-primary text-black text-[10px] font-bold rounded-full h-4 w-4">
                      {count}
                    </span>
                  ) : (
                    <ChevronDown className="h-3 w-3 text-gray-accent/60" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Clear All Button */}
          {hasActiveFilters && (
            <button
              onClick={onClearAll}
              className="text-xs font-medium text-gray-accent hover:text-black transition-colors flex items-center gap-1 cursor-pointer shrink-0"
            >
              <span>Clear</span>
              <X className="h-3 w-3" />
            </button>
          )}
        </div>

        {/* Dropdown Options Expand Panel */}
        <AnimatePresence>
          {(activeCategory || isMobileOpen) && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden mt-3"
            >
              <div className="bg-off-white/80 rounded-[var(--radius-card)] p-4 border border-light-border flex flex-col gap-4">
                {isMobileOpen ? (
                  // Expand All Filters Mode
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                    {FILTER_CATEGORIES.map((cat) => (
                      <div key={cat.id} className="flex flex-col gap-2">
                        <span className="text-xs font-semibold text-black-accent/70 px-1">
                          {cat.label}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {cat.options.map((opt) => {
                            const isSelected = selectedFilters[cat.id]?.includes(opt);
                            return (
                              <button
                                key={opt}
                                onClick={() => handleOptionSelect(cat.id, opt)}
                                className={cn(
                                  'text-xs px-2.5 py-1 rounded-full border transition-all cursor-pointer font-sans',
                                  isSelected
                                    ? 'bg-primary border-primary text-black font-semibold'
                                    : 'bg-white border-light-border text-black hover:border-gray-accent/40'
                                )}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  // Single Category Expanded Panel Mode
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-black-accent/70">
                        Filter by {FILTER_CATEGORIES.find((c) => c.id === activeCategory)?.label}
                      </span>
                      <button
                        onClick={() => setActiveCategory(null)}
                        className="text-[10px] font-semibold text-gray-accent hover:text-black"
                      >
                        Close
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {FILTER_CATEGORIES.find((c) => c.id === activeCategory)?.options.map((opt) => {
                        const isSelected = selectedFilters[activeCategory!]?.includes(opt);
                        return (
                          <button
                            key={opt}
                            onClick={() => handleOptionSelect(activeCategory!, opt)}
                            className={cn(
                              'text-xs px-3 py-1.5 rounded-full border transition-all cursor-pointer font-sans',
                              isSelected
                                ? 'bg-primary border-primary text-black font-semibold shadow-sm'
                                : 'bg-white border-light-border text-black hover:border-gray-accent/40'
                            )}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
