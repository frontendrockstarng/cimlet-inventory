'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, AlertCircle, CheckCircle2, Sparkles } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Product, ProductImage } from '@/types';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ImageUploader } from '@/components/admin/ImageUploader';
import { cn } from '@/lib/utils';

interface ProductFormProps {
  product?: Product; // undefined = create mode
  isSupabaseConfigured: boolean;
}

type FormField =
  | 'brand'
  | 'model'
  | 'slug'
  | 'price'
  | 'quantity'
  | 'condition'
  | 'processor'
  | 'generation'
  | 'ram'
  | 'storage'
  | 'gpu'
  | 'screen_size'
  | 'description'
  | 'status';

type FormData = Record<FormField, string>;

function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="text-xs font-medium text-black-accent/70 select-none px-0.5 font-sans">
      {children}
      {required && <span className="text-red-500 ml-0.5">*</span>}
    </label>
  );
}

function SelectField({
  label,
  id,
  value,
  onChange,
  options,
  error,
  required,
}: {
  label: string;
  id: string;
  value: string;
  onChange: (val: string) => void;
  options: { value: string; label: string }[];
  error?: string;
  required?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <FieldLabel required={required}>{label}</FieldLabel>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          'flex h-11 w-full rounded-[var(--radius-input)] border border-light-border bg-white px-3.5 py-2 text-sm font-sans transition-shadow focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50',
          error && 'border-red-500 focus:border-red-500 focus:ring-red-500'
        )}
      >
        <option value="">Select {label}</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <span className="text-xs text-red-500 font-medium px-0.5">{error}</span>}
    </div>
  );
}

function TextareaField({
  label,
  id,
  value,
  onChange,
  placeholder,
  rows = 3,
}: {
  label: string;
  id: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <FieldLabel>{label}</FieldLabel>
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        className="flex w-full rounded-[var(--radius-input)] border border-light-border bg-white px-3.5 py-2.5 text-sm font-sans transition-shadow placeholder:text-gray-accent/50 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary resize-none"
      />
    </div>
  );
}

const CONDITION_OPTIONS = [
  { value: 'New', label: 'New' },
  { value: 'Open Box', label: 'Open Box' },
  { value: 'Refurbished', label: 'Refurbished' },
  { value: 'Used', label: 'Used' },
];

const STATUS_OPTIONS = [
  { value: 'Available', label: 'Available' },
  { value: 'Reserved', label: 'Reserved' },
  { value: 'Sold', label: 'Sold' },
];

const PROCESSOR_OPTIONS = ['Intel Core i5', 'Intel Core i7', 'Intel Core i9', 'Intel Ultra 5', 'Intel Ultra 7', 'Intel Ultra 9', 'AMD Ryzen 3', 'AMD Ryzen 5', 'AMD Ryzen 7', 'AMD Ryzen 9', 'M1', 'M2', 'M3', 'M3 Max', 'M3 Pro'];
const GENERATION_OPTIONS = ['11th Gen', '12th Gen', '13th Gen', '14th Gen', 'M1 Pro/Max', 'M2 Pro/Max', 'M3 Pro/Max', 'Late 2020', 'Late 2021', 'Late 2022', 'Late 2023', 'Early 2024', 'Late 2024'];
const RAM_OPTIONS = ['8GB', '12GB', '16GB', '24GB', '32GB', '64GB', '128GB'];
const STORAGE_OPTIONS = ['256GB SSD', '512GB SSD', '1TB SSD', '2TB SSD', '4TB SSD'];
const GPU_OPTIONS = ['Integrated', 'Intel Iris Xe', 'RTX 3050', 'RTX 3050 Ti', 'RTX 4050', 'RTX 4060', 'RTX 4070', 'RTX 4080', 'RTX 4090', 'Radeon'];
const SCREEN_SIZE_OPTIONS = ['13.3 inch', '13.5 inch', '14.0 inch', '14.5 inch', '15.6 inch', '16.0 inch', '16.2 inch', '17.3 inch'];

