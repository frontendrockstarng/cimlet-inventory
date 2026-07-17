'use client';

import * as React from 'react';
import Link from 'next/link';
import { Product } from '@/types';
import { StatCard } from '@/components/admin/StatCard';
import { formatPrice, getProductCleanTitle } from '@/lib/utils';

import {
  PlusCircle,
  ArrowRight,
  ExternalLink,
  AlertTriangle,
  Package,
} from 'lucide-react';

interface DashboardContentProps {
  products: Product[];
  isSupabaseConfigured: boolean;
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    Available: 'bg-emerald-50 text-emerald-700',
    Reserved: 'bg-amber-50 text-amber-700',
    Sold: 'bg-red-50 text-red-700',
  };
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold font-sans ${map[status] || 'bg-gray-100 text-gray-600'}`}
    >
      {status}
    </span>
  );
}

export function DashboardContent({ products, isSupabaseConfigured }: DashboardContentProps) {
  const total = products.length;
  const available = products.filter((p) => p.status === 'Available').length;
  const reserved = products.filter((p) => p.status === 'Reserved').length;
  const sold = products.filter((p) => p.status === 'Sold').length;
  const recentProducts = products.slice(0, 8);

  const totalValue = products
    .filter((p) => p.status !== 'Sold')
    .reduce((sum, p) => sum + p.price * p.quantity, 0);



  return (
    <div className="flex flex-col gap-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-black-accent tracking-tight font-sans">Dashboard</h1>
          <p className="mt-1 text-sm text-gray-accent font-sans">
            Overview of your laptop inventory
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

      {/* Demo Banner */}
      {!isSupabaseConfigured && (
        <div className="flex items-start gap-3 rounded-[var(--radius-card)] bg-amber-50 border border-amber-200 p-4">
          <AlertTriangle className="h-4.5 w-4.5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-amber-800 font-sans">Demo Mode Active</p>
            <p className="mt-0.5 text-xs text-amber-700 font-sans">
              Supabase is not configured. Showing simulated data. Update{' '}
              <code className="bg-amber-100 px-1 py-0.5 rounded text-[11px]">.env.local</code> to connect to your database.
            </p>
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Products" value={total} icon="package" color="primary" />
        <StatCard label="Available" value={available} icon="check-circle" color="green" />
        <StatCard label="Reserved" value={reserved} icon="clock" color="yellow" />
        <StatCard label="Sold" value={sold} icon="x-circle" color="red" />
      </div>

      {/* Inventory Value Banner */}
      <div className="rounded-[var(--radius-card)] border border-light-border bg-white p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wider text-gray-accent font-sans font-semibold">
            Estimated Active Inventory Value
          </p>
          <p className="mt-1 text-3xl font-bold text-black-accent font-sans">
            {formatPrice(totalValue)}
          </p>
          <p className="mt-0.5 text-xs text-gray-accent font-sans">
            Based on {available + reserved} active listings
          </p>
        </div>
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline font-sans shrink-0"
        >
          Manage Inventory
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Recent Products */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-black-accent font-sans">Recent Products</h2>
          <Link
            href="/admin/products"
            className="text-xs font-medium text-primary hover:underline font-sans flex items-center gap-1"
          >
            View all <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="rounded-[var(--radius-card)] border border-light-border bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm font-sans">
              <thead>
                <tr className="border-b border-light-border bg-off-white/60">
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-gray-accent">
                    Product
                  </th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-gray-accent hidden sm:table-cell">
                    Condition
                  </th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-gray-accent">
                    Price
                  </th>
                  <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-gray-accent hidden md:table-cell">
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
                {recentProducts.map((product) => {
                  const cleanTitle = getProductCleanTitle(product.brand, product.model);
                  return (
                    <tr key={product.id} className="hover:bg-off-white/40 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex flex-col">
                          <span className="font-semibold text-black-accent text-[13px] line-clamp-1">
                            {cleanTitle}
                          </span>
                          <span className="text-[11px] text-gray-accent font-mono">
                            {product.brand} · {product.ram} · {product.storage}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 hidden sm:table-cell">
                        <span className="text-xs text-gray-accent">{product.condition}</span>
                      </td>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-black-accent text-[13px]">
                        {formatPrice(product.price)}
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className="text-xs text-gray-accent">{product.quantity}</span>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={product.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/admin/products/edit/${product.id}`}
                          className="text-xs font-medium text-primary hover:underline"
                        >
                          Edit
                        </Link>
                        <Link
                          href={`/product/${product.slug}`}
                          target="_blank"
                          className="text-gray-accent/60 hover:text-gray-accent transition-colors"
                          aria-label="View public page"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {recentProducts.length === 0 && (
            <div className="py-12 text-center">
              <Package className="mx-auto h-8 w-8 text-gray-accent/20 mb-3" />
              <p className="text-sm font-medium text-gray-accent font-sans">No products yet</p>
              <Link href="/admin/products/new" className="mt-2 text-xs text-primary hover:underline font-sans">
                Add your first product →
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
