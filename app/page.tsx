import * as React from 'react';
import { supabase } from '@/lib/supabase';
import { Product } from '@/types';
import { ProductCard } from '@/components/catalog/ProductCard';
import { SearchClientWrapper } from './SearchClientWrapper';
import { Pagination } from '@/components/catalog/Pagination';

// Premium Mock Data to display when Supabase is not configured or empty
const MOCK_PRODUCTS: Product[] = [
  {
    id: 'mock-1',
    slug: 'apple-macbook-pro-16-m3-max',
    brand: 'Apple',
    model: 'MacBook Pro 16" (M3 Max)',
    price: 5250000,
    quantity: 3,
    condition: 'New',
    processor: 'Apple M3 Max',
    generation: 'Late 2023',
    ram: '36GB',
    storage: '1TB SSD',
    gpu: '30-core GPU',
    screen_size: '16.2 inch',
    description: 'The ultimate pro laptop. Supercharged by the M3 Max chip with a 16-inch Liquid Retina XDR display, incredible battery life, and pro ports.',
    status: 'Available',
    created_at: new Date().toISOString(),
    product_images: [
      {
        id: 'img-1-1',
        product_id: 'mock-1',
        image_url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=60',
        display_order: 1,
      },
      {
        id: 'img-1-2',
        product_id: 'mock-1',
        image_url: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=800&auto=format&fit=crop&q=60',
        display_order: 2,
      }
    ],
  },
  {
    id: 'mock-2',
    slug: 'dell-xps-15-9530',
    brand: 'Dell',
    model: 'XPS 15 9530',
    price: 2850000,
    quantity: 2,
    condition: 'Open Box',
    processor: 'Intel Core i7',
    generation: '13th Gen',
    ram: '16GB',
    storage: '512GB SSD',
    gpu: 'RTX 4050',
    screen_size: '15.6 inch',
    description: 'Stunning OLED touch display, premium aluminum construction, and dedicated NVIDIA RTX graphics. Perfect for creators and business professionals.',
    status: 'Available',
    created_at: new Date().toISOString(),
    product_images: [
      {
        id: 'img-2-1',
        product_id: 'mock-2',
        image_url: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=800&auto=format&fit=crop&q=60',
        display_order: 1,
      }
    ],
  },
  {
    id: 'mock-3',
    slug: 'lenovo-thinkpad-x1-carbon-gen-11',
    brand: 'Lenovo',
    model: 'ThinkPad X1 Carbon Gen 11',
    price: 2475000,
    quantity: 5,
    condition: 'Refurbished',
    processor: 'Intel Core i7',
    generation: '13th Gen',
    ram: '32GB',
    storage: '1TB SSD',
    gpu: 'Intel Iris Xe',
    screen_size: '14.0 inch',
    description: 'The legendary business laptop. Ultra-lightweight carbon fiber chassis, award-winning keyboard, robust security features, and stellar battery life.',
    status: 'Available',
    created_at: new Date().toISOString(),
    product_images: [
      {
        id: 'img-3-1',
        product_id: 'mock-3',
        image_url: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800&auto=format&fit=crop&q=60',
        display_order: 1,
      }
    ],
  },
  {
    id: 'mock-4',
    slug: 'asus-rog-zephyrus-g14',
    brand: 'Asus',
    model: 'ROG Zephyrus G14',
    price: 2175000,
    quantity: 1,
    condition: 'Used',
    processor: 'AMD Ryzen 9',
    generation: '7000 Series',
    ram: '16GB',
    storage: '1TB SSD',
    gpu: 'RTX 4060',
    screen_size: '14.0 inch',
    description: 'Incredible gaming performance in a portable 14-inch form factor. Features a beautiful ROG Nebula display, liquid metal cooling, and animatrix LED lid.',
    status: 'Reserved',
    created_at: new Date().toISOString(),
    product_images: [
      {
        id: 'img-4-1',
        product_id: 'mock-4',
        image_url: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=800&auto=format&fit=crop&q=60',
        display_order: 1,
      }
    ],
  },
  {
    id: 'mock-5',
    slug: 'hp-spectre-x360-14',
    brand: 'HP',
    model: 'Spectre x360 14',
    price: 1950000,
    quantity: 4,
    condition: 'New',
    processor: 'Intel Core i7',
    generation: '13th Gen',
    ram: '16GB',
    storage: '1TB SSD',
    gpu: 'Intel Iris Xe',
    screen_size: '13.5 inch',
    description: 'Stunning 2-in-1 convertible laptop. Premium gem-cut chassis, 3K OLED touch display, premium quad speakers, and included stylus.',
    status: 'Available',
    created_at: new Date().toISOString(),
    product_images: [
      {
        id: 'img-5-1',
        product_id: 'mock-5',
        image_url: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=800&auto=format&fit=crop&q=60',
        display_order: 1,
      }
    ],
  },
  {
    id: 'mock-6',
    slug: 'msi-katana-15',
    brand: 'MSI',
    model: 'Katana 15 B13V',
    price: 1500000,
    quantity: 2,
    condition: 'New',
    processor: 'Intel Core i7',
    generation: '13th Gen',
    ram: '16GB',
    storage: '1TB SSD',
    gpu: 'RTX 4060',
    screen_size: '15.6 inch',
    description: 'High-performance gaming laptop with a 144Hz IPS-level display, RGB backlit keyboard, and Cooler Boost 5 technology.',
    status: 'Available',
    created_at: new Date().toISOString(),
    product_images: [
      {
        id: 'img-6-1',
        product_id: 'mock-6',
        image_url: 'https://images.unsplash.com/photo-1593642532842-98d0fd5ebc1a?w=800&auto=format&fit=crop&q=60',
        display_order: 1,
      }
    ],
  }
];

