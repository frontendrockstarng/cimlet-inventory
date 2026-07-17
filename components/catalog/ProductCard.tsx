'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Cpu, ShieldAlert } from 'lucide-react';
import { Product } from '@/types';
import { cn, formatPrice, getProductCleanTitle } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface ProductCardProps {
  product: Product;
  isAdminView?: boolean;
}

export function ProductCard({ product, isAdminView = false }: ProductCardProps) {
  // Find primary image (lowest display_order) or fallback to first image
  const images = product.product_images || [];
  const primaryImage =
    images.length > 0
      ? [...images].sort((a, b) => a.display_order - b.display_order)[0]?.image_url
      : null;

  // Format price
  const formattedPrice = formatPrice(product.price);

  const cleanTitle = getProductCleanTitle(product.brand, product.model);

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -4 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className="group relative flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-light-border bg-white p-4 shadow-subtle transition-shadow hover:shadow-[0_4px_20px_rgba(0,0,0,0.06)]"
    >
      {/* Product Image Area */}
      <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-off-white flex items-center justify-center">
        {primaryImage ? (
          <Image
            src={primaryImage}
            alt={cleanTitle}
            fill
            sizes="(max-w-768px) 100vw, (max-w-1200px) 50vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          // Luxury Laptop Vector Placeholder
          <div className="flex flex-col items-center justify-center text-gray-accent/30 p-6 select-none">
            <svg
              className="h-16 w-16 mb-2 text-gray-accent/20"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <rect width="18" height="12" x="3" y="4" rx="2" strokeWidth="1.5" />
              <path d="M2 20h20M7 20v-4h10v4" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <span className="text-[10px] uppercase tracking-wider font-semibold font-mono">
              No Image Available
            </span>
          </div>
        )}

        {/* Status badges */}
        {product.status !== 'Available' && (
          <div className="absolute top-2.5 right-2.5">
            <span
              className={cn(
                'inline-flex items-center px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider shadow-sm font-sans',
                product.status === 'Reserved'
                  ? 'bg-yellow-100 text-yellow-800'
                  : 'bg-red-100 text-red-800'
              )}
            >
              {product.status}
            </span>
          </div>
        )}

        {/* Condition Badge */}
        <div className="absolute top-2.5 left-2.5">
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium bg-black/60 text-white backdrop-blur-[2px] font-sans">
            {product.condition}
          </span>
        </div>
      </div>

      {/* Product Content Details */}
      <div className="flex flex-1 flex-col pt-4">
        {/* Title */}
        <h3 className="text-[16px] font-semibold tracking-tight text-black-accent line-clamp-1 group-hover:text-primary transition-colors font-sans">
          {cleanTitle}
        </h3>

        {/* Short specs line */}
        <div className="mt-2 text-xs text-gray-accent/80 font-sans leading-relaxed min-h-[38px] flex flex-col justify-center">
          <div className="flex items-center gap-1">
            <Cpu className="h-3 w-3 shrink-0 text-gray-accent/50" />
            <span className="line-clamp-1">
              <span className="font-semibold text-black-accent/70">{product.brand}</span> · {product.processor} {product.generation ? `(${product.generation})` : ''}
            </span>
          </div>
          <div className="mt-0.5 text-gray-accent/70 font-mono text-[11px]">
            {product.ram} RAM • {product.storage} {product.gpu ? `• ${product.gpu}` : ''}
          </div>
        </div>

        {/* Price & Action button footer */}
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-light-border/60 pt-3">
          <div className="flex flex-col">
            <span className="text-[11px] uppercase tracking-wider text-gray-accent font-sans">
              Price
            </span>
            <span className="text-[18px] font-bold text-black-accent font-sans">
              {formattedPrice}
            </span>
          </div>

          <Link href={isAdminView ? `/admin/products/edit/${product.id}` : `/product/${product.slug}`} passHref>
            <Button
              variant={isAdminView ? 'secondary' : 'primary'}
              size="sm"
              className="text-xs h-9 px-3.5 cursor-pointer font-sans"
            >
              {isAdminView ? 'Edit' : 'View Details'}
            </Button>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
