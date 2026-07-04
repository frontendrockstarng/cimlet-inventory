'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X, ImageIcon, Loader2, AlertCircle } from 'lucide-react';
import Image from 'next/image';
import { supabase } from '@/lib/supabase';
import { cn } from '@/lib/utils';
import { ProductImage } from '@/types';

interface ImageUploaderProps {
  productId?: string; // undefined when creating a new product
  existingImages?: ProductImage[];
  onImagesChange: (images: ProductImage[]) => void;
  isSupabaseConfigured: boolean;
}

interface PendingUpload {
  id: string; // temp local id
  file: File;
  previewUrl: string;
  status: 'pending' | 'uploading' | 'done' | 'error';
  error?: string;
  uploadedUrl?: string;
}

export function ImageUploader({
  productId,
  existingImages = [],
  onImagesChange,
  isSupabaseConfigured,
}: ImageUploaderProps) {
  const [pending, setPending] = React.useState<PendingUpload[]>([]);
  const [savedImages, setSavedImages] = React.useState<ProductImage[]>(existingImages);
  const [isDragging, setIsDragging] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Sync saved images upward whenever they change
  React.useEffect(() => {
    onImagesChange(savedImages);
  }, [savedImages]); // eslint-disable-line react-hooks/exhaustive-deps

  const addFiles = (files: FileList | File[]) => {
    const newPending: PendingUpload[] = Array.from(files)
      .filter((f) => f.type.startsWith('image/'))
      .map((file) => ({
        id: `local-${Date.now()}-${Math.random()}`,
        file,
        previewUrl: URL.createObjectURL(file),
        status: 'pending' as const,
      }));
    setPending((prev) => [...prev, ...newPending]);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    addFiles(e.dataTransfer.files);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) addFiles(e.target.files);
    e.target.value = '';
  };

  const removePending = (id: string) => {
    setPending((prev) => {
      const item = prev.find((p) => p.id === id);
      if (item?.previewUrl) URL.revokeObjectURL(item.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
  };

  const removeExisting = async (imageId: string) => {
    if (isSupabaseConfigured) {
      await supabase.from('product_images').delete().eq('id', imageId);
    }
    setSavedImages((prev) => prev.filter((img) => img.id !== imageId));
  };

  const uploadPending = async () => {
    if (!isSupabaseConfigured) {
      // In demo mode: just treat them as "done" with the local preview URL
      const demoImages: ProductImage[] = pending.map((p, idx) => ({
        id: p.id,
        product_id: productId || 'new',
        image_url: p.previewUrl,
        display_order: savedImages.length + idx,
      }));
      setSavedImages((prev) => [...prev, ...demoImages]);
      setPending([]);
      return;
    }

    for (const item of pending) {
      if (item.status !== 'pending') continue;

      setPending((prev) =>
        prev.map((p) => (p.id === item.id ? { ...p, status: 'uploading' } : p))
      );

      try {
        const ext = item.file.name.split('.').pop();
        const path = `${productId || 'staging'}/${Date.now()}.${ext}`;

        const { error: uploadError } = await supabase.storage
          .from('product-images')
          .upload(path, item.file, { upsert: true });

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('product-images')
          .getPublicUrl(path);

        const publicUrl = urlData.publicUrl;

        // If productId is known, insert into product_images table
        if (productId) {
          const { data: imgRow, error: insertError } = await supabase
            .from('product_images')
            .insert({
              product_id: productId,
              image_url: publicUrl,
              display_order: savedImages.length,
            })
            .select()
            .single();

          if (insertError) throw insertError;

          setSavedImages((prev) => [...prev, imgRow as ProductImage]);
        }

        setPending((prev) =>
          prev.map((p) =>
            p.id === item.id ? { ...p, status: 'done', uploadedUrl: publicUrl } : p
          )
        );

        // Remove done items after a beat
        setTimeout(() => {
          setPending((prev) => prev.filter((p) => p.id !== item.id));
        }, 1200);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Upload failed';
        setPending((prev) =>
          prev.map((p) => (p.id === item.id ? { ...p, status: 'error', error: msg } : p))
        );
      }
    }
  };

  const hasPending = pending.some((p) => p.status === 'pending');

  return (
    <div className="flex flex-col gap-4">
      {/* Drop Zone */}
      <div
        onDragEnter={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={cn(
          'flex flex-col items-center justify-center gap-3 rounded-[var(--radius-card)] border-2 border-dashed py-10 cursor-pointer transition-all select-none',
          isDragging
            ? 'border-primary bg-primary/5 scale-[1.01]'
            : 'border-light-border bg-off-white hover:border-primary/40 hover:bg-primary/3'
        )}
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-light-border shadow-subtle">
          <Upload className="h-4.5 w-4.5 text-primary" />
        </div>
        <div className="text-center">
          <p className="text-sm font-semibold text-black-accent font-sans">
            Drop images here, or <span className="text-primary">browse</span>
          </p>
          <p className="mt-0.5 text-xs text-gray-accent font-sans">PNG, JPG, WEBP up to 10MB each</p>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleFileSelect}
        />
      </div>

      {!isSupabaseConfigured && (
        <div className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 p-3">
          <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
          <p className="text-xs text-amber-700 font-sans">
            <strong>Demo Mode:</strong> Images will be stored as local previews only. Configure Supabase to enable persistent storage.
          </p>
        </div>
      )}

      {/* Pending Uploads Queue */}
      <AnimatePresence>
        {pending.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="flex flex-col gap-2"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-black-accent/70 font-sans">
                Pending ({pending.filter(p => p.status === 'pending').length})
              </span>
              {hasPending && (
                <button
                  type="button"
                  onClick={uploadPending}
                  className="text-xs font-semibold text-primary hover:underline font-sans"
                >
                  Upload all
                </button>
              )}
            </div>

            {pending.map((item) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 8 }}
                className="flex items-center gap-3 rounded-xl border border-light-border bg-white p-2.5"
              >
                <div className="relative h-12 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-off-white">
                  <Image src={item.previewUrl} alt="" fill className="object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-black-accent truncate font-sans">
                    {item.file.name}
                  </p>
                  <p className="text-[11px] text-gray-accent font-sans">
                    {(item.file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                  {item.status === 'error' && (
                    <p className="text-[11px] text-red-500 font-sans">{item.error}</p>
                  )}
                </div>
                {item.status === 'uploading' && (
                  <Loader2 className="h-4 w-4 text-primary animate-spin shrink-0" />
                )}
                {item.status === 'done' && (
                  <span className="text-[10px] text-emerald-600 font-semibold font-sans">Done</span>
                )}
                {(item.status === 'pending' || item.status === 'error') && (
                  <button
                    type="button"
                    onClick={() => removePending(item.id)}
                    className="rounded-full p-1 text-gray-accent hover:bg-light-border/40 hover:text-black transition-colors"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Saved / Existing Images */}
      {savedImages.length > 0 && (
        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold text-black-accent/70 font-sans">
            Saved Images ({savedImages.length})
          </span>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {savedImages.map((img, idx) => (
              <div
                key={img.id}
                className="group relative aspect-square overflow-hidden rounded-xl border border-light-border bg-off-white"
              >
                <Image src={img.image_url} alt={`Image ${idx + 1}`} fill className="object-cover" />
                {idx === 0 && (
                  <div className="absolute top-1.5 left-1.5">
                    <span className="text-[9px] font-bold uppercase tracking-wide bg-black/60 text-white rounded px-1.5 py-0.5 backdrop-blur-[2px] font-sans">
                      Primary
                    </span>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => removeExisting(img.id)}
                  className="absolute top-1.5 right-1.5 opacity-0 group-hover:opacity-100 flex items-center justify-center h-6 w-6 rounded-full bg-red-600 text-white transition-opacity shadow"
                  aria-label="Remove image"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {savedImages.length === 0 && pending.length === 0 && (
        <div className="flex items-center gap-2 rounded-xl bg-off-white border border-light-border p-3">
          <ImageIcon className="h-4 w-4 text-gray-accent/50 shrink-0" />
          <p className="text-xs text-gray-accent font-sans">No images added yet</p>
        </div>
      )}
    </div>
  );
}