// Delimiter for multi-value filter params that avoids collision with commas in labels
const FILTER_DELIMITER = '|';

// Integrated GPU keywords — if a product's GPU contains any of these, it counts as "Integrated"
const INTEGRATED_GPU_KEYWORDS = ['intel iris', 'intel uhd', 'intel hd', 'integrated', 'apple', 'core gpu', 'amd radeon (integrated)'];

/**
 * Check if a product's GPU value matches the "Integrated" filter option.
 */
function isIntegratedGpu(gpuValue: string | null): boolean {
  if (!gpuValue) return false;
  const lower = gpuValue.toLowerCase();
  return INTEGRATED_GPU_KEYWORDS.some((kw) => lower.includes(kw)) || /^\d+-core gpu$/i.test(gpuValue);
}

/**
 * Check if a product's GPU matches any of the selected GPU filter values.
 * Uses partial matching for discrete GPUs and semantic matching for "Integrated".
 */
function matchesGpuFilter(gpuValue: string | null, selectedGpus: string[]): boolean {
  if (!gpuValue) return false;
  return selectedGpus.some((filterGpu) => {
    if (filterGpu === 'Integrated') {
      return isIntegratedGpu(gpuValue);
    }
    if (filterGpu === 'Radeon') {
      // Match dedicated Radeon GPUs but not "Intel Iris" etc.
      const lower = gpuValue.toLowerCase();
      return lower.includes('radeon') && !lower.includes('integrated');
    }
    // For specific GPU models like "RTX 4060" — partial match
    return gpuValue.toLowerCase().includes(filterGpu.toLowerCase());
  });
}

/**
 * Check if a product's processor matches any of the selected processor filter values.
 * Uses case-insensitive partial matching.
 */
function matchesProcessorFilter(processorValue: string, selectedProcessors: string[]): boolean {
  const lower = processorValue.toLowerCase();
  return selectedProcessors.some((filterProc) => lower.includes(filterProc.toLowerCase()));
}

/**
 * Parse the price filter param. Uses pipe delimiter to avoid comma collision.
 */
function parsePriceRanges(priceParam: string): string[] {
  return priceParam.split(FILTER_DELIMITER).filter(Boolean);
}

