import * as React from 'react';
import { notFound } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Product } from '@/types';
import { ProductForm } from '@/components/admin/ProductForm';
import { BackLink } from '@/components/admin/BackLink';
import { getProductCleanTitle } from '@/lib/utils';


const MOCK_PRODUCTS: Product[] = [
  { id: 'mock-1', slug: 'apple-macbook-pro-16-m3-max', brand: 'Apple', model: 'MacBook Pro 16" (M3 Max)', price: 3499, quantity: 3, condition: 'New', processor: 'Apple M3 Max', generation: 'Late 2023', ram: '36GB', storage: '1TB SSD', gpu: '30-core GPU', screen_size: '16.2 inch', description: 'The ultimate pro laptop. Supercharged by the M3 Max chip with a 16-inch Liquid Retina XDR display, incredible battery life, and pro ports.', status: 'Available', created_at: new Date().toISOString(), product_images: [{ id: 'img-1-1', product_id: 'mock-1', image_url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=60', display_order: 1 }] },
  { id: 'mock-2', slug: 'dell-xps-15-9530', brand: 'Dell', model: 'XPS 15 9530', price: 1899, quantity: 2, condition: 'Open Box', processor: 'Intel Core i7', generation: '13th Gen', ram: '16GB', storage: '512GB SSD', gpu: 'RTX 4050', screen_size: '15.6 inch', description: 'Stunning OLED touch display, premium aluminum construction, and dedicated NVIDIA RTX graphics.', status: 'Available', created_at: new Date().toISOString(), product_images: [{ id: 'img-2-1', product_id: 'mock-2', image_url: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=800&auto=format&fit=crop&q=60', display_order: 1 }] },
  { id: 'mock-3', slug: 'lenovo-thinkpad-x1-carbon-gen-11', brand: 'Lenovo', model: 'ThinkPad X1 Carbon Gen 11', price: 1649, quantity: 5, condition: 'Refurbished', processor: 'Intel Core i7', generation: '13th Gen', ram: '32GB', storage: '1TB SSD', gpu: 'Intel Iris Xe', screen_size: '14.0 inch', description: 'The legendary business laptop. Ultra-lightweight carbon fiber chassis, award-winning keyboard.', status: 'Available', created_at: new Date().toISOString(), product_images: [] },
  { id: 'mock-4', slug: 'asus-rog-zephyrus-g14', brand: 'Asus', model: 'ROG Zephyrus G14', price: 1450, quantity: 1, condition: 'Used', processor: 'Ryzen 9', generation: '7000 Series', ram: '16GB', storage: '1TB SSD', gpu: 'RTX 4060', screen_size: '14.0 inch', description: 'Incredible gaming performance in a portable 14-inch form factor.', status: 'Reserved', created_at: new Date().toISOString(), product_images: [] },
  { id: 'mock-5', slug: 'hp-spectre-x360-14', brand: 'HP', model: 'Spectre x360 14', price: 1299, quantity: 4, condition: 'New', processor: 'Intel Core i7', generation: '13th Gen', ram: '16GB', storage: '1TB SSD', gpu: 'Intel Iris Xe', screen_size: '13.5 inch', description: 'Stunning 2-in-1 convertible laptop with 3K OLED touch display.', status: 'Available', created_at: new Date().toISOString(), product_images: [] },
  { id: 'mock-6', slug: 'msi-katana-15', brand: 'MSI', model: 'Katana 15 B13V', price: 999, quantity: 2, condition: 'New', processor: 'Intel Core i7', generation: '13th Gen', ram: '16GB', storage: '1TB SSD', gpu: 'RTX 4060', screen_size: '15.6 inch', description: 'High-performance gaming laptop with 144Hz IPS-level display.', status: 'Available', created_at: new Date().toISOString(), product_images: [] },
];

interface EditPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditProductPage({ params }: EditPageProps) {
  const { id } = await params;

  const isSupabaseConfigured =
    !!(process.env.NEXT_PUBLIC_SUPABASE_URL &&
    !process.env.NEXT_PUBLIC_SUPABASE_URL.includes('your-project-id'));

  let product: Product | null = null;

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*, product_images(*)')
        .eq('id', id)
        .single();

      if (!error && data) {
        product = data as Product;
      }
    } catch {
      // Fall through to mock
    }
  }

  // Fallback to mock data
  if (!product) {
    product = MOCK_PRODUCTS.find((p) => p.id === id) || null;
  }

  if (!product) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      {/* Back Navigation */}
      <div>
        <BackLink href="/admin/products" label="Back to Products" />
      </div>

      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-black-accent tracking-tight font-sans">
          Edit Product
        </h1>
        <p className="mt-1 text-sm text-gray-accent font-sans">
          Editing:{' '}
          <span className="font-semibold text-black-accent">
            {getProductCleanTitle(product.brand, product.model)}
          </span>
        </p>
      </div>

      {/* Form */}
      <ProductForm product={product} isSupabaseConfigured={isSupabaseConfigured} />
    </div>
  );
}
