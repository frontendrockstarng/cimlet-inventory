export interface Product {
  id: string;
  slug: string;
  brand: string;
  model: string;
  price: number;
  quantity: number;
  condition: string; // e.g., 'New' | 'Open Box' | 'Refurbished' | 'Used'
  processor: string;
  generation: string | null;
  ram: string;
  storage: string;
  gpu: string | null;
  screen_size: string;
  description: string | null;
  status: 'Available' | 'Reserved' | 'Sold';
  created_at: string;
  product_images?: ProductImage[];
}

export interface ProductImage {
  id: string;
  product_id: string;
  image_url: string;
  display_order: number;
  created_at?: string;
}

export interface FilterState {
  brand: string[];
  priceRange: [number, number] | null;
  ram: string[];
  storage: string[];
  processor: string[];
  gpu: string[];
  condition: string[];
}
