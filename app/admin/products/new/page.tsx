import * as React from 'react';
import { ProductForm } from '@/components/admin/ProductForm';
import { BackLink } from '@/components/admin/BackLink';

export const metadata = {
  title: 'Add New Product | CIMLET Admin',
};

const isSupabaseConfigured =
  !!(process.env.NEXT_PUBLIC_SUPABASE_URL &&
  !process.env.NEXT_PUBLIC_SUPABASE_URL.includes('your-project-id'));

export default function NewProductPage() {
  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      {/* Back Navigation */}
      <div>
        <BackLink href="/admin/products" label="Back to Products" />
      </div>


      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-black-accent tracking-tight font-sans">
          Add New Product
        </h1>
        <p className="mt-1 text-sm text-gray-accent font-sans">
          Fill in the details below to add a new laptop to the catalog.
        </p>
      </div>

      {/* Form */}
      <ProductForm isSupabaseConfigured={isSupabaseConfigured} />
    </div>
  );
}
