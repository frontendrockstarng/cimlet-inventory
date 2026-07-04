-- CIMLET Innovation Laptop Inventory Schema Setup
-- Run this script in the Supabase SQL Editor to set up your tables and storage permissions.

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- =========================================================================
-- 1. Create Products Table
-- =========================================================================
create table if not exists products (
  id uuid primary key default uuid_generate_v4(),
  slug text unique not null,
  brand text not null,
  model text not null,
  price numeric not null check (price >= 0),
  quantity integer not null default 1 check (quantity >= 0),
  condition text not null, -- 'New', 'Open Box', 'Refurbished', 'Used'
  processor text not null,
  generation text,
  ram text not null,
  storage text not null,
  gpu text,
  screen_size text not null,
  description text,
  status text not null default 'Available', -- 'Available', 'Reserved', 'Sold'
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Index for filtering & search performance
create index if not exists idx_products_status on products(status);
create index if not exists idx_products_brand on products(brand);
create index if not exists idx_products_slug on products(slug);

-- Enable RLS
alter table products enable row level security;

-- Policies for products
create policy "Allow public read access to products" on products
  for select using (true);

create policy "Allow admin write access to products" on products
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- =========================================================================
-- 2. Create Product Images Table
-- =========================================================================
create table if not exists product_images (
  id uuid primary key default uuid_generate_v4(),
  product_id uuid references products(id) on delete cascade not null,
  image_url text not null,
  display_order integer not null default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Index for faster joins
create index if not exists idx_product_images_product_id on product_images(product_id);

-- Enable RLS
alter table product_images enable row level security;

-- Policies for product images
create policy "Allow public read access to images list" on product_images
  for select using (true);

create policy "Allow admin write access to images list" on product_images
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- =========================================================================
-- 3. Create Storage Bucket for Images
-- =========================================================================
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

-- Storage policies for the 'product-images' bucket
create policy "Allow public read access to bucket files" on storage.objects
  for select using (bucket_id = 'product-images');

create policy "Allow admin upload to bucket files" on storage.objects
  for insert with check (bucket_id = 'product-images' and auth.role() = 'authenticated');

create policy "Allow admin update/delete on bucket files" on storage.objects
  for all using (bucket_id = 'product-images' and auth.role() = 'authenticated');
