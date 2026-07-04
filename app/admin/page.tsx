import { supabase } from '@/lib/supabase';
import { Product } from '@/types';
import { DashboardContent } from '@/components/admin/DashboardContent';

// Mock products for demo mode
const MOCK_PRODUCTS: Product[] = [
  { id: 'mock-1', slug: 'apple-macbook-pro-16-m3-max', brand: 'Apple', model: 'MacBook Pro 16" (M3 Max)', price: 3499, quantity: 3, condition: 'New', processor: 'Apple M3 Max', generation: 'Late 2023', ram: '36GB', storage: '1TB SSD', gpu: '30-core GPU', screen_size: '16.2 inch', description: null, status: 'Available', created_at: new Date().toISOString() },
  { id: 'mock-2', slug: 'dell-xps-15-9530', brand: 'Dell', model: 'XPS 15 9530', price: 1899, quantity: 2, condition: 'Open Box', processor: 'Intel Core i7', generation: '13th Gen', ram: '16GB', storage: '512GB SSD', gpu: 'RTX 4050', screen_size: '15.6 inch', description: null, status: 'Available', created_at: new Date().toISOString() },
  { id: 'mock-3', slug: 'lenovo-thinkpad-x1-carbon-gen-11', brand: 'Lenovo', model: 'ThinkPad X1 Carbon Gen 11', price: 1649, quantity: 5, condition: 'Refurbished', processor: 'Intel Core i7', generation: '13th Gen', ram: '32GB', storage: '1TB SSD', gpu: 'Intel Iris Xe', screen_size: '14.0 inch', description: null, status: 'Available', created_at: new Date().toISOString() },
  { id: 'mock-4', slug: 'asus-rog-zephyrus-g14', brand: 'Asus', model: 'ROG Zephyrus G14', price: 1450, quantity: 1, condition: 'Used', processor: 'Ryzen 9', generation: '7000 Series', ram: '16GB', storage: '1TB SSD', gpu: 'RTX 4060', screen_size: '14.0 inch', description: null, status: 'Reserved', created_at: new Date().toISOString() },
  { id: 'mock-5', slug: 'hp-spectre-x360-14', brand: 'HP', model: 'Spectre x360 14', price: 1299, quantity: 4, condition: 'New', processor: 'Intel Core i7', generation: '13th Gen', ram: '16GB', storage: '1TB SSD', gpu: 'Intel Iris Xe', screen_size: '13.5 inch', description: null, status: 'Available', created_at: new Date().toISOString() },
  { id: 'mock-6', slug: 'msi-katana-15', brand: 'MSI', model: 'Katana 15 B13V', price: 999, quantity: 2, condition: 'New', processor: 'Intel Core i7', generation: '13th Gen', ram: '16GB', storage: '1TB SSD', gpu: 'RTX 4060', screen_size: '15.6 inch', description: null, status: 'Available', created_at: new Date().toISOString() },
];

export const metadata = {
  title: 'Admin Dashboard | CIMLET Innovation',
};

export default async function AdminDashboardPage() {
  const isSupabaseConfigured =
    !!(process.env.NEXT_PUBLIC_SUPABASE_URL &&
    !process.env.NEXT_PUBLIC_SUPABASE_URL.includes('your-project-id'));

  let products: Product[] = [];

  if (isSupabaseConfigured) {
    try {
      const { data } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });
      products = data || [];
    } catch {
      products = MOCK_PRODUCTS;
    }
  } else {
    products = MOCK_PRODUCTS;
  }

  return (
    <DashboardContent
      products={products}
      isSupabaseConfigured={isSupabaseConfigured}
    />
  );
}