/**
 * Check if a price matches any of the selected price range labels.
 */
function matchesPriceFilter(price: number, selectedRanges: string[]): boolean {
  return selectedRanges.some((range) => {
    if (range === 'Under ₦500,000') return price < 500000;
    if (range === '₦500,000 - ₦1,000,000') return price >= 500000 && price <= 1000000;
    if (range === '₦1,000,000 - ₦1,500,000') return price >= 1000000 && price <= 1500000;
    if (range === '₦1,500,000 - ₦2,000,000') return price >= 1500000 && price <= 2000000;
    if (range === '₦2,000,000+') return price > 2000000;
    return true;
  });
}

interface PageProps {
  searchParams: Promise<{
    q?: string;
    brand?: string;
    price?: string;
    condition?: string;
    processor?: string;
    ram?: string;
    storage?: string;
    gpu?: string;
    page?: string;
  }>;
}

export default async function CatalogPage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams;
  const q = resolvedParams.q || '';
  const brand = resolvedParams.brand || '';
  const price = resolvedParams.price || '';
  const condition = resolvedParams.condition || '';
  const processor = resolvedParams.processor || '';
  const ram = resolvedParams.ram || '';
  const storage = resolvedParams.storage || '';
  const gpu = resolvedParams.gpu || '';

  let products: Product[] = [];
  let isMockUsed = false;

  const isSupabaseConfigured =
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    !process.env.NEXT_PUBLIC_SUPABASE_URL.includes('your-project-id');

  if (isSupabaseConfigured) {
    try {
      // Build Supabase Query
      let query = supabase
        .from('products')
        .select('*, product_images(*)');

      // Hide sold products in the public catalog
      query = query.in('status', ['Available', 'Reserved']);

      // Apply search keyword
      if (q) {
        query = query.or(
          `brand.ilike.%${q}%,model.ilike.%${q}%,processor.ilike.%${q}%,ram.ilike.%${q}%,storage.ilike.%${q}%,gpu.ilike.%${q}%`
        );
      }

      // Apply Brand Filter (pipe-delimited)
      if (brand) {
        query = query.in('brand', brand.split(FILTER_DELIMITER));
      }

      // Apply Condition Filter (pipe-delimited)
      if (condition) {
        query = query.in('condition', condition.split(FILTER_DELIMITER));
      }

      // Apply Processor Filter (partial match via ilike, pipe-delimited)
      if (processor) {
        const processors = processor.split(FILTER_DELIMITER);
        const orConditions = processors.map((p) => `processor.ilike.%${p}%`).join(',');
        query = query.or(orConditions);
      }

      // Apply RAM Filter (pipe-delimited)
      if (ram) {
        query = query.in('ram', ram.split(FILTER_DELIMITER));
      }

      // Apply Storage Filter (pipe-delimited)
      if (storage) {
        query = query.in('storage', storage.split(FILTER_DELIMITER));
      }

      // GPU filter is applied client-side after fetch because we need semantic "Integrated" matching
      // that can't easily be expressed as a single Supabase filter.

      // Execute Query
      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;
      products = data || [];

      // Apply Client-Side GPU Filtering
      if (gpu && products.length > 0) {
        const selectedGpus = gpu.split(FILTER_DELIMITER);
        products = products.filter((p) => matchesGpuFilter(p.gpu, selectedGpus));
      }

      // Apply Client-Side Price Filtering (pipe-delimited, handles complex range logic)
      if (price && products.length > 0) {
        const priceRanges = parsePriceRanges(price);
        products = products.filter((p) => matchesPriceFilter(p.price, priceRanges));
      }

      // If Supabase is connected but empty, let's load mock data for demonstration
      if (products.length === 0 && !q && !brand && !price && !condition && !processor && !ram && !storage && !gpu) {
        products = MOCK_PRODUCTS;
        isMockUsed = true;
      }
    } catch (e) {
      console.error('Supabase query failed, falling back to mock data:', e);
      products = MOCK_PRODUCTS;
      isMockUsed = true;
    }
  } else {
    products = MOCK_PRODUCTS;
    isMockUsed = true;
  }

  // Filter Mock Data directly if Supabase is not used/errored out
  if (isMockUsed) {
    products = MOCK_PRODUCTS.filter((p) => {
      // Hide sold
      if (p.status === 'Sold') return false;

      // Search keyword
      if (q) {
        const queryLower = q.toLowerCase();
        const matchesSearch =
          p.brand.toLowerCase().includes(queryLower) ||
          p.model.toLowerCase().includes(queryLower) ||
          p.processor.toLowerCase().includes(queryLower) ||
          p.ram.toLowerCase().includes(queryLower) ||
          p.storage.toLowerCase().includes(queryLower) ||
          (p.gpu && p.gpu.toLowerCase().includes(queryLower));
        if (!matchesSearch) return false;
      }

      // Brand (pipe-delimited)
      if (brand) {
        const brands = brand.split(FILTER_DELIMITER);
        if (!brands.includes(p.brand)) return false;
      }

      // Condition (pipe-delimited)
      if (condition) {
        const conditions = condition.split(FILTER_DELIMITER);
        if (!conditions.includes(p.condition)) return false;
      }

      // Processor (partial match, pipe-delimited)
      if (processor) {
        const processors = processor.split(FILTER_DELIMITER);
        if (!matchesProcessorFilter(p.processor, processors)) return false;
      }

      // RAM (pipe-delimited)
      if (ram) {
        const rams = ram.split(FILTER_DELIMITER);
        if (!rams.includes(p.ram)) return false;
      }

      // Storage (pipe-delimited)
      if (storage) {
        const storages = storage.split(FILTER_DELIMITER);
        if (!storages.includes(p.storage)) return false;
      }

      // GPU (semantic match, pipe-delimited)
      if (gpu) {
        const gpus = gpu.split(FILTER_DELIMITER);
        if (!matchesGpuFilter(p.gpu, gpus)) return false;
      }

      // Price (pipe-delimited)
      if (price) {
        const priceRanges = parsePriceRanges(price);
        if (!matchesPriceFilter(p.price, priceRanges)) return false;
      }

      return true;
    });
  }

  // Slicing pagination logic
  const ITEMS_PER_PAGE = 12;
  const page = parseInt(resolvedParams.page || '1', 10) || 1;
  const totalItems = products.length;
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
  const paginatedProducts = products.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  return (
    <div className="flex flex-col min-h-screen">
      <SearchClientWrapper>
        {/* Banner highlighting demo state if keys aren't set */}
        {!isSupabaseConfigured && (
          <div className="mb-6 rounded-xl bg-primary/10 border border-primary/20 p-4 text-xs font-sans text-black-accent/80 flex items-center justify-between gap-4">
            <div>
              <span className="font-semibold text-primary">Demo Mode</span>: Supabase credentials are not configured in your <code className="bg-black/5 px-1 py-0.5 rounded">.env.local</code>. Running on simulated catalog mock data.
            </div>
          </div>
        )}

        {/* Catalog Grid Section */}
        {paginatedProducts.length > 0 ? (
          <div className="flex flex-col gap-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3">
              {paginatedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            
            <Pagination currentPage={page} totalPages={totalPages} />
          </div>
        ) : (
          /* Empty state */
          <div className="flex flex-col items-center justify-center py-20 text-center select-none">
            <svg
              className="mx-auto h-16 w-16 text-gray-accent/20 mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <rect width="18" height="12" x="3" y="4" rx="2" strokeWidth="1.5" />
              <line x1="8" x2="16" y1="12" y2="12" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <h3 className="text-base font-semibold text-black-accent">No Devices Found</h3>
            <p className="mt-1 text-sm text-gray-accent max-w-md">
              We couldn&apos;t find any premium devices matching your selected filters or search terms. Try clearing some selections.
            </p>
          </div>
        )}
      </SearchClientWrapper>
    </div>
  );
}
