'use client';

import * as React from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ProductImage } from '@/types';

interface ImageGalleryProps {
  images: ProductImage[];
  productName: string;
}

export function ImageGallery({ images, productName }: ImageGalleryProps) {
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const [dragDirection, setDragDirection] = React.useState(0);

  // If no images, we will display a placeholder
  const sortedImages = React.useMemo(() => {
    return [...images].sort((a, b) => a.display_order - b.display_order);
  }, [images]);

  const handleNext = () => {
    if (sortedImages.length <= 1) return;
    setDragDirection(1);
    setActiveIndex((prev) => (prev + 1) % sortedImages.length);
  };

  const handlePrev = () => {
    if (sortedImages.length <= 1) return;
    setDragDirection(-1);
    setActiveIndex((prev) => (prev - 1 + sortedImages.length) % sortedImages.length);
  };

  // Drag/Swipe handler
  const handleDragEnd = (event: any, info: any) => {
    const swipeThreshold = 50;
    if (info.offset.x < -swipeThreshold) {
      handleNext();
    } else if (info.offset.x > swipeThreshold) {
      handlePrev();
    }
  };

  if (sortedImages.length === 0) {
    return (
      <div className="relative aspect-square w-full rounded-2xl bg-off-white flex items-center justify-center border border-light-border select-none">
        <svg
          className="h-20 w-20 text-gray-accent/20"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <rect width="18" height="12" x="3" y="4" rx="2" strokeWidth="1.5" />
          <path d="M2 20h20M7 20v-4h10v4" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  const activeImage = sortedImages[activeIndex]?.image_url;

  return (
    <div className="flex flex-col gap-4">
      {/* Main Large Image Display */}
      <div className="relative aspect-4/3 w-full overflow-hidden rounded-2xl border border-light-border bg-off-white select-none">
        <div className="absolute top-3 right-3 z-10 flex gap-2">
          <button
            onClick={() => setIsFullscreen(true)}
            className="flex items-center justify-center p-2 rounded-full bg-white/80 backdrop-blur-[2px] text-black shadow-sm border border-light-border/40 hover:bg-white hover:scale-105 active:scale-95 transition-all cursor-pointer"
            aria-label="Maximize image"
          >
            <Maximize2 className="h-4 w-4" />
          </button>
        </div>

        <AnimatePresence initial={false} custom={dragDirection}>
          <motion.div
            key={activeIndex}
            custom={dragDirection}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0"
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.6}
            onDragEnd={handleDragEnd}
          >
            <Image
              src={activeImage}
              alt={`${productName} - Image ${activeIndex + 1}`}
              fill
              sizes="(max-w-1024px) 100vw, 50vw"
              className="object-cover cursor-zoom-in"
              priority={activeIndex === 0}
              onClick={() => setIsFullscreen(true)}
            />
          </motion.div>
        </AnimatePresence>

        {/* Navigation Arrows */}
        {sortedImages.length > 1 && (
          <>
            <button
              onClick={handlePrev}
              className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/80 border border-light-border/40 shadow-sm backdrop-blur-[2px] text-black hover:bg-white hover:scale-105 active:scale-95 transition-all cursor-pointer z-10"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={handleNext}
              className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/80 border border-light-border/40 shadow-sm backdrop-blur-[2px] text-black hover:bg-white hover:scale-105 active:scale-95 transition-all cursor-pointer z-10"
              aria-label="Next image"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {/* Thumbnails Row */}
      {sortedImages.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-thin">
          {sortedImages.map((img, idx) => (
            <button
              key={img.id || idx}
              onClick={() => {
                setDragDirection(idx > activeIndex ? 1 : -1);
                setActiveIndex(idx);
              }}
              className={cn(
                'relative aspect-square w-16 sm:w-20 shrink-0 overflow-hidden rounded-xl bg-off-white border transition-all cursor-pointer',
                activeIndex === idx
                  ? 'border-primary ring-1 ring-primary scale-95 shadow-sm'
                  : 'border-light-border hover:border-gray-accent/40'
              )}
            >
              <Image
                src={img.image_url}
                alt={`${productName} thumbnail ${idx + 1}`}
                fill
                sizes="80px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Fullscreen Overlay Mode */}
      <AnimatePresence>
        {isFullscreen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-[4px] p-4">
            <button
              onClick={() => setIsFullscreen(false)}
              className="absolute top-4 right-4 z-10 p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20 transition-all cursor-pointer"
              aria-label="Close fullscreen"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Screen main content */}
            <div className="relative h-[80vh] w-full max-w-5xl select-none">
              <AnimatePresence initial={false} custom={dragDirection}>
                <motion.div
                  key={activeIndex}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  className="absolute inset-0 flex items-center justify-center"
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.6}
                  onDragEnd={handleDragEnd}
                >
                  <div className="relative w-full h-full">
                    <Image
                      src={activeImage}
                      alt={`${productName} - Fullscreen ${activeIndex + 1}`}
                      fill
                      className="object-contain"
                      sizes="100vw"
                    />
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Next/Prev Fullscreen controls */}
              {sortedImages.length > 1 && (
                <>
                  <button
                    onClick={handlePrev}
                    className="absolute left-0 top-1/2 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-all cursor-pointer"
                  >
                    <ChevronLeft className="h-6 w-6" />
                  </button>
                  <button
                    onClick={handleNext}
                    className="absolute right-0 top-1/2 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-all cursor-pointer"
                  >
                    <ChevronRight className="h-6 w-6" />
                  </button>
                </>
              )}
            </div>

            {/* Fullscreen bottom info and thumbnails indicator */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white flex flex-col items-center gap-2">
              <span className="text-xs tracking-widest text-gray-accent uppercase">
                {activeIndex + 1} / {sortedImages.length}
              </span>
              <span className="text-sm font-semibold truncate max-w-xs">{productName}</span>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
