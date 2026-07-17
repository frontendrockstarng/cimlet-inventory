import * as React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronLeft, Info, HelpCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Product } from '@/types';
import { ImageGallery } from '@/components/catalog/ImageGallery';
import { Button } from '@/components/ui/button';
import { formatPrice, getProductCleanModel, getProductCleanTitle } from '@/lib/utils';


// Mock database to fallback to if page matches a demo laptop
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
    processor: 'Ryzen 9',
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

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const resolvedParams = await params;
  const slug = resolvedParams.slug;

  let product: Product | null = null;

  const isSupabaseConfigured =
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    !process.env.NEXT_PUBLIC_SUPABASE_URL.includes('your-project-id');

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*, product_images(*)')
        .eq('slug', slug)
        .single();

      if (!error && data) {
        product = data;
      }
    } catch (e) {
      console.error('Supabase product query error:', e);
    }
  }

  // Fallback to mock data if not found or not configured
  if (!product) {
    product = MOCK_PRODUCTS.find((p) => p.slug === slug) || null;
  }

  if (!product) {
    notFound();
  }

  // Format price
  const formattedPrice = formatPrice(product.price);

  // Generate WhatsApp Message Link
  const rawNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '+2348000000000';
  const whatsappNumber = rawNumber.replace(/[+\s\-()]/g, '');

  const whatsappMessage = `Hi CIMLET Innovation,

I'm interested in:
${product.brand} ${product.model}
${product.ram} RAM
${product.storage}
${product.processor}

Price: ${formattedPrice}

Is this device still available?`;

  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;

  const specItems = [
    { label: 'Processor', value: product.processor },
    { label: 'Generation', value: product.generation || 'N/A' },
    { label: 'RAM Memory', value: product.ram },
    { label: 'Storage', value: product.storage },
    { label: 'Graphics GPU', value: product.gpu || 'Integrated' },
    { label: 'Screen Size', value: product.screen_size },
    { label: 'Device Condition', value: product.condition },
    { label: 'Availability', value: product.status },
  ];

  const cleanTitle = getProductCleanTitle(product.brand, product.model);
  const cleanModel = getProductCleanModel(product.brand, product.model);

  return (
    <div className="min-h-screen bg-off-white pb-24 sm:pb-12">
      {/* Top back navigation */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-accent hover:text-black transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Back to catalog</span>
        </Link>
      </div>

      {/* Main Detail Container */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 bg-white rounded-[var(--radius-card)] p-6 sm:p-8 border border-light-border shadow-subtle">
          
          {/* Left Column: Image Gallery (Span 7) */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            <ImageGallery images={product.product_images || []} productName={cleanTitle} />
          </div>

          {/* Right Column: Details & CTA (Span 5) */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              {/* Product Status & Condition Badge */}
              <div className="flex items-center gap-2 mb-4">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-black-accent text-white font-sans">
                  {product.condition}
                </span>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold font-sans ${
                    product.status === 'Available'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}
                >
                  {product.status}
                </span>
              </div>

              {/* Title & Brand */}
              <div className="flex flex-col gap-1">
                <span className="text-xs uppercase tracking-widest text-primary font-bold font-mono">
                  {product.brand}
                </span>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-black-accent leading-tight font-sans">
                  {cleanModel}
                </h1>
              </div>

              {/* Specs line summary */}
              <p className="mt-3 text-sm text-gray-accent font-sans">
                {product.brand} • {product.processor} • {product.ram} RAM • {product.storage} {product.gpu ? `• ${product.gpu}` : ''}
              </p>

              {/* Price Tag */}
              <div className="mt-6 flex flex-col gap-0.5 border-y border-light-border py-4">
                <span className="text-xs uppercase tracking-wider text-gray-accent font-sans">
                  Price
                </span>
                <span className="text-3xl font-bold text-black-accent font-sans">
                  {formattedPrice}
                </span>
              </div>

              {/* Technical Specifications Grid inside Right Column */}
              <div className="mt-6 border-t border-light-border pt-4">
                <h3 className="text-xs font-bold uppercase text-black-accent/70 tracking-wider font-sans mb-3">
                  Technical Specifications
                </h3>
                <div className="grid grid-cols-1 gap-y-2.5 font-sans text-xs">
                  {specItems.map((spec) => (
                    <div key={spec.label} className="flex justify-between items-center py-1.5 border-b border-light-border/40 last:border-0">
                      <span className="text-gray-accent font-medium">{spec.label}</span>
                      <span className="text-black-accent font-semibold text-right">{spec.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Desktop / Large Screens CTA button */}
            <div className="mt-8 pt-6 border-t border-light-border hidden sm:block">
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="w-full block">
                <Button variant="primary" className="w-full h-12 text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer font-sans">
                  <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24">
                    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.457L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.625 1.451 5.403.002 9.803-4.386 9.805-9.792.001-2.618-1.02-5.08-2.879-6.942-1.859-1.862-4.33-2.887-6.944-2.888-5.409 0-9.81 4.39-9.813 9.798-.001 1.513.393 2.992 1.141 4.321l-.97 3.543 3.639-.955zM17.15 13.91c-.28-.14-1.65-.815-1.905-.907-.255-.093-.44-.14-.625.14-.185.28-.716.907-.878 1.092-.162.185-.324.208-.605.068-.28-.14-1.18-.435-2.249-1.39-.831-.741-1.393-1.657-1.556-1.936-.162-.28-.017-.43.123-.569.127-.125.28-.324.42-.486.14-.162.185-.28.28-.463.093-.185.046-.347-.023-.486-.069-.14-.625-1.504-.856-2.06-.225-.542-.453-.467-.625-.476-.162-.008-.347-.01-.532-.01-.185 0-.486.07-.74.347-.255.28-.973.95-.973 2.315 0 1.365.996 2.68 1.134 2.865.138.185 1.96 2.993 4.747 4.195.663.286 1.18.457 1.583.585.667.212 1.274.182 1.754.11.536-.08 1.65-.675 1.884-1.327.234-.652.234-1.21.165-1.327-.07-.118-.255-.186-.535-.327z" />
                  </svg>
                  <span>Contact on WhatsApp</span>
                </Button>
              </a>
            </div>

          </div>
        </div>

        {/* Description Section at the Bottom */}
        {product.description && (
          <div className="mt-8 bg-white rounded-[var(--radius-card)] p-6 sm:p-8 border border-light-border shadow-subtle">
            <h2 className="text-lg font-bold tracking-tight text-black-accent mb-3 font-sans">
              Product Description
            </h2>
            <p className="text-sm text-gray-accent font-sans leading-relaxed">
              {product.description}
            </p>
          </div>
        )}
      </div>

      {/* Mobile Sticky Bottom WhatsApp Button */}
      <div className="fixed bottom-0 left-0 right-0 z-30 sm:hidden bg-white/90 backdrop-blur-md border-t border-light-border p-4 flex gap-4 items-center">
        <div className="flex-1 flex flex-col justify-center">
          <span className="text-[10px] uppercase tracking-wider text-gray-accent font-sans">
            Price
          </span>
          <span className="text-lg font-bold text-black-accent font-sans">
            {formattedPrice}
          </span>
        </div>
        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="flex-2">
          <Button variant="primary" className="w-full h-11 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer font-sans">
            <svg className="h-4.5 w-4.5 fill-current" viewBox="0 0 24 24">
              <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.457L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.625 1.451 5.403.002 9.803-4.386 9.805-9.792.001-2.618-1.02-5.08-2.879-6.942-1.859-1.862-4.33-2.887-6.944-2.888-5.409 0-9.81 4.39-9.813 9.798-.001 1.513.393 2.992 1.141 4.321l-.97 3.543 3.639-.955zM17.15 13.91c-.28-.14-1.65-.815-1.905-.907-.255-.093-.44-.14-.625.14-.185.28-.716.907-.878 1.092-.162.185-.324.208-.605.068-.28-.14-1.18-.435-2.249-1.39-.831-.741-1.393-1.657-1.556-1.936-.162-.28-.017-.43.123-.569.127-.125.28-.324.42-.486.14-.162.185-.28.28-.463.093-.185.046-.347-.023-.486-.069-.14-.625-1.504-.856-2.06-.225-.542-.453-.467-.625-.476-.162-.008-.347-.01-.532-.01-.185 0-.486.07-.74.347-.255.28-.973.95-.973 2.315 0 1.365.996 2.68 1.134 2.865.138.185 1.96 2.993 4.747 4.195.663.286 1.18.457 1.583.585.667.212 1.274.182 1.754.11.536-.08 1.65-.675 1.884-1.327.234-.652.234-1.21.165-1.327-.07-.118-.255-.186-.535-.327z" />
            </svg>
            <span>WhatsApp Chat</span>
          </Button>
        </a>
      </div>

    </div>
  );
}