function SpecSelectField({
  label,
  id,
  value,
  onChange,
  options,
  error,
  required,
}: {
  label: string;
  id: string;
  value: string;
  onChange: (val: string) => void;
  options: string[];
  error?: string;
  required?: boolean;
}) {
  const isCustomOption = value !== '' && !options.includes(value);
  const [selectMode, setSelectMode] = React.useState<'dropdown' | 'custom'>(
    isCustomOption ? 'custom' : 'dropdown'
  );
  const [customValue, setCustomValue] = React.useState(isCustomOption ? value : '');

  React.useEffect(() => {
    if (value !== '' && !options.includes(value)) {
      setSelectMode('custom');
      setCustomValue(value);
    } else if (value === '') {
      setSelectMode('dropdown');
      setCustomValue('');
    }
  }, [value, options]);

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val === 'Other') {
      setSelectMode('custom');
      onChange(customValue);
    } else {
      setSelectMode('dropdown');
      onChange(val);
    }
  };

  const handleCustomChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setCustomValue(val);
    onChange(val);
  };

  const handleBackToSelect = () => {
    setSelectMode('dropdown');
    setCustomValue('');
    onChange('');
  };

  return (
    <div className="flex flex-col gap-1.5">
      <FieldLabel required={required}>{label}</FieldLabel>
      {selectMode === 'dropdown' ? (
        <select
          id={id}
          value={value}
          onChange={handleSelectChange}
          className={cn(
            'flex h-11 w-full rounded-[var(--radius-input)] border border-light-border bg-white px-3.5 py-2 text-sm font-sans transition-shadow focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50',
            error && 'border-red-500 focus:border-red-500 focus:ring-red-500'
          )}
        >
          <option value="">Select {label}</option>
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
          <option value="Other">Other (Enter custom...)</option>
        </select>
      ) : (
        <div className="flex gap-2">
          <input
            id={id}
            type="text"
            value={customValue}
            onChange={handleCustomChange}
            placeholder={`Enter custom ${label.toLowerCase()}...`}
            className={cn(
              'flex-grow h-11 rounded-[var(--radius-input)] border border-light-border bg-white px-3.5 py-2 text-sm font-sans transition-shadow focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary',
              error && 'border-red-500 focus:border-red-500 focus:ring-red-500'
            )}
          />
          <button
            type="button"
            onClick={handleBackToSelect}
            className="px-3.5 h-11 rounded-[var(--radius-btn)] border border-light-border text-xs font-semibold hover:bg-off-white text-gray-accent transition-colors font-sans"
          >
            List
          </button>
        </div>
      )}
      {error && <span className="text-xs text-red-500 font-medium px-0.5">{error}</span>}
    </div>
  );
}

