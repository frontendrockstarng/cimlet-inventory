'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PlusCircle,
  Search,
  Edit3,
  Trash2,
  ExternalLink,
  Package,
  CheckCircle2,
  AlertTriangle,
  ChevronDown,
  Laptop,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Product } from '@/types';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { cn, getProductCleanTitle } from '@/lib/utils';


const MOCK_PRODUCTS: Product[] = [
  { id: 'mock-1', slug: 'apple-macbook-pro-16-m3-max', brand: 'Apple', model: 'MacBook Pro 16" (M3 Max)', price: 3499, quantity: 3, condition: 'New', processor: 'Apple M3 Max', generation: 'Late 2023', ram: '36GB', storage: '1TB SSD', gpu: '30-core GPU', screen_size: '16.2 inch', description: null, status: 'Available', created_at: new Date().toISOString(), product_images: [{ id: 'img-1', product_id: 'mock-1', image_url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=200&auto=format&fit=crop&q=60', display_order: 1 }] },
  { id: 'mock-2', slug: 'dell-xps-15-9530', brand: 'Dell', model: 'XPS 15 9530', price: 1899, quantity: 2, condition: 'Open Box', processor: 'Intel Core i7', generation: '13th Gen', ram: '16GB', storage: '512GB SSD', gpu: 'RTX 4050', screen_size: '15.6 inch', description: null, status: 'Available', created_at: new Date().toISOString(), product_images: [{ id: 'img-2', product_id: 'mock-2', image_url: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=200&auto=format&fit=crop&q=60', display_order: 1 }] },
  { id: 'mock-3', slug: 'lenovo-thinkpad-x1-carbon-gen-11', brand: 'Lenovo', model: 'ThinkPad X1 Carbon Gen 11', price: 1649, quantity: 5, condition: 'Refurbished', processor: 'Intel Core i7', generation: '13th Gen', ram: '32GB', storage: '1TB SSD', gpu: 'Intel Iris Xe', screen_size: '14.0 inch', description: null, status: 'Available', created_at: new Date().toISOString(), product_images: [] },
  { id: 'mock-4', slug: 'asus-rog-zephyrus-g14', brand: 'Asus', model: 'ROG Zephyrus G14', price: 1450, quantity: 1, condition: 'Used', processor: 'Ryzen 9', generation: '7000 Series', ram: '16GB', storage: '1TB SSD', gpu: 'RTX 4060', screen_size: '14.0 inch', description: null, status: 'Reserved', created_at: new Date().toISOString(), product_images: [] },
  { id: 'mock-5', slug: 'hp-spectre-x360-14', brand: 'HP', model: 'Spectre x360 14', price: 1299, quantity: 4, condition: 'New', processor: 'Intel Core i7', generation: '13th Gen', ram: '16GB', storage: '1TB SSD', gpu: 'Intel Iris Xe', screen_size: '13.5 inch', description: null, status: 'Available', created_at: new Date().toISOString(), product_images: [] },
  { id: 'mock-6', slug: 'msi-katana-15', brand: 'MSI', model: 'Katana 15 B13V', price: 999, quantity: 2, condition: 'New', processor: 'Intel Core i7', generation: '13th Gen', ram: '16GB', storage: '1TB SSD', gpu: 'RTX 4060', screen_size: '15.6 inch', description: null, status: 'Available', created_at: new Date().toISOString(), product_images: [] },
];

type StatusFilter = 'All' | 'Available' | 'Reserved' | 'Sold';
const STATUS_TABS: StatusFilter[] = ['All', 'Available', 'Reserved', 'Sold'];

const isSupabaseConfigured =
  typeof process !== 'undefined' &&
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  !process.env.NEXT_PUBLIC_SUPABASE_URL.includes('your-project-id');

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    Available: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Reserved: 'bg-amber-50 text-amber-700 border-amber-200',
    Sold: 'bg-red-50 text-red-700 border-red-200',
  };
  return (
    <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border font-sans', map[status] || 'bg-gray-100 text-gray-600 border-gray-200')}>
      {status}
    </span>
  );
}

function ConditionBadge({ condition }: { condition: string }) {
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium bg-black/5 text-black-accent/70 font-sans">
      {condition}
    </span>
  );
}

export default function AdminProductsPage() {
  const router = useRouter();
  const [products, setProducts] = React.useState<Product[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>('All');
  const [search, setSearch] = React.useState('');
  const [deleteTarget, setDeleteTarget] = React.useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);
  const [statusUpdateId, setStatusUpdateId] = React.useState<string | null>(null);
  const [toast, setToast] = React.useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  React.useEffect(() => {
    const loadProducts = async () => {
      setIsLoading(true);
      if (isSupabaseConfigured) {
        try {
          const { data } = await supabase
            .from('products')
            .select('*, product_images(*)')
            .order('created_at', { ascending: false });
          setProducts(data || []);
        } catch {
          setProducts(MOCK_PRODUCTS);
        }
      } else {
        await new Promise((r) => setTimeout(r, 400)); // Simulate load
        setProducts(MOCK_PRODUCTS);
      }
      setIsLoading(false);
    };
    loadProducts();
  }, []);

  const [brandFilter, setBrandFilter] = React.useState('');
  const [ramFilter, setRamFilter] = React.useState('');
  const [storageFilter, setStorageFilter] = React.useState('');
  const [conditionFilter, setConditionFilter] = React.useState('');

  const uniqueBrands = React.useMemo(() => Array.from(new Set(products.map((p) => p.brand).filter(Boolean))), [products]);
  const uniqueRams = React.useMemo(() => Array.from(new Set(products.map((p) => p.ram).filter(Boolean))), [products]);
  const uniqueStorages = React.useMemo(() => Array.from(new Set(products.map((p) => p.storage).filter(Boolean))), [products]);
  const uniqueConditions = React.useMemo(() => Array.from(new Set(products.map((p) => p.condition).filter(Boolean))), [products]);

  const filteredProducts = React.useMemo(() => {
    let result = products;
    if (statusFilter !== 'All') {
      result = result.filter((p) => p.status === statusFilter);
    }
    if (brandFilter) {
      result = result.filter((p) => p.brand === brandFilter);
    }
    if (ramFilter) {
      result = result.filter((p) => p.ram === ramFilter);
    }
    if (storageFilter) {
      result = result.filter((p) => p.storage === storageFilter);
    }
    if (conditionFilter) {
      result = result.filter((p) => p.condition === conditionFilter);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.brand.toLowerCase().includes(q) ||
          p.model.toLowerCase().includes(q) ||
          p.processor.toLowerCase().includes(q)
      );
    }
    return result;
  }, [products, statusFilter, brandFilter, ramFilter, storageFilter, conditionFilter, search]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);

    if (isSupabaseConfigured) {
      try {
        const { error } = await supabase.from('products').delete().eq('id', deleteTarget.id);
        if (error) throw error;
      } catch {
        showToast('error', 'Failed to delete product.');
        setIsDeleting(false);
        setDeleteTarget(null);
        return;
      }
    }

    setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
    showToast('success', `"${deleteTarget.brand} ${deleteTarget.model}" deleted.`);
    setIsDeleting(false);
    setDeleteTarget(null);
  };

  const handleStatusChange = async (product: Product, newStatus: string) => {
    setStatusUpdateId(product.id);

    if (isSupabaseConfigured) {
      try {
        const { error } = await supabase
          .from('products')
          .update({ status: newStatus })
          .eq('id', product.id);
        if (error) throw error;
      } catch {
        showToast('error', 'Failed to update status.');
        setStatusUpdateId(null);
        return;
      }
    }

    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? { ...p, status: newStatus as Product['status'] } : p))
    );
    showToast('success', `Status updated to "${newStatus}"`);
    setStatusUpdateId(null);
  };

  const formatPrice = (val: number) =>
    new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(val);

  const statusCounts = React.useMemo(() => ({
    All: products.length,
    Available: products.filter((p) => p.status === 'Available').length,
    Reserved: products.filter((p) => p.status === 'Reserved').length,
    Sold: products.filter((p) => p.status === 'Sold').length,
  }), [products]);

  return (
    <div className="flex flex-col gap-6">
      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className={cn(
              'fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-[var(--radius-card)] px-4 py-3 shadow-xl border font-sans text-sm font-medium',
              toast.type === 'success' ? 'bg-white border-emerald-200 text-emerald-800' : 'bg-white border-red-200 text-red-700'
            )}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-red-500 shrink-0" />
            )}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-black-accent tracking-tight font-sans">All Products</h1>
          <p className="mt-1 text-sm text-gray-accent font-sans">
            {products.length} product{products.length !== 1 ? 's' : ''} in inventory
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 rounded-[var(--radius-btn)] bg-primary px-4 h-10 text-sm font-semibold text-black shadow-sm hover:brightness-105 transition-all font-sans shrink-0"
        >
          <PlusCircle className="h-4 w-4" />
          Add New Product
        </Link>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          {/* Status Tabs */}
          <div className="flex items-center gap-1 bg-off-white rounded-xl border border-light-border p-1 flex-wrap">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-medium font-sans transition-all cursor-pointer',
                  statusFilter === tab
                    ? 'bg-white text-black-accent shadow-subtle font-semibold'
                    : 'text-gray-accent hover:text-black-accent'
                )}
              >
                {tab}
                <span className={cn(
                  'ml-1.5 text-[10px] font-bold rounded-full px-1.5 py-0.5 tabular-nums',
                  statusFilter === tab ? 'bg-primary/15 text-primary' : 'bg-light-border text-gray-accent'
                )}>
                  {statusCounts[tab]}
                </span>
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-accent/50 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="h-9 w-full rounded-xl border border-light-border bg-white pl-8 pr-3 text-xs font-sans focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary placeholder:text-gray-accent/50"
            />
          </div>
        </div>

        {/* Specs Filters */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {/* Brand Filter */}
          <select
            value={brandFilter}
            onChange={(e) => setBrandFilter(e.target.value)}
            className="h-8 rounded-lg border border-light-border bg-white px-2.5 text-[11px] font-medium font-sans text-black-accent focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
          >
            <option value="">All Brands</option>
            {uniqueBrands.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>

          {/* RAM Filter */}
          <select
            value={ramFilter}
            onChange={(e) => setRamFilter(e.target.value)}
            className="h-8 rounded-lg border border-light-border bg-white px-2.5 text-[11px] font-medium font-sans text-black-accent focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
          >
            <option value="">All RAMs</option>
            {uniqueRams.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>

          {/* Storage Filter */}
          <select
            value={storageFilter}
            onChange={(e) => setStorageFilter(e.target.value)}
            className="h-8 rounded-lg border border-light-border bg-white px-2.5 text-[11px] font-medium font-sans text-black-accent focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
          >
            <option value="">All Storages</option>
            {uniqueStorages.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          {/* Condition Filter */}
          <select
            value={conditionFilter}
            onChange={(e) => setConditionFilter(e.target.value)}
            className="h-8 rounded-lg border border-light-border bg-white px-2.5 text-[11px] font-medium font-sans text-black-accent focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
          >
            <option value="">All Conditions</option>
            {uniqueConditions.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          {/* Reset Action */}
          {(brandFilter || ramFilter || storageFilter || conditionFilter) && (
            <button
              onClick={() => {
                setBrandFilter('');
                setRamFilter('');
                setStorageFilter('');
                setConditionFilter('');
              }}
              className="h-8 px-2.5 text-[11px] font-bold text-primary hover:brightness-95 transition-all font-sans cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Products Table */}
      <div className="rounded-[var(--radius-card)] border border-light-border bg-white overflow-hidden shadow-subtle">
        {isLoading ? (
          <div className="py-20 flex flex-col items-center gap-3">
            <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
            <p className="text-sm text-gray-accent font-sans">Loading products...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-20 flex flex-col items-center gap-3">
            <Package className="h-10 w-10 text-gray-accent/20" />
            <p className="text-sm font-medium text-gray-accent font-sans">No products found</p>
            {search && (
              <button onClick={() => setSearch('')} className="text-xs text-primary hover:underline font-sans">
                Clear search
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm font-sans">
              <thead>
                <tr className="border-b border-light-border bg-off-white/60">
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-gray-accent">
                    Product
                  </th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-gray-accent hidden md:table-cell">
                    Specs
                  </th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-gray-accent">
                    Price
                  </th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-gray-accent hidden sm:table-cell">
                    Qty
                  </th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-gray-accent">
                    Status
                  </th>
                  <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-gray-accent">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-border/60">
                {filteredProducts.map((product) => {
                  const primaryImage = product.product_images?.sort((a, b) => a.display_order - b.display_order)[0];
                  const isUpdatingStatus = statusUpdateId === product.id;

                  const cleanTitle = getProductCleanTitle(product.brand, product.model);

                  return (
                    <tr key={product.id} className="hover:bg-off-white/40 transition-colors group">
                      {/* Product Info */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative h-11 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-off-white border border-light-border">
                            {primaryImage ? (
                              <Image
                                src={primaryImage.image_url}
                                alt={cleanTitle}
                                fill
                                className="object-cover"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center">
                                <Laptop className="h-5 w-5 text-gray-accent/30" />
                              </div>
                            )}
                          </div>
                          <div className="flex flex-col min-w-0">
                            <span className="font-semibold text-black-accent text-[13px] truncate leading-tight">
                              {cleanTitle}
                            </span>
                            <div className="mt-0.5">
                              <ConditionBadge condition={product.condition} />
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Specs */}
                      <td className="px-4 py-3 hidden md:table-cell">
                        <span className="text-xs text-gray-accent font-mono">
                          {product.brand} · {product.processor} · {product.ram} · {product.storage}
                        </span>
                      </td>

                      {/* Price */}
                      <td className="px-4 py-3">
                        <span className="font-bold text-black-accent text-[13px]">
                          {formatPrice(product.price)}
                        </span>
                      </td>

                      {/* Quantity */}
                      <td className="px-4 py-3 hidden sm:table-cell">
                        <span className={cn(
                          'font-semibold text-[13px]',
                          product.quantity === 0 ? 'text-red-500' : 'text-black-accent'
                        )}>
                          {product.quantity}
                        </span>
                      </td>

                      {/* Status Dropdown */}
                      <td className="px-4 py-3">
                        <div className="relative inline-block">
                          <select
                            value={product.status}
                            onChange={(e) => handleStatusChange(product, e.target.value)}
                            disabled={isUpdatingStatus}
                            className={cn(
                              'appearance-none pl-2.5 pr-6 py-1 rounded-full text-[11px] font-semibold border cursor-pointer transition-all focus:outline-none focus:ring-1 focus:ring-primary',
                              product.status === 'Available' && 'bg-emerald-50 text-emerald-700 border-emerald-200',
                              product.status === 'Reserved' && 'bg-amber-50 text-amber-700 border-amber-200',
                              product.status === 'Sold' && 'bg-red-50 text-red-700 border-red-200',
                              isUpdatingStatus && 'opacity-50 cursor-wait'
                            )}
                          >
                            <option value="Available">Available</option>
                            <option value="Reserved">Reserved</option>
                            <option value="Sold">Sold</option>
                          </select>
                          <ChevronDown className="absolute right-1.5 top-1/2 -translate-y-1/2 h-2.5 w-2.5 pointer-events-none text-current opacity-60" />
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            href={`/product/${product.slug}`}
                            target="_blank"
                            className="p-1.5 rounded-lg text-gray-accent/50 hover:text-gray-accent hover:bg-light-border/30 transition-all"
                            aria-label="View public page"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Link>
                          <Link
                            href={`/admin/products/edit/${product.id}`}
                            className="p-1.5 rounded-lg text-gray-accent/50 hover:text-primary hover:bg-primary/5 transition-all"
                            aria-label="Edit product"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </Link>
                          <button
                            onClick={() => setDeleteTarget(product)}
                            className="p-1.5 rounded-lg text-gray-accent/50 hover:text-red-600 hover:bg-red-50 transition-all"
                            aria-label="Delete product"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => !isDeleting && setDeleteTarget(null)}
        title="Delete Product"
      >
        <div className="flex flex-col gap-5">
          <div className="flex items-start gap-3 rounded-xl bg-red-50 border border-red-100 p-4">
            <AlertTriangle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-red-800 font-sans">
                This action cannot be undone
              </p>
              <p className="mt-1 text-xs text-red-700 font-sans">
                You are about to permanently delete{' '}
                <strong>
                  {deleteTarget?.brand} {deleteTarget?.model}
                </strong>{' '}
                and all its images from the database.
              </p>
            </div>
          </div>

          <div className="flex gap-3 justify-end">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setDeleteTarget(null)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              isLoading={isDeleting}
              onClick={handleDelete}
            >
              Delete Product
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