export function ProductForm({ product, isSupabaseConfigured }: ProductFormProps) {
  const router = useRouter();
  const isEditMode = Boolean(product);

  const [form, setForm] = React.useState<FormData>({
    brand: product?.brand || '',
    model: product?.model || '',
    slug: product?.slug || '',
    price: product?.price?.toString() || '',
    quantity: product?.quantity?.toString() || '1',
    condition: product?.condition || '',
    processor: product?.processor || '',
    generation: product?.generation || '',
    ram: product?.ram || '',
    storage: product?.storage || '',
    gpu: product?.gpu || '',
    screen_size: product?.screen_size || '',
    description: product?.description || '',
    status: product?.status || 'Available',
  });

  const [errors, setErrors] = React.useState<Partial<FormData>>({});
  const [images, setImages] = React.useState<ProductImage[]>(product?.product_images || []);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [toast, setToast] = React.useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [slugManuallyEdited, setSlugManuallyEdited] = React.useState(isEditMode);

  // Auto-generate slug from brand + model
  React.useEffect(() => {
    if (!slugManuallyEdited && form.brand && form.model) {
      setForm((prev) => ({ ...prev, slug: slugify(`${prev.brand} ${prev.model}`) }));
    }
  }, [form.brand, form.model, slugManuallyEdited]);

  const setField = (field: FormField) => (val: string) => {
    setForm((prev) => ({ ...prev, [field]: val }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const validate = (): boolean => {
    const newErrors: Partial<FormData> = {};
    if (!form.brand.trim()) newErrors.brand = 'Brand is required';
    if (!form.model.trim()) newErrors.model = 'Model is required';
    if (!form.slug.trim()) newErrors.slug = 'Slug is required';
    if (!form.price || isNaN(Number(form.price)) || Number(form.price) < 0)
      newErrors.price = 'Enter a valid price';
    if (!form.quantity || isNaN(Number(form.quantity)) || Number(form.quantity) < 0)
      newErrors.quantity = 'Enter a valid quantity';
    if (!form.condition) newErrors.condition = 'Select a condition';
    if (!form.processor.trim()) newErrors.processor = 'Processor is required';
    if (!form.ram.trim()) newErrors.ram = 'RAM is required';
    if (!form.storage.trim()) newErrors.storage = 'Storage is required';
    if (!form.screen_size.trim()) newErrors.screen_size = 'Screen size is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);

    const payload = {
      brand: form.brand.trim(),
      model: form.model.trim(),
      slug: form.slug.trim(),
      price: Number(form.price),
      quantity: Number(form.quantity),
      condition: form.condition,
      processor: form.processor.trim(),
      generation: form.generation.trim() || null,
      ram: form.ram.trim(),
      storage: form.storage.trim(),
      gpu: form.gpu.trim() || null,
      screen_size: form.screen_size.trim(),
      description: form.description.trim() || null,
      status: form.status as 'Available' | 'Reserved' | 'Sold',
    };

    if (!isSupabaseConfigured) {
      // Demo mode simulation
      await new Promise((r) => setTimeout(r, 800));
      showToast('success', isEditMode ? 'Product updated (Demo Mode)' : 'Product created (Demo Mode)');
      setIsSubmitting(false);
      setTimeout(() => router.push('/admin/products'), 1500);
      return;
    }

    try {
      if (isEditMode && product) {
        const { error } = await supabase
          .from('products')
          .update(payload)
          .eq('id', product.id);
        if (error) throw error;

        // Handle newly staged images (those without a real product_id)
        const newImages = images.filter((img) => img.product_id === 'new' || img.product_id === 'staging');
        if (newImages.length > 0) {
          const rows = newImages.map((img, idx) => ({
            product_id: product.id,
            image_url: img.image_url,
            display_order: (product.product_images?.length || 0) + idx,
          }));
          await supabase.from('product_images').insert(rows);
        }

        showToast('success', 'Product updated successfully!');
      } else {
        const { data, error } = await supabase
          .from('products')
          .insert(payload)
          .select()
          .single();
        if (error) throw error;

        // Insert staged images now that we have the product id
        if (images.length > 0) {
          const rows = images.map((img, idx) => ({
            product_id: data.id,
            image_url: img.image_url,
            display_order: idx,
          }));
          await supabase.from('product_images').insert(rows);
        }

        showToast('success', 'Product created successfully!');
      }

      setTimeout(() => router.push('/admin/products'), 1500);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Something went wrong';
      showToast('error', msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-8" noValidate>
      {/* Toast */}
      {toast && (
        <div
          className={cn(
            'fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-[var(--radius-card)] px-4 py-3 shadow-xl border font-sans text-sm font-medium',
            toast.type === 'success'
              ? 'bg-white border-emerald-200 text-emerald-800'
              : 'bg-white border-red-200 text-red-700'
          )}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500 shrink-0" />
          ) : (
            <AlertCircle className="h-4.5 w-4.5 text-red-500 shrink-0" />
          )}
          {toast.message}
        </div>
      )}

      {/* Section: Basic Information */}
      <FormSection title="Basic Information" icon="📋">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Brand"
            id="brand"
            value={form.brand}
            onChange={(e) => setField('brand')(e.target.value)}
            placeholder="e.g. Apple, Dell, Lenovo"
            error={errors.brand}
            required
          />
          <Input
            label="Model"
            id="model"
            value={form.model}
            onChange={(e) => setField('model')(e.target.value)}
            placeholder="e.g. MacBook Pro 16&quot; (M3 Max)"
            error={errors.model}
            required
          />
        </div>
        <div>
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between px-0.5">
              <FieldLabel required>URL Slug</FieldLabel>
              {!slugManuallyEdited && (
                <span className="text-[10px] text-primary font-medium font-sans flex items-center gap-1">
                  <Sparkles className="h-3 w-3" /> Auto-generated
                </span>
              )}
            </div>
            <input
              id="slug"
              type="text"
              value={form.slug}
              onChange={(e) => {
                setSlugManuallyEdited(true);
                setField('slug')(slugify(e.target.value));
              }}
              placeholder="apple-macbook-pro-16-m3-max"
              className={cn(
                'flex h-11 w-full rounded-[var(--radius-input)] border border-light-border bg-white px-3.5 py-2 text-sm font-mono transition-shadow placeholder:text-gray-accent/50 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary',
                errors.slug && 'border-red-500 focus:border-red-500 focus:ring-red-500'
              )}
            />
            {errors.slug && (
              <span className="text-xs text-red-500 font-medium px-0.5">{errors.slug}</span>
            )}
          </div>
        </div>
        <TextareaField
          label="Description"
          id="description"
          value={form.description}
          onChange={setField('description')}
          placeholder="Describe the laptop's key features, condition notes, etc."
          rows={3}
        />
      </FormSection>

      {/* Section: Pricing & Status */}
      <FormSection title="Pricing & Status" icon="💰">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            label="Price (₦ NGN)"
            id="price"
            type="number"
            value={form.price}
            onChange={(e) => setField('price')(e.target.value)}
            placeholder="1299"
            error={errors.price}
            required
          />
          <Input
            label="Quantity in Stock"
            id="quantity"
            type="number"
            value={form.quantity}
            onChange={(e) => setField('quantity')(e.target.value)}
            placeholder="1"
            error={errors.quantity}
            required
          />
          <SelectField
            label="Status"
            id="status"
            value={form.status}
            onChange={setField('status')}
            options={STATUS_OPTIONS}
            required
          />
        </div>
        <SelectField
          label="Condition"
          id="condition"
          value={form.condition}
          onChange={setField('condition')}
          options={CONDITION_OPTIONS}
          error={errors.condition}
          required
        />
      </FormSection>

      {/* Section: Technical Specifications */}
      <FormSection title="Technical Specifications" icon="⚙️">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <SpecSelectField
            label="Processor"
            id="processor"
            value={form.processor}
            onChange={setField('processor')}
            options={PROCESSOR_OPTIONS}
            error={errors.processor}
            required
          />
          <SpecSelectField
            label="Generation"
            id="generation"
            value={form.generation}
            onChange={setField('generation')}
            options={GENERATION_OPTIONS}
          />
          <SpecSelectField
            label="RAM"
            id="ram"
            value={form.ram}
            onChange={setField('ram')}
            options={RAM_OPTIONS}
            error={errors.ram}
            required
          />
          <SpecSelectField
            label="Storage"
            id="storage"
            value={form.storage}
            onChange={setField('storage')}
            options={STORAGE_OPTIONS}
            error={errors.storage}
            required
          />
          <SpecSelectField
            label="Graphics / GPU"
            id="gpu"
            value={form.gpu}
            onChange={setField('gpu')}
            options={GPU_OPTIONS}
          />
          <SpecSelectField
            label="Screen Size"
            id="screen_size"
            value={form.screen_size}
            onChange={setField('screen_size')}
            options={SCREEN_SIZE_OPTIONS}
            error={errors.screen_size}
            required
          />
        </div>
      </FormSection>

      {/* Section: Product Images */}
      <FormSection title="Product Images" icon="🖼️">
        <ImageUploader
          productId={product?.id}
          existingImages={product?.product_images || []}
          onImagesChange={setImages}
          isSupabaseConfigured={isSupabaseConfigured}
        />
      </FormSection>

      {/* Submit Actions */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-light-border">
        <Button
          type="button"
          variant="secondary"
          size="md"
          onClick={() => router.push('/admin/products')}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={isSubmitting}
          className="min-w-32"
        >
          {isSubmitting
            ? isEditMode
              ? 'Saving...'
              : 'Creating...'
            : isEditMode
            ? 'Save Changes'
            : 'Create Product'}
        </Button>
      </div>
    </form>
  );
}

function FormSection({
  title,
  icon,
  children,
}: {
  title: string;
  icon: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-light-border bg-white p-5 sm:p-6">
      <div className="flex items-center gap-2 pb-2 border-b border-light-border">
        <span className="text-lg leading-none">{icon}</span>
        <h2 className="text-sm font-semibold text-black-accent font-sans">{title}</h2>
      </div>
      {children}
    </div>
  );
}
